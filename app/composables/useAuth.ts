import { ref, computed } from 'vue'
import type { LoginCredentials, AuthResponse, Portal } from '~/types'
import { authService } from '~/utils/auth'
import { useNotificationStore } from './useNotificationStore'
import { use2FAFlow } from './use2FAFlow'
import { useLoginValidation } from './useLoginValidation'

export interface AuthState {
  isAuthenticated: boolean
  user: any | null
  portales: Portal[]
  selectedAirport: Portal | null
}

export function useAuth() {
  const notificationStore = useNotificationStore()
  const flowManager = use2FAFlow()
  const validator = useLoginValidation()

  // Estado de autenticación
  const authState = ref<AuthState>({
    isAuthenticated: false,
    user: null,
    portales: [],
    selectedAirport: null
  })

  // Estado del formulario de credenciales
  const credentials = ref<LoginCredentials>({
    userIdentifier: '',
    password: ''
  })

  // Estado para cambio de contraseña
  const passwordChangeData = ref({
    newPassword: '',
    confirmPassword: '',
    isValid: false
  })

  // Computed properties
  const isLoggedIn = computed(() => authState.value.isAuthenticated)
  const currentUser = computed(() => authState.value.user)
  const userPortales = computed(() => authState.value.portales)
  const currentAirport = computed(() => authState.value.selectedAirport)

  // =========== MÉTODOS DE AUTENTICACIÓN ===========

  /**
   * PASO 1: Verificar credenciales e iniciar 2FA
   */
  const handleUserCheckStep = async (): Promise<boolean> => {
    try {
      flowManager.setLoading(true)

      // Validar formulario
      if (!validator.validateForm(credentials.value)) {
        notificationStore.error('Por favor corrige los errores en el formulario')
        return false
      }

      // Verificar si el usuario existe primero y obtener su información
      const userResponse = await authService.checkUserExists(credentials.value.userIdentifier)
      
      // Guardar información del usuario obtenida
      flowManager.updateUserInfo(userResponse)

      // Iniciar login con 2FA usando el EMAIL del usuario (no el username original)
      // El backend necesita el email como username para enviar el código 2FA
      const response = await authService.startLogin2FA({
        userIdentifier: userResponse.email, // Usar el email real obtenido de user-info
        username: userResponse.email, // Para compatibilidad
        password: credentials.value.password
      })

      if (response.requires_2fa) {
        // Configurar datos para el siguiente paso
        flowManager.updateUserInfo(response.user_info || {})
        flowManager.updateEmailMasked(response.email_masked || '')
        flowManager.startCodeTimer(response.expires_in || 600)
        
        // Ir al paso de 2FA
        await flowManager.goToStep('2fa')
        
        notificationStore.success('Código de verificación enviado a tu email')
        return true
      } else {
        notificationStore.error('Error en la configuración de autenticación 2FA')
        return false
      }
    } catch (error: any) {
      console.error('Error en verificación de usuario:', error)
      notificationStore.error(error.message || 'Error al verificar credenciales')
      return false
    } finally {
      flowManager.setLoading(false)
    }
  }

  /**
   * PASO 2: Verificar código 2FA
   */
  const handle2FAStep = async (): Promise<boolean> => {
    try {
      flowManager.setLoading(true)

      const code = flowManager.state.value.verificationCode
      if (!code || code.length !== 6) {
        notificationStore.error('El código debe tener 6 dígitos')
        return false
      }

      const response = await authService.verifyCode2FA(code)

      if (response.two_factor_verified) {
        // Actualizar estado de autenticación
        await updateAuthState(response)

        // Verificar si necesita selección de aeropuerto
        const needsAirportSelection = checkNeedsAirportSelection(response)
        
        if (needsAirportSelection) {
          // Ir a selección de aeropuerto
          const airports = getAirportsForPortal(response.portales)
          flowManager.updateAirports(airports, response.welcome_message || '')
          await flowManager.goToStep('airport')
          return true
        } else if (response.requires_password_change || response.first_login) {
          // Ir a cambio de contraseña
          await flowManager.goToStep('changePassword')
          return true
        } else {
          // Login completado, redirigir
          await completeLogin()
          return true
        }
      } else {
        notificationStore.error('Código de verificación inválido')
        return false
      }
    } catch (error: any) {
      console.error('Error en verificación de código:', error)
      notificationStore.error(error.message || 'Error al verificar el código')
      return false
    } finally {
      flowManager.setLoading(false)
    }
  }

  /**
   * PASO 3: Seleccionar aeropuerto
   */
  const handleAirportStep = async (): Promise<boolean> => {
    try {
      flowManager.setLoading(true)

      const airportId = flowManager.state.value.selectedAirportId
      if (!airportId) {
        notificationStore.error('Debes seleccionar un aeropuerto')
        return false
      }

      // Encontrar el aeropuerto seleccionado en los portales
      let selectedAirport = null
      for (const portal of authState.value.portales) {
        if (portal.aeropuertos) {
          selectedAirport = portal.aeropuertos.find(airport => airport.id.toString() === airportId)
          if (selectedAirport) break
        }
      }
      
      if (!selectedAirport) {
        notificationStore.error('Aeropuerto no válido')
        return false
      }

      // Guardar selección
      authState.value.selectedAirport = selectedAirport
      if (process.client) {
        localStorage.setItem('selectedAirport', JSON.stringify(selectedAirport))
      }

      // Verificar si necesita cambio de contraseña
      const userInfo = flowManager.state.value.userInfo
      if (userInfo?.requires_password_change) {
        await flowManager.goToStep('changePassword')
        return true
      } else {
        // Completar login
        await completeLogin()
        return true
      }
    } catch (error: any) {
      console.error('Error en selección de aeropuerto:', error)
      notificationStore.error(error.message || 'Error al seleccionar aeropuerto')
      return false
    } finally {
      flowManager.setLoading(false)
    }
  }

  /**
   * PASO 4: Cambiar contraseña
   */
  const handleChangePasswordStep = async (passwords: { newPassword: string; confirmPassword: string }): Promise<boolean> => {
    try {
      flowManager.setLoading(true)

      const { newPassword, confirmPassword } = passwords

      // Validaciones básicas
      if (!newPassword || !confirmPassword) {
        notificationStore.error('Todos los campos son obligatorios')
        return false
      }

      if (newPassword !== confirmPassword) {
        notificationStore.error('Las contraseñas no coinciden')
        return false
      }

      if (newPassword.length < 8) {
        notificationStore.error('La nueva contraseña debe tener al menos 8 caracteres')
        return false
      }

      // Cambiar contraseña
      await authService.changePassword(credentials.value.password, newPassword)
      
      notificationStore.success('Contraseña cambiada exitosamente')
      
      // Completar login
      await completeLogin()
      return true
    } catch (error: any) {
      console.error('Error cambiando contraseña:', error)
      notificationStore.error(error.message || 'Error al cambiar la contraseña')
      return false
    } finally {
      flowManager.setLoading(false)
    }
  }

  /**
   * Reenviar código 2FA
   */
  const handleResendCode = async (): Promise<boolean> => {
    try {
      const response = await authService.resendCode2FA()
      
      if (response.success) {
        flowManager.startCodeTimer(response.expires_in || 600)
        flowManager.updateVerificationCode('') // Limpiar código anterior
        notificationStore.success('Nuevo código enviado a tu email')
        return true
      } else {
        notificationStore.error('Error al reenviar el código')
        return false
      }
    } catch (error: any) {
      console.error('Error reenviando código:', error)
      notificationStore.error(error.message || 'Error al reenviar el código')
      return false
    }
  }

  // =========== MÉTODOS AUXILIARES ===========

  /**
   * Verificar si necesita selección de aeropuerto
   */
  const checkNeedsAirportSelection = (response: any): boolean => {
    // Si no hay portales, no necesita selección
    if (!response.portales || !Array.isArray(response.portales)) {
      return false
    }

    // Buscar el portal de servicios aeropuertuarios (puede ser con o sin 'u')
    const serviciosPortal = response.portales.find((p: any) => 
      p.codigo === 'servicios-aeropuertuarios' || p.codigo === 'servicios-aeroportuarios'
    )
    if (!serviciosPortal) {
      return false
    }

    // Si no tiene aeropuertos asignados, no necesita selección
    if (!serviciosPortal.aeropuertos || serviciosPortal.aeropuertos.length === 0) {
      return false
    }

    // Para este portal es OBLIGATORIO seleccionar aeropuerto
    // Solo se auto-selecciona si tiene exactamente UNO
    if (serviciosPortal.aeropuertos.length === 1) {
      // Auto-seleccionar el único aeropuerto y guardarlo
      if (process.client) {
        const selectedAirport = localStorage.getItem('selectedAirport')
        if (!selectedAirport) {
          localStorage.setItem('selectedAirport', JSON.stringify(serviciosPortal.aeropuertos[0]))
        }
      }
      return false // No necesita paso de selección
    }

    // Si tiene más de un aeropuerto, siempre necesita selección
    return true
  }

  /**
   * Obtener aeropuertos del portal de servicios
   */
  const getAirportsForPortal = (portales: any[]): Portal[] => {
    if (!portales || !Array.isArray(portales)) {
      return []
    }

    const serviciosPortal = portales.find((p: any) => 
      p.codigo === 'servicios-aeropuertuarios' || p.codigo === 'servicios-aeroportuarios'
    )
    return serviciosPortal?.aeropuertos || []
  }

  /**
   * Actualizar estado de autenticación con respuesta del servidor
   */
  const updateAuthState = async (response: AuthResponse) => {
    authState.value = {
      isAuthenticated: true,
      user: response.usuario || null,
      portales: response.portales || [],
      selectedAirport: null // Se seleccionará después
    }
  }

  /**
   * Completar proceso de login y redirigir
   */
  const completeLogin = async () => {
    try {
      // Limpiar datos sensibles
      flowManager.clearSensitiveData()
      validator.clearErrors()
      
      // Redirigir al dashboard
      await navigateTo('/')
      
      // Mostrar mensaje de bienvenida
      const userName = authState.value.user?.first_name || authState.value.user?.username || 'Usuario'
      notificationStore.success(`¡Bienvenido/a, ${userName}!`)
    } catch (error) {
      console.error('Error completando login:', error)
    }
  }

  /**
   * Verificar sesión existente
   */
  const checkExistingSession = async (): Promise<boolean> => {
    try {
      const result = await authService.verifyForLayout()
      
      if (result.isValid) {
        authState.value = {
          isAuthenticated: true,
          user: result.userData || null,
          portales: result.portales || [],
          selectedAirport: null
        }
        
        // Si hay auto-selección de aeropuerto, mostrar notificación
        if (result.autoSelectedAirport) {
          authState.value.selectedAirport = result.autoSelectedAirport
          notificationStore.info(`Aeropuerto auto-seleccionado: ${result.autoSelectedAirport.descripcion}`)
        }
        
        return true
      }
      
      return false
    } catch (error) {
      console.error('Error verificando sesión:', error)
      return false
    }
  }

  /**
   * Logout completo
   */
  const logout = async () => {
    try {
      await authService.logout()
      
      // Reset estados
      authState.value = {
        isAuthenticated: false,
        user: null,
        portales: [],
        selectedAirport: null
      }
      
      flowManager.resetFlow()
      validator.clearErrors()
      
      // Redirigir al login
      await navigateTo('/login')
      
      notificationStore.info('Sesión cerrada correctamente')
    } catch (error) {
      console.error('Error en logout:', error)
    }
  }

  // =========== CLEANUP ===========
  const cleanup = () => {
    flowManager.cleanup()
  }

  onUnmounted(() => {
    cleanup()
  })

  return {
    // Estado
    authState: readonly(authState),
    credentials,
    passwordChangeData,

    // Computed
    isLoggedIn,
    currentUser,
    userPortales,
    currentAirport,

    // Flow manager
    flowManager,

    // Validación
    validator,

    // Métodos principales
    handleUserCheckStep,
    handle2FAStep,
    handleAirportStep,
    handleChangePasswordStep,
    handleResendCode,

    // Utilidades
    checkExistingSession,
    logout,
    cleanup
  }
}