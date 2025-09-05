/**
 * Composable SSO para verificación inteligente de sesión por capas
 * Implementa verificación rápida, background y periódica
 */

import { ref, onMounted, onUnmounted } from 'vue'
import { authService } from '~/utils/auth'

export interface SSOConfig {
  verificationInterval?: number // Intervalo de verificación periódica (ms)
  enableFocusVerification?: boolean // Verificar al hacer focus en ventana
  enableVisibilityVerification?: boolean // Verificar al cambiar visibilidad
  portalCode?: string // Código del portal a verificar
}

export const useSSO = (config: SSOConfig = {}) => {
  const {
    verificationInterval = 3 * 60 * 1000, // 3 minutos por defecto
    enableFocusVerification = true,
    enableVisibilityVerification = true,
    portalCode = 'servicios-aeropuertuarios'
  } = config

  // Estados reactivos
  const isAuthenticated = ref(false)
  const isVerifying = ref(true)
  const hasPortalAccess = ref(false)
  const sessionData = ref<any>(null)
  const lastVerification = ref<Date | null>(null)

  // Referencias para cleanup
  let intervalTimer: NodeJS.Timeout | null = null
  let focusHandler: (() => void) | null = null
  let visibilityHandler: (() => void) | null = null

  /**
   * CAPA 1: Verificación rápida (instantánea)
   */
  const performQuickCheck = () => {
    console.log('🚀 SSO: Verificación rápida')
    const quickResult = authService.quickAuthCheck()
    
    if (!quickResult.hasBasicAuth || !quickResult.hasPortalAccess) {
      console.log('❌ SSO: Quick check falló, redirigiendo a login')
      handleAuthFailure('login', 'Sesión no válida')
      return false
    }

    // Quick check pasó
    isAuthenticated.value = true
    hasPortalAccess.value = true
    isVerifying.value = false
    
    console.log('✅ SSO: Quick check exitoso')
    return true
  }

  /**
   * CAPA 2: Verificación en background (con servidor)
   */
  const performBackgroundVerification = async (isInitial = false) => {
    try {
      console.log('🌐 SSO: Verificación en servidor')
      lastVerification.value = new Date()
      
      const serverResult = await authService.verifyServerSession()
      
      if (!serverResult.isValid || !serverResult.hasPortalAccess) {
        console.log('❌ SSO: Servidor rechaza sesión:', serverResult.error)
        
        if (serverResult.hasPortalAccess === false) {
          handleAuthFailure('unauthorized', serverResult.error || 'Sin acceso al portal')
        } else {
          handleAuthFailure('login', serverResult.error || 'Sesión expirada')
        }
        return false
      }

      // Actualizar datos de sesión
      sessionData.value = {
        user: serverResult.userData,
        portales: serverResult.portales,
        lastVerified: new Date()
      }

      console.log('✅ SSO: Verificación de servidor exitosa')
      return true
      
    } catch (error) {
      console.error('🔥 SSO: Error en verificación de servidor:', error)
      
      // Si es verificación inicial, fallar
      if (isInitial) {
        handleAuthFailure('login', 'Error de conectividad')
        return false
      }
      
      // Si es verificación periódica, solo loggear (mantener sesión)
      console.warn('⚠️ SSO: Error en verificación periódica, manteniendo sesión actual')
      return true
    }
  }

  /**
   * CAPA 3: Verificación periódica
   */
  const startPeriodicVerification = () => {
    if (intervalTimer) {
      clearInterval(intervalTimer)
    }

    intervalTimer = setInterval(async () => {
      console.log('⏰ SSO: Verificación periódica')
      await performBackgroundVerification(false)
    }, verificationInterval)

    console.log(`🔄 SSO: Verificación periódica iniciada (${verificationInterval / 60000} min)`)
  }

  /**
   * CAPA 4: Verificación en eventos
   */
  const setupEventVerification = () => {
    if (enableFocusVerification) {
      focusHandler = async () => {
        if (document.hidden) return
        console.log('👁️ SSO: Verificación por focus')
        await performBackgroundVerification(false)
      }
      window.addEventListener('focus', focusHandler)
    }

    if (enableVisibilityVerification) {
      visibilityHandler = async () => {
        if (document.hidden) return
        console.log('👀 SSO: Verificación por visibilidad')
        await performBackgroundVerification(false)
      }
      document.addEventListener('visibilitychange', visibilityHandler)
    }
  }

  /**
   * Manejar fallos de autenticación
   */
  const handleAuthFailure = (redirectType: 'login' | 'unauthorized', reason: string) => {
    console.log(`🚨 SSO: Auth failure - ${redirectType}:`, reason)
    
    // Limpiar datos de sesión
    authService.clearSessionData()
    isAuthenticated.value = false
    hasPortalAccess.value = false
    sessionData.value = null
    
    // Redirigir según el tipo
    if (redirectType === 'unauthorized') {
      navigateTo('/unauthorized')
    } else {
      navigateTo('/login')
    }
  }

  /**
   * Verificación manual (para acciones críticas)
   */
  const verifyCriticalAction = async (): Promise<boolean> => {
    console.log('🔒 SSO: Verificación para acción crítica')
    return await performBackgroundVerification(false)
  }

  /**
   * Cleanup de recursos
   */
  const cleanup = () => {
    if (intervalTimer) {
      clearInterval(intervalTimer)
      intervalTimer = null
    }

    if (focusHandler) {
      window.removeEventListener('focus', focusHandler)
      focusHandler = null
    }

    if (visibilityHandler) {
      document.removeEventListener('visibilitychange', visibilityHandler)
      visibilityHandler = null
    }

    console.log('🧹 SSO: Cleanup completado')
  }

  /**
   * Inicialización del sistema SSO
   */
  const initializeSSO = async () => {
    console.log('🚀 SSO: Inicializando sistema de verificación por capas')
    
    // CAPA 1: Quick check primero
    const quickCheckPassed = performQuickCheck()
    if (!quickCheckPassed) return

    // CAPA 2: Verificación inicial en servidor
    const serverCheckPassed = await performBackgroundVerification(true)
    if (!serverCheckPassed) return

    // CAPA 3: Iniciar verificación periódica
    startPeriodicVerification()

    // CAPA 4: Configurar verificación en eventos
    setupEventVerification()

    console.log('✅ SSO: Sistema completamente inicializado')
  }

  // Lifecycle hooks
  onMounted(() => {
    initializeSSO()
  })

  onUnmounted(() => {
    cleanup()
  })

  // Devolver API del composable
  return {
    // Estados reactivos
    isAuthenticated: readonly(isAuthenticated),
    isVerifying: readonly(isVerifying),
    hasPortalAccess: readonly(hasPortalAccess),
    sessionData: readonly(sessionData),
    lastVerification: readonly(lastVerification),
    
    // Métodos públicos
    verifyCriticalAction,
    performBackgroundVerification: () => performBackgroundVerification(false),
    
    // Info de configuración
    config: {
      verificationInterval,
      enableFocusVerification,
      enableVisibilityVerification,
      portalCode
    }
  }
}