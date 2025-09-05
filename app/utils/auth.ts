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
      return await authApiRequest(API_CONFIG.AUTH_API.ENDPOINTS.USER_INFO, {
        method: 'POST',
        body: { username }
      })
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
          body: { code }
        }
      )
      
      if (response.token || response.authenticated) {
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
   * Verificar sesión del servidor
   */
  async verifyServerSession(): Promise<{
    isValid: boolean
    userData?: User
    portales?: Portal[]
    error?: string
  }> {
    try {
      console.log('📡 Verificando sesión en servidor...')
      
      const response = await authApiRequest<AuthResponse>(
        API_CONFIG.AUTH_API.ENDPOINTS.VERIFY_SESSION,
        { method: 'POST' }
      )
      
      console.log('📡 Respuesta del servidor:', response)
      
      if (response.authenticated === true) {
        console.log('✅ Servidor confirma autenticación')
        
        // Actualizar datos locales con datos del servidor
        if (process.client) {
          if (response.usuario) {
            const userData = {
              ...response.usuario,
              portales: response.portales || []
            }
            localStorage.setItem('user_data', JSON.stringify(userData))
          }
          
          if (response.portales) {
            localStorage.setItem('portales', JSON.stringify(response.portales))
          }
          
          localStorage.setItem('isAuthenticated', 'true')
        }
        
        return {
          isValid: true,
          userData: response.usuario,
          portales: response.portales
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
   * Logout completo
   */
  async logout(): Promise<boolean> {
    try {
      if (!process.client) return false

      // Limpiar todo el localStorage relacionado con autenticación
      const keysToRemove = [
        'isAuthenticated',
        'user_data',
        'portales',
        'selectedAirport',
        'auth_token',
        'pending_2fa_credentials'
      ]
      
      keysToRemove.forEach(key => localStorage.removeItem(key))
      
      // Limpiar sessionStorage también
      sessionStorage.removeItem('pending_2fa_credentials')
      sessionStorage.removeItem('showAirportAutoSelected')
      
      console.log('🔓 Logout completado')
      
      return true
    } catch (error) {
      console.error('Error en logout:', error)
      return false
    }
  }

  /**
   * Redirigir al login
   */
  redirectToLogin(): void {
    this.logout()
    if (process.client) {
      navigateTo('/login')
    }
  }
}

// Exportar instancia singleton
export const authService = AuthService.getInstance()
export default authService