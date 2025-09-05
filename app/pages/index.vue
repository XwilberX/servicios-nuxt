<template>
  <!-- Card Container -->
  <div class="p-6">
    <div class="bg-white shadow-sm rounded-lg border border-gray-200">
      <div class="p-6">
        <!-- Compact Layout -->
        <div class="max-w-sm mx-auto text-center">
          <!-- Header -->
          <div class="mb-8">
            <!-- Aeropuerto actual -->
            <div v-if="selectedAirport" class="mb-3 flex justify-center">
              <div class="inline-flex items-center px-3 py-2 bg-blue-50 rounded-lg border border-blue-200">
                <MapPinIcon class="h-4 w-4 text-blue-600 mr-2" />
                <span class="text-sm font-medium text-blue-900">
                  {{ selectedAirport.descripcion }}
                </span>
              </div>
            </div>
            
            <h1 class="text-2xl font-bold text-gray-900 mb-1">Servicios Aeroportuarios</h1>
            <p class="text-sm text-gray-600">
              <span v-if="userName" class="text-gray-900 font-semibold">Bienvenido {{ userName }}</span><span v-if="userName && selectedAirport">, gestiona tus servicios aeroportuarios desde aquí</span><span v-else>Selecciona una opción</span>
            </p>
          </div>

          <!-- Compact Actions -->
          <div class="grid grid-cols-2 gap-3">
            <NuxtLink to="/vuelos-comerciales" class="group flex flex-col items-center p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <div class="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mb-1 group-hover:bg-blue-600 transition-colors">
                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                </svg>
              </div>
              <span class="text-xs font-medium text-gray-900">Vuelos Comerciales</span>
            </NuxtLink>

            <NuxtLink to="/vuelos-aviacion-general" class="group flex flex-col items-center p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <div class="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center mb-1 group-hover:bg-green-600 transition-colors">
                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                </svg>
              </div>
              <span class="text-xs font-medium text-gray-900">Aviación General</span>
            </NuxtLink>

            <NuxtLink to="/calculadora" class="group flex flex-col items-center p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <div class="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center mb-1 group-hover:bg-purple-600 transition-colors">
                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                </svg>
              </div>
              <span class="text-xs font-medium text-gray-900">Calculadora</span>
            </NuxtLink>

            <NuxtLink to="/aerolineas" class="group flex flex-col items-center p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <div class="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center mb-1 group-hover:bg-orange-600 transition-colors">
                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                </svg>
              </div>
              <span class="text-xs font-medium text-gray-900">Catálogos</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { MapPinIcon } from '@heroicons/vue/24/outline'
import { authService } from '~/utils/auth'

// Configurar el layout por defecto
definePageMeta({
  layout: 'default'
})

// Estados reactivos
const userData = ref<any>(null)
const selectedAirport = ref<any>(null)

const userName = computed(() => {
  if (!userData.value) return ''
  return userData.value.nombre 
    ? `${userData.value.nombre} ${userData.value.apellido || ''}`.trim()
    : userData.value.username || 'Usuario'
})

// Cargar datos del usuario y aeropuerto
const loadData = () => {
  if (process.client) {
    try {
      // Cargar datos del usuario
      userData.value = authService.getUserData()
      
      // Cargar aeropuerto seleccionado desde localStorage
      const savedAirport = localStorage.getItem('selectedAirport')
      if (savedAirport) {
        selectedAirport.value = JSON.parse(savedAirport)
      }
      
      console.log('Home - Datos cargados:', {
        user: userData.value,
        airport: selectedAirport.value
      })
    } catch (error) {
      console.error('Error cargando datos:', error)
    }
  }
}

// Cargar datos al montar
onMounted(() => {
  loadData()
  
  // Escuchar cambios de aeropuerto
  window.addEventListener('airportChanged', (event: any) => {
    selectedAirport.value = event.detail
    console.log('Home - Aeropuerto cambiado:', event.detail)
  })
})

// Metadata de la página
useHead({
  title: 'Dashboard - Servicios Aeroportuarios',
  meta: [
    { name: 'description', content: 'Panel principal del sistema de servicios aeroportuarios' }
  ]
})
</script>