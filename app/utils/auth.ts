// Servicio de autenticación unificado para Nuxt
import type { User, AuthResponse, LoginCredentials, Portal } from '~/types'
import { API_CONFIG, authApiRequest } from './api'

// Clase principal de autenticación
export class AuthService {
  private static instance: AuthService

  constructor() {
    if (AuthService.instance) {
      return AuthService.instance
    }
    AuthService.instance = this
  }

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  // =========== AUTENTICACIÓN ===========

  /**
   * PASO 1: Verificar si el usuario existe
   */
  async checkUserExists(username: string): Promise<any> {
    try {
      return await authApiRequest(
        `${API_CONFIG.AUTH_API.ENDPOINTS.USER_INFO}?username=${encodeURIComponent(username)}`, 
        {
          method: 'GET'
        }
      )
    } catch (error) {
      console.error('Error verificando usuario:', error)
      throw error
    }
  }

  /**
   * PASO 2: Iniciar login y enviar código 2FA
   */
  async startLogin2FA(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await authApiRequest<AuthResponse>(
        API_CONFIG.AUTH_API.ENDPOINTS.LOGIN,
        {
          method: 'POST',
          body: credentials
        }
      )
      
      // Guardar credenciales temporalmente para reenvío de código
      if (response.requires_2fa) {
        if (process.client) {
          sessionStorage.setItem('pending_2fa_credentials', JSON.stringify(credentials))
        }
      }
      
      return response
    } catch (error) {
      console.error('Error en login 2FA:', error)
      throw error
    }
  }

  /**
   * PASO 3: Verificar código 2FA y completar login
   */
  async verifyCode2FA(code: string): Promise<AuthResponse> {
    try {
      const response = await authApiRequest<AuthResponse>(
        API_CONFIG.AUTH_API.ENDPOINTS.VERIFY_CODE,
        {
          method: 'POST',
          body: { 
            codigo: code
          }
        }
      )
      
      if (response.two_factor_verified) {
        await this.handleSuccessfulLogin(response)
      }
      
      // Limpiar credenciales temporales
      if (process.client) {
        sessionStorage.removeItem('pending_2fa_credentials')
      }
      
      return response
    } catch (error) {
      console.error('Error verificando código 2FA:', error)
      throw error
    }
  }

  /**
   * Reenviar código 2FA
   */
  async resendCode2FA(): Promise<any> {
    try {
      if (!process.client) {
        throw new Error('resendCode2FA solo disponible en cliente')
      }

      const credentialsStr = sessionStorage.getItem('pending_2fa_credentials')
      if (!credentialsStr) {
        throw new Error('No hay credenciales pendientes para reenvío')
      }

      const credentials = JSON.parse(credentialsStr)
      
      return await authApiRequest(API_CONFIG.AUTH_API.ENDPOINTS.RESEND_CODE, {
        method: 'POST',
        body: credentials
      })
    } catch (error) {
      console.error('Error reenviando código 2FA:', error)
      throw error
    }
  }

  // =========== MANEJO DE SESIÓN ===========

  /**
   * Procesar login exitoso y guardar datos
   */
  async handleSuccessfulLogin(response: AuthResponse): Promise<boolean> {
    try {
      if (!process.client) return false

      // Guardar token si existe
      if (response.token) {
        localStorage.setItem('auth_token', response.token)
      }

      // Guardar datos del usuario
      if (response.usuario) {
        localStorage.setItem('user_data', JSON.stringify(response.usuario))
        console.log('💾 Guardado user_data:', response.usuario)
      }

      // Guardar portales
      if (response.portales) {
        localStorage.setItem('portales', JSON.stringify(response.portales))
        console.log('💾 Guardado portales:', response.portales)
        
        // Encontrar y guardar el portal actual (servicios-aeropuertuarios)
        const currentPortal = response.portales.find((portal: any) => 
          portal.codigo === 'servicios-aeropuertuarios' || portal.codigo === 'servicios-aeroportuarios'
        )
        
        if (currentPortal) {
          localStorage.setItem('current_portal', JSON.stringify(currentPortal))
          console.log('💾 Guardado portal actual:', currentPortal)
        }
      }

      // Marcar como autenticado
      localStorage.setItem('isAuthenticated', 'true')
      console.log('✅ Usuario autenticado correctamente')

      return true
    } catch (error) {
      console.error('Error procesando login exitoso:', error)
      throw error
    }
  }

  /**
   * CAPA 1: Verificación rápida local (sin peticiones al servidor)
   */
  quickAuthCheck(): {
    hasBasicAuth: boolean
    hasPortalAccess: boolean
    needsServerVerification: boolean
  } {
    if (!process.client) {
      return { hasBasicAuth: false, hasPortalAccess: false, needsServerVerification: true }
    }

    const hasAuth = localStorage.getItem('isAuthenticated') === 'true'
    const hasPortal = localStorage.getItem('current_portal')
    const userData = localStorage.getItem('user_data')
    
    return {
      hasBasicAuth: hasAuth && !!userData,
      hasPortalAccess: hasAuth && !!hasPortal,
      needsServerVerification: hasAuth && !!hasPortal // Si pasa quick check, verificar en servidor
    }
  }

  /**
   * Verificar sesión del servidor con validación de portal
   */
  async verifyServerSession(): Promise<{
    isValid: boolean
    userData?: User
    portales?: Portal[]
    hasPortalAccess?: boolean
    error?: string
  }> {
    try {
      console.log('📡 Verificando sesión en servidor...')
      
      const response = await authApiRequest<AuthResponse>(
        API_CONFIG.AUTH_API.ENDPOINTS.VERIFY_SESSION,
        { method: 'GET' }
      )
      
      console.log('📡 Respuesta del servidor:', response)
      
      if (response.authenticated === true) {
        console.log('✅ Servidor confirma autenticación')
        
        // Verificar acceso al portal específico
        const portalAccess = this.verifyPortalAccess(response.portales || [], 'servicios-aeropuertuarios')
        
        if (!portalAccess.hasAccess) {
          console.log('❌ Usuario sin acceso al portal:', portalAccess.reason)
          // Limpiar datos locales si no tiene acceso
          this.clearSessionData()
          return {
            isValid: false,
            hasPortalAccess: false,
            error: `Sin acceso al portal: ${portalAccess.reason}`
          }
        }
        
        // Actualizar datos locales con datos del servidor
        if (process.client) {
          if (response.usuario) {
            localStorage.setItem('user_data', JSON.stringify(response.usuario))
          }
          
          if (response.portales) {
            localStorage.setItem('portales', JSON.stringify(response.portales))
            
            // Guardar portal actual específico
            if (portalAccess.portal) {
              localStorage.setItem('current_portal', JSON.stringify(portalAccess.portal))
            }
          }
          
          localStorage.setItem('isAuthenticated', 'true')
        }
        
        return {
          isValid: true,
          userData: response.usuario,
          portales: response.portales,
          hasPortalAccess: true
        }
      } else {
        console.log('❌ Servidor no confirma autenticación')
        await this.logout()
        
        return {
          isValid: false,
          error: 'Sesión no válida en servidor'
        }
      }
    } catch (error) {
      console.error('Error verificando sesión:', error)
      
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Error desconocido'
      }
    }
  }

  /**
   * Verificación completa para layouts con manejo de aeropuertos
   */
  async verifyForLayout(): Promise<{
    isValid: boolean
    userData?: User
    portales?: Portal[]
    autoSelectedAirport?: Portal
    shouldRedirect?: string
    shouldAlert?: string
    error?: string
  }> {
    try {
      if (!process.client) {
        return { isValid: false, error: 'Verificación solo disponible en cliente' }
      }

      // 1. Verificar autenticación local básica
      const isAuth = localStorage.getItem('isAuthenticated') === 'true'
      const portales = localStorage.getItem('portales')
      
      if (!isAuth || !portales) {
        return {
          isValid: false,
          shouldRedirect: 'login'
        }
      }

      // 2. Verificar sesión en servidor
      const serverVerification = await this.verifyServerSession()
      
      if (!serverVerification.isValid) {
        return {
          isValid: false,
          shouldRedirect: 'login'
        }
      }

      // 3. Manejar selección de aeropuerto si es necesario
      const airportResult = await this.handleAirportSelection(serverVerification.portales || [])
      
      return {
        isValid: true,
        userData: serverVerification.userData,
        portales: serverVerification.portales,
        autoSelectedAirport: airportResult.autoSelected ? airportResult.airport : undefined
      }
    } catch (error) {
      console.error('Error en verificación completa:', error)
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Error desconocido'
      }
    }
  }

  /**
   * Manejar selección automática de aeropuerto
   */
  async handleAirportSelection(portales: Portal[]): Promise<{
    autoSelected: boolean
    airport?: Portal
  }> {
    try {
      if (!process.client) {
        return { autoSelected: false }
      }

      const selectedAirport = localStorage.getItem('selectedAirport')
      
      if (!selectedAirport && portales && portales.length > 0) {
        // Auto-seleccionar primer aeropuerto si no hay ninguno seleccionado
        const firstAirport = portales[0]
        localStorage.setItem('selectedAirport', JSON.stringify(firstAirport))
        
        console.log('🛩️ Auto-seleccionado aeropuerto:', firstAirport.descripcion)
        
        return {
          autoSelected: true,
          airport: firstAirport
        }
      }
      
      return {
        autoSelected: false,
        airport: selectedAirport ? JSON.parse(selectedAirport) : undefined
      }
    } catch (error) {
      console.error('Error manejando selección de aeropuerto:', error)
      return { autoSelected: false }
    }
  }

  // =========== UTILIDADES ===========

  /**
   * Verificar si el usuario está autenticado localmente
   */
  isAuthenticated(): boolean {
    if (!process.client) return false
    return localStorage.getItem('isAuthenticated') === 'true'
  }

  /**
   * Obtener datos del usuario
   */
  getUserData(): User | null {
    try {
      if (!process.client) return null
      const userData = localStorage.getItem('user_data')
      return userData ? JSON.parse(userData) : null
    } catch (error) {
      console.error('Error obteniendo datos de usuario:', error)
      return null
    }
  }

  /**
   * Obtener portales del usuario
   */
  getPortales(): Portal[] {
    try {
      if (!process.client) return []
      const portales = localStorage.getItem('portales')
      return portales ? JSON.parse(portales) : []
    } catch (error) {
      console.error('Error obteniendo portales:', error)
      return []
    }
  }

  /**
   * Obtener información del portal actual (servicios-aeropuertuarios)
   */
  getCurrentPortal(): any | null {
    try {
      if (!process.client) return null
      const currentPortal = localStorage.getItem('current_portal')
      return currentPortal ? JSON.parse(currentPortal) : null
    } catch (error) {
      console.error('Error obteniendo portal actual:', error)
      return null
    }
  }

  /**
   * Obtener perfil del usuario en el portal actual
   */
  getUserProfile(): string {
    try {
      const currentPortal = this.getCurrentPortal()
      return currentPortal?.perfil || 'usuario'
    } catch (error) {
      console.error('Error obteniendo perfil del usuario:', error)
      return 'usuario'
    }
  }

  /**
   * Obtener funcionalidades del usuario en el portal actual
   */
  getUserFunctionalities(): string[] {
    try {
      const currentPortal = this.getCurrentPortal()
      return currentPortal?.funcionalidades || []
    } catch (error) {
      console.error('Error obteniendo funcionalidades del usuario:', error)
      return []
    }
  }

  /**
   * Verificar acceso a un portal específico
   */
  private verifyPortalAccess(portales: Portal[], portalCode: string): {
    hasAccess: boolean
    reason?: string
    portal?: Portal
  } {
    if (!portales || portales.length === 0) {
      return { hasAccess: false, reason: 'Usuario sin portales asignados' }
    }

    const targetPortal = portales.find((portal: any) => 
      portal.codigo === portalCode || portal.codigo === 'servicios-aeroportuarios'
    )

    if (!targetPortal) {
      return { hasAccess: false, reason: 'Portal no asignado al usuario' }
    }

    // Verificar que tenga funcionalidades mínimas
    if (!targetPortal.funcionalidades || targetPortal.funcionalidades.length === 0) {
      return { hasAccess: false, reason: 'Sin funcionalidades asignadas en este portal' }
    }

    return { hasAccess: true, portal: targetPortal }
  }

  /**
   * Cambiar contraseña
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<any> {
    try {
      return await authApiRequest(API_CONFIG.AUTH_API.ENDPOINTS.CHANGE_PASSWORD_SESSION, {
        method: 'POST',
        body: { old_password: oldPassword, new_password: newPassword }
      })
    } catch (error) {
      console.error('Error cambiando contraseña:', error)
      throw error
    }
  }

  /**
   * Logout completo - Elimina cookies del servidor Y limpia localStorage
   */
  async logout(redirectTo: string = '/login'): Promise<boolean> {
    try {
      if (!process.client) return false

      console.log('🔓 Iniciando logout...')

      // Paso 1: Intentar logout en el servidor para eliminar cookies HttpOnly
      try {
        await authApiRequest(API_CONFIG.AUTH_API.ENDPOINTS.LOGOUT, {
          method: 'POST'
        })
        console.log('✅ Logout en servidor exitoso')
      } catch (serverError) {
        console.warn('⚠️ Error en logout del servidor (continuando con logout local):', serverError)
      }
      
      // Paso 2: Limpiar localStorage y sessionStorage
      this.clearSessionData()
      
      // Paso 3: Redireccionar según el tipo de logout
      if (redirectTo) {
        window.location.href = redirectTo
      }
      
      console.log('🔓 Logout completado')
      
      return true
    } catch (error) {
      console.error('❌ Error en logout:', error)
      // Aún así limpiar datos locales en caso de error
      this.clearSessionData()
      if (redirectTo) {
        window.location.href = redirectTo
      }
      return false
    }
  }

  /**
   * Limpia toda la información de sesión local (solo localStorage)
   * NO hace llamadas al servidor - eso lo maneja el método logout()
   */
  clearSessionData(): void {
    if (!process.client) return

    // Limpiar localStorage
    const localStorageKeys = [
      'isAuthenticated',
      'user_data',
      'portales',
      'current_portal',
      'selectedAirport',
      'auth_token',
      'pending_2fa_credentials'
    ]
    
    localStorageKeys.forEach(key => localStorage.removeItem(key))
    
    // Limpiar sessionStorage
    const sessionStorageKeys = [
      'pending_2fa_credentials',
      'showAirportAutoSelected'
    ]
    
    sessionStorageKeys.forEach(key => sessionStorage.removeItem(key))
    
    console.log('🧹 Session data cleared')
  }

  /**
   * Redirigir al login
   */
  async redirectToLogin(): Promise<void> {
    await this.logout('/login')
  }
}

// Exportar instancia singleton
export const authService = AuthService.getInstance()
export default authService