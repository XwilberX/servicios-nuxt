<template>
  <div>
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <div>
        <label for="username" class="block text-sm font-medium text-gray-700">
          Usuario
        </label>
        <div class="mt-1">
          <input
            id="username"
            v-model="form.username"
            name="username"
            type="text"
            required
            class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Ingresa tu usuario"
          >
        </div>
      </div>

      <div>
        <label for="password" class="block text-sm font-medium text-gray-700">
          Contraseña
        </label>
        <div class="mt-1">
          <input
            id="password"
            v-model="form.password"
            name="password"
            type="password"
            required
            class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Ingresa tu contraseña"
          >
        </div>
      </div>

      <div>
        <button
          type="submit"
          :disabled="isLoading"
          class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="isLoading" class="absolute left-0 inset-y-0 flex items-center pl-3">
            <svg class="animate-spin h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
          </span>
          {{ isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión' }}
        </button>
      </div>
    </form>

    <!-- Demo message -->
    <div class="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-yellow-800">
            Demo - Sistema de Autenticación
          </h3>
          <div class="mt-2 text-sm text-yellow-700">
            <p>Este es un sistema de demostración. En la implementación real se conectará con las APIs de autenticación configuradas.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick access -->
    <div class="mt-4 text-center">
      <NuxtLink 
        to="/"
        class="text-sm text-blue-600 hover:text-blue-500 font-medium"
      >
        ← Volver al Dashboard (Demo)
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { LoginCredentials } from '~/types'

// Configurar layout de autenticación
definePageMeta({
  layout: 'auth'
})

// Estado del formulario
const form = ref<LoginCredentials>({
  username: '',
  password: ''
})

const isLoading = ref(false)

// Función para manejar el envío del formulario
const handleSubmit = async () => {
  if (!form.value.username || !form.value.password) {
    return
  }

  isLoading.value = true
  
  try {
    // Demo: simular login exitoso después de 2 segundos
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // En la implementación real, aquí llamarías a authService.startLogin2FA()
    console.log('Demo login:', form.value)
    
    // Simular datos de usuario para demo
    if (process.client) {
      localStorage.setItem('isAuthenticated', 'true')
      localStorage.setItem('user_data', JSON.stringify({
        id: 1,
        username: form.value.username,
        first_name: 'Usuario',
        last_name: 'Demo',
        email: 'demo@ejemplo.com'
      }))
      localStorage.setItem('portales', JSON.stringify([{
        id: 1,
        codigo: 'DEMO',
        descripcion: 'Aeropuerto Demo',
        activo: true
      }]))
    }
    
    // Redirigir al dashboard
    await navigateTo('/')
  } catch (error) {
    console.error('Error en login:', error)
  } finally {
    isLoading.value = false
  }
}

// Metadata de la página
useHead({
  title: 'Login - Servicios Aeroportuarios',
  meta: [
    { name: 'description', content: 'Accede al sistema de servicios aeroportuarios' }
  ]
})
</script>