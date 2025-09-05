// Configuración de APIs para Nuxt
// Este archivo centraliza la configuración de las URLs de todas las APIs

import type { RuntimeConfig } from '@nuxt/schema'

// Interfaces de tipos
export interface ApiResponse<T = any> {
  data?: T
  items?: T[]
  total?: number
  limit?: number
  offset?: number
  has_next?: boolean
  has_prev?: boolean
  error?: string
  message?: string
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  body?: any
  headers?: Record<string, string>
  query?: Record<string, any>
}

// Función para obtener runtime config
const getRuntimeConfig = (): RuntimeConfig => {
  if (process.client) {
    // En el cliente, usar useRuntimeConfig() de Nuxt
    return useRuntimeConfig()
  } else {
    // En el servidor, usar process.env directamente
    return {
      public: {
        authUrl: process.env.AUTH_URL || 'http://localhost:8001',
        portalUrl: process.env.PORTAL_URL || 'http://localhost:8000/api/v1',
        bovedaFiscalUrl: process.env.BOVEDA_FISCAL_URL || 'http://10.20.170.170:8091',
        jweSecretKey: process.env.JWE_SECRET_KEY || ''
      }
    } as RuntimeConfig
  }
}

// Configuración de APIs separadas
export const API_CONFIG = {
  // API de Autenticación
  AUTH_API: {
    get BASE_URL(): string { 
      return getRuntimeConfig().public.authUrl as string
    },
    ENDPOINTS: {
      // Endpoints básicos
      CSRF: "/api/users/csrf/",

      // Flujo 2FA completo
      USER_INFO: "/api/users/user-info/", // Verificar existencia de usuario
      LOGIN: "/api/users/login/", // Login + envío código 2FA
      VERIFY_CODE: "/api/users/verify-code/", // Verificar código 2FA
      RESEND_CODE: "/api/users/resend-code/", // Reenviar código 2FA
      VERIFY_SESSION: "/api/users/verify-session/", // Verificar sesión SSO
      LOGOUT: "/api/users/logout/", // Cerrar sesión
      CHANGE_PASSWORD_SESSION: "/api/users/change-password-session/", // Cambiar contraseña con sesión activa
    },
  },

  // API de Branding (sin /api/v1)
  BRANDING_API: {
    get BASE_URL(): string { 
      const config = getRuntimeConfig()
      let brandingUrl = config.public.portalUrl as string
      
      // Remover /api/v1 del final si existe (branding no lo usa)
      if (brandingUrl.endsWith('/api/v1')) {
        brandingUrl = brandingUrl.slice(0, -7) // Quitar '/api/v1'
      } else if (brandingUrl.endsWith('/api/v1/')) {
        brandingUrl = brandingUrl.slice(0, -8) // Quitar '/api/v1/'
      }
      
      // Asegurar que no termine con /
      if (brandingUrl.endsWith('/')) {
        brandingUrl = brandingUrl.slice(0, -1)
      }

      return brandingUrl
    },
    ENDPOINTS: {
      CONFIG: "/branding/config",
      UPLOAD: "/branding/upload",
      DELETE: "/branding/delete",
    },
  },

  // API de Lógica de Negocio (Portal)
  BUSINESS_API: {
    get BASE_URL(): string { 
      return getRuntimeConfig().public.portalUrl as string
    },
    ENDPOINTS: {
      // Aerolíneas (sin /api/v1 porque ya está en BASE_URL)
      AEROLINEAS: "/aerolineas/",

      // Aeronaves
      AERONAVES: "/aeronaves/",

      // Clientes
      CLIENTES: "/clientes/",

      // Matrículas
      MATRICULAS: "/matriculas/",

      // Aeropuertos
      AEROPUERTOS: "/aeropuertos/",
      AEROPUERTOS_GAFSACOMM: "/aeropuertos_gafsacomm/",

      // Vuelos
      VUELOS: "/vuelos/",
      VUELOS_COMERCIALES: "/vuelos_comerciales/",
      VUELOS_AVIACION_GENERAL: "/vuelos_aviacion_general/",

      // Facturación
      FACTURACION: "/facturacion/",

      // Tarifas de Servicios
      TARIFAS_SERVICIOS: "/tarifas_servicios/",
      TARIFAS_AVIACION_GENERAL: "/tarifas_aviacion_general/",
      
      // Servicios Maestros
      UNIDADES_COBRO: "/servicios_maestros/unidades_cobro",
      CATEGORIAS: "/servicios_maestros/categorias",
      TIPOS_CAMBIO: "/servicios_maestros/tipos_cambio",

      // Calculadora
      CALCULADORA: "/calculadora/",
    },
  },

  // API de Bóveda Fiscal
  BOVEDA_FISCAL_API: {
    get BASE_URL(): string { 
      return getRuntimeConfig().public.bovedaFiscalUrl as string
    },
    ENDPOINTS: {
      BUSCAR: "/api/boveda_fiscal/buscar",
      DESCARGAR: "/api/boveda_fiscal/descargar",
      DESCARGAR_PDF: "/api/boveda_fiscal/descargar_pdf",
    },
  },
} as const

// Configuración de cookies para CSRF
export const CSRF_COOKIE_CONFIG = {
  httpOnly: false,
  secure: false, // En desarrollo, cambiar a true en producción
  sameSite: "lax" as const,
}

// Funciones helper para construir URLs
export function buildAuthApiUrl(endpoint: string): string {
  return `${API_CONFIG.AUTH_API.BASE_URL}${endpoint}`
}

export function buildBrandingApiUrl(endpoint: string): string {
  return `${API_CONFIG.BRANDING_API.BASE_URL}${endpoint}`
}

export function buildBusinessApiUrl(endpoint: string): string {
  return `${API_CONFIG.BUSINESS_API.BASE_URL}${endpoint}`
}

export function buildBovedaFiscalApiUrl(endpoint: string): string {
  return `${API_CONFIG.BOVEDA_FISCAL_API.BASE_URL}${endpoint}`
}

// Función helper para obtener URL del endpoint CSRF
export function getCSRFEndpointUrl(): string {
  return buildAuthApiUrl(API_CONFIG.AUTH_API.ENDPOINTS.CSRF)
}

// Cache simple para token CSRF
let cachedCSRFToken: string | null = null
let tokenCacheTime = 0
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutos

// Función para obtener token CSRF con cache
async function getCSRFToken(): Promise<string | null> {
  try {
    // Usar cache si es válido
    const now = Date.now()
    if (cachedCSRFToken && now - tokenCacheTime < CACHE_DURATION) {
      return cachedCSRFToken
    }

    // Obtener nuevo token del servidor
    const response = await $fetch<any>(buildAuthApiUrl(API_CONFIG.AUTH_API.ENDPOINTS.CSRF), {
      method: 'GET',
      credentials: 'include'
    })
    
    const token = response.csrfToken || response.csrf_token || response.token
    if (token) {
      cachedCSRFToken = token
      tokenCacheTime = now
    }
    
    return token || null
  } catch (error) {
    console.warn('Error obteniendo token CSRF:', error)
    return null
  }
}

// Función para hacer requests HTTP con configuración Nuxt
export async function makeApiRequest<T = any>(
  url: string, 
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  try {
    // Obtener token CSRF solo para POST requests
    let csrfToken: string | null = null
    if (options.method === 'POST') {
      csrfToken = await getCSRFToken()
    }

    const response = await $fetch<ApiResponse<T>>(url, {
      method: options.method || 'GET',
      body: options.body,
      query: options.query,
      headers: {
        'Content-Type': 'application/json',
        ...(csrfToken && { 'X-CSRFToken': csrfToken }),
        ...options.headers
      },
      credentials: 'include', // Incluir cookies en requests cross-origin
      onRequest({ request, options }) {
        // Log de requests en desarrollo  
        if (process.dev) {
          console.log('🚀 API Request:', {
            url: request,
            method: options.method,
            headers: Object.fromEntries(options.headers?.entries() || []),
            body: options.body
          })
        }
      },
      onRequestError({ error }) {
        console.error('Error en request:', error)
      },
      onResponseError({ response }) {
        console.error('Error en respuesta:', response.status, response.statusText)
      }
    })

    return response
  } catch (error) {
    console.error('Error en makeApiRequest:', error)
    throw error
  }
}

// Función helper para hacer requests a la API de Business
export async function businessApiRequest<T = any>(
  endpoint: string, 
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const url = buildBusinessApiUrl(endpoint)
  return await makeApiRequest<T>(url, options)
}

// Función helper para hacer requests a la API de Auth
export async function authApiRequest<T = any>(
  endpoint: string, 
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const url = buildAuthApiUrl(endpoint)
  return await makeApiRequest<T>(url, options)
}

// Función helper para hacer requests a la API de Bóveda Fiscal
export async function bovedaFiscalApiRequest<T = any>(
  endpoint: string, 
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const url = buildBovedaFiscalApiUrl(endpoint)
  return await makeApiRequest<T>(url, options)
}