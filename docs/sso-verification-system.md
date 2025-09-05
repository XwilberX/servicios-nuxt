# Sistema SSO con Verificación por Capas

Un sistema de verificación de sesión inteligente para portales web que detecta automáticamente cuando un usuario pierde acceso desde otros portales o dispositivos.

## ¿Qué hace?

- **Detecta logout desde otros portales**: Si cierras sesión en otro navegador/dispositivo, automáticamente te saca de todos los portales
- **Detecta pérdida de permisos**: Si te quitan acceso a un portal, te redirige inmediatamente
- **Optimizado**: No sobrecarga el servidor con verificaciones innecesarias

## Cómo funciona (4 Capas)

### Capa 1: Verificación Rápida (0ms)
```javascript
// Verifica datos locales (localStorage)
const hasAuth = localStorage.getItem('isAuthenticated') === 'true'
const hasPortal = localStorage.getItem('current_portal')
```
- ✅ **Instantáneo** - No usa internet
- ❌ **No detecta** cambios desde otros dispositivos

### Capa 2: Verificación en Servidor (500ms)
```javascript
// Verifica con el servidor
const response = await fetch('/api/verify-session')
```
- ✅ **Detecta** logout desde otros portales
- ✅ **Detecta** cambios de permisos
- ❌ **Usa internet** - más lento

### Capa 3: Verificación Periódica (cada 3 minutos)
```javascript
// Se ejecuta automáticamente cada 3 minutos
setInterval(() => verificarServidor(), 3 * 60 * 1000)
```
- ✅ **Detecta cambios** sin que el usuario haga nada
- ❌ **Puede tardar hasta 3 minutos** en detectar cambios

### Capa 4: Verificación por Eventos
```javascript
// Cuando el usuario hace focus en la ventana
window.addEventListener('focus', () => verificarServidor())
```
- ✅ **Detecta inmediatamente** cuando regresas al navegador
- ✅ **Solo verifica cuando es necesario**

## Implementación (Vue.js)

### 1. Crear el Servicio Base

```javascript
// authService.js
class AuthService {
  // Verificación rápida (localStorage)
  quickCheck() {
    const hasAuth = localStorage.getItem('isAuthenticated') === 'true'
    const hasPortal = localStorage.getItem('current_portal')
    return { hasAuth, hasPortal }
  }

  // Verificación en servidor
  async serverCheck() {
    try {
      const response = await fetch('/api/verify-session', {
        method: 'GET',
        credentials: 'include' // Importante para cookies
      })
      const data = await response.json()
      
      if (!data.authenticated) {
        this.redirectToLogin()
        return false
      }
      
      return true
    } catch (error) {
      console.error('Error verificando sesión:', error)
      return false
    }
  }

  redirectToLogin() {
    localStorage.clear()
    window.location.href = '/login'
  }
}
```

### 2. Crear el Sistema de Capas

```javascript
// ssoSystem.js
class SSOSystem {
  constructor(config = {}) {
    this.interval = config.interval || 3 * 60 * 1000 // 3 minutos
    this.authService = new AuthService()
    this.timer = null
  }

  // Inicializar sistema completo
  async initialize() {
    // Capa 1: Quick check
    const quickResult = this.authService.quickCheck()
    if (!quickResult.hasAuth) {
      this.authService.redirectToLogin()
      return
    }

    // Capa 2: Verificación inicial con servidor
    const serverValid = await this.authService.serverCheck()
    if (!serverValid) return

    // Capa 3: Verificación periódica
    this.startPeriodicVerification()

    // Capa 4: Verificación por eventos
    this.setupEventListeners()
  }

  startPeriodicVerification() {
    this.timer = setInterval(() => {
      this.authService.serverCheck()
    }, this.interval)
  }

  setupEventListeners() {
    window.addEventListener('focus', () => {
      if (!document.hidden) {
        this.authService.serverCheck()
      }
    })

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.authService.serverCheck()
      }
    })
  }

  destroy() {
    if (this.timer) clearInterval(this.timer)
    window.removeEventListener('focus', this.handleFocus)
    document.removeEventListener('visibilitychange', this.handleVisibility)
  }
}
```

### 3. Crear el Composable para Vue

```javascript
// composables/useSSO.js
import { ref, onMounted, onUnmounted } from 'vue'

export const useSSO = (config = {}) => {
  const {
    verificationInterval = 3 * 60 * 1000, // 3 minutos
    enableFocusVerification = true,
    enableVisibilityVerification = true,
    portalCode = 'servicios-aeropuertuarios'
  } = config

  // Estados reactivos
  const isAuthenticated = ref(false)
  const isVerifying = ref(true)
  const hasPortalAccess = ref(false)
  const sessionData = ref(null)

  // Referencias para cleanup
  let intervalTimer = null
  let focusHandler = null
  let visibilityHandler = null

  const authService = new AuthService()

  // Verificación completa
  const performFullVerification = async () => {
    // Capa 1: Quick check
    const quickResult = authService.quickCheck()
    if (!quickResult.hasAuth || !quickResult.hasPortal) {
      authService.redirectToLogin()
      return false
    }

    // Capa 2: Server check
    const serverValid = await authService.serverCheck()
    if (!serverValid) return false

    // Actualizar estados reactivos
    isAuthenticated.value = true
    hasPortalAccess.value = true
    isVerifying.value = false
    
    return true
  }

  // Inicializar verificación periódica
  const startPeriodicVerification = () => {
    if (intervalTimer) clearInterval(intervalTimer)

    intervalTimer = setInterval(async () => {
      console.log('⏰ SSO: Verificación periódica')
      await authService.serverCheck()
    }, verificationInterval)
  }

  // Configurar verificación por eventos
  const setupEventVerification = () => {
    if (enableFocusVerification) {
      focusHandler = async () => {
        if (!document.hidden) {
          console.log('👁️ SSO: Verificación por focus')
          await authService.serverCheck()
        }
      }
      window.addEventListener('focus', focusHandler)
    }

    if (enableVisibilityVerification) {
      visibilityHandler = async () => {
        if (!document.hidden) {
          console.log('👀 SSO: Verificación por visibilidad')
          await authService.serverCheck()
        }
      }
      document.addEventListener('visibilitychange', visibilityHandler)
    }
  }

  // Inicializar sistema completo
  const initializeSSO = async () => {
    console.log('🚀 SSO: Inicializando sistema')
    
    const isValid = await performFullVerification()
    if (!isValid) return

    startPeriodicVerification()
    setupEventVerification()
    
    console.log('✅ SSO: Sistema inicializado')
  }

  // Cleanup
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

  // Lifecycle hooks
  onMounted(() => {
    initializeSSO()
  })

  onUnmounted(() => {
    cleanup()
  })

  // Return API
  return {
    // Estados reactivos
    isAuthenticated: readonly(isAuthenticated),
    isVerifying: readonly(isVerifying),
    hasPortalAccess: readonly(hasPortalAccess),
    sessionData: readonly(sessionData)
  }
}
```

### 4. Usar en el Layout

```js
<!-- layouts/default.vue -->
<script setup>
import { useSSO } from '~/composables/useSSO'

// Inicializar SSO con configuración
const sso = useSSO({
  verificationInterval: 3 * 60 * 1000, // 3 minutos
  enableFocusVerification: true,
  enableVisibilityVerification: true,
  portalCode: 'servicios-aeropuertuarios'
})
</script>

<template>
  <div class="min-h-screen">
    <!-- Loading mientras verifica -->
    <div v-if="sso.isVerifying" class="flex items-center justify-center h-screen">
      <div class="text-center">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p class="mt-2 text-gray-600">Verificando sesión...</p>
      </div>
    </div>

    <!-- Contenido principal -->
    <div v-else>
      <AppNavbar />
      <main>
        <slot />
      </main>
      <AppFooter />
    </div>
  </div>
</template>
```