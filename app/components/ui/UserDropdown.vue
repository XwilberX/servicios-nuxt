<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { authService } from '~/utils/auth'

const isOpen = ref(false)
const showLogoutModal = ref(false)
const dropdownRef = ref<HTMLElement>()

// Datos del usuario
const userData = ref<any>(null)
const selectedAirport = ref<any>(null)

const userName = computed(() => {
  if (!userData.value) return 'Cargando...'
  return userData.value.nombre 
    ? `${userData.value.nombre} ${userData.value.apellido || ''}`.trim()
    : userData.value.username || 'Usuario'
})

const userEmail = computed(() => {
  if (!userData.value) return '...'
  return userData.value.email || userData.value.username || '...'
})

const userProfile = computed(() => {
  try {
    return authService.getUserProfile() || '...'
  } catch (error) {
    return '...'
  }
})

const userInitials = computed(() => {
  if (!userData.value) return '--'
  const firstName = userData.value.nombre || userData.value.username || ''
  const lastName = userData.value.apellido || ''
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
})

// Cargar datos del usuario
const loadUserData = () => {
  if (process.client) {
    try {
      userData.value = authService.getUserData()
      
      const savedAirport = localStorage.getItem('selectedAirport')
      if (savedAirport) {
        selectedAirport.value = JSON.parse(savedAirport)
      }
    } catch (error) {
      console.error('Error cargando datos del usuario:', error)
    }
  }
}

const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

const handleLogout = async () => {
  showLogoutModal.value = true
  isOpen.value = false
}

const confirmLogout = async () => {
  try {
    showLogoutModal.value = false
    await authService.logout('/login')
    // No necesitamos navigateTo porque logout ya redirige con window.location.href
  } catch (error) {
    console.error('Error en logout:', error)
    showLogoutModal.value = false
  }
}

const cancelLogout = () => {
  showLogoutModal.value = false
}

const handleProfile = () => {
  navigateTo('/profile')
  isOpen.value = false
}

// Cerrar dropdown al hacer click fuera
const handleClickOutside = (event: Event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => {
  loadUserData()
  document.addEventListener('click', handleClickOutside)
  
  // Escuchar cambios de aeropuerto
  window.addEventListener('airportChanged', (event: any) => {
    selectedAirport.value = event.detail
  })
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div class="relative" ref="dropdownRef">
    <!-- User Profile Button - Exactamente igual al original -->
    <button 
      type="button" 
      @click="toggleDropdown"
      class="flex items-center justify-center text-sm bg-blue-600 hover:bg-blue-700 rounded-full focus:ring-4 focus:ring-blue-300 w-8 h-8 sm:w-10 sm:h-10 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200"
      :aria-expanded="isOpen"
    >
      <span class="sr-only">Open user menu</span>
      <span class="text-xs sm:text-sm text-white font-bold">{{ userInitials }}</span>
    </button>

    <!-- Profile Card Dropdown - Exactamente igual al original -->
    <div v-if="isOpen" class="fixed top-16 right-20 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-[9999]">
      <div class="p-6 text-center">
        <div class="w-20 h-20 bg-blue-600 rounded-full flex-shrink-0 flex items-center justify-center mx-auto mb-4 shadow-lg">
          <span class="text-white text-3xl font-bold">{{ userInitials }}</span>
        </div>
        <h3 class="mb-1 text-xl font-bold text-gray-900 truncate">{{ userName }}</h3>
        <p class="text-gray-700 mb-2 truncate">{{ userEmail }}</p>
        <span class="text-sm text-gray-800 bg-gray-100 rounded-full px-3 py-1 inline-block border border-gray-300">{{ userProfile }}</span>
      </div>
      
      <div class="flex items-center p-3 border-t border-gray-100 rounded-b-xl space-x-2">
        <button 
          @click="handleProfile"
          class="w-full py-2 px-4 text-sm font-medium text-gray-700 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-50 hover:text-blue-600 focus:z-10 text-center transition-colors duration-200"
        >
          Ver perfil
        </button>
        <button 
          @click="handleLogout"
          type="button" 
          class="w-full text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:outline-none focus:ring-red-200 font-medium rounded-lg text-sm px-4 py-2 text-center transition-all duration-200 hover:shadow-lg cursor-pointer"
        >
          Cerrar sesión
        </button>
      </div>
    </div>

    <!-- Modal de confirmación de logout - Exactamente como el proyecto anterior -->
    <div 
      v-if="showLogoutModal"
      class="fixed top-0 left-0 w-full h-full bg-black/50 z-[99999999] flex items-center justify-center"
      @click="cancelLogout"
    >
      <div 
        @click.stop
        class="bg-white p-8 rounded-xl shadow-2xl w-[90%] max-w-md"
      >
        <!-- Header del modal -->
        <div class="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
          <h2 class="text-xl font-semibold text-gray-800">
            Confirmar salida
          </h2>
          <button 
            @click="cancelLogout"
            class="text-gray-400 hover:text-gray-600 text-2xl font-bold leading-none p-1 rounded hover:bg-gray-100 transition-all duration-200"
          >
            ×
          </button>
        </div>

        <!-- Contenido del modal -->
        <div class="mb-6">
          <p class="text-gray-600 leading-relaxed">
            ¿Estás seguro de que quieres cerrar sesión? Tendrás que volver a iniciar sesión para acceder al sistema.
          </p>
        </div>

        <!-- Footer con botones -->
        <div class="flex gap-3 justify-end">
          <button 
            @click="cancelLogout"
            type="button" 
            class="px-5 py-3 bg-gray-50 text-gray-600 border border-gray-300 rounded-lg font-medium hover:bg-gray-100 transition-all duration-200"
          >
            Cancelar
          </button>
          <button 
            @click="confirmLogout"
            type="button"
            class="px-5 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-all duration-200"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  </div>
</template>