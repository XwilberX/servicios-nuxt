<script setup lang="ts">
import { BellIcon, Cog6ToothIcon } from '@heroicons/vue/24/outline';
import { authService } from '~/utils/auth';
import { computed } from 'vue';

const userData = computed(() => authService.getUserData())
const userInitials = computed(() => {
  if (!userData.value) return 'U'
  const firstName = userData.value.first_name || userData.value.username || ''
  const lastName = userData.value.last_name || ''
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
})

// Estado para notificaciones
const notificationCount = ref(3) // Demo

const handleNotifications = () => {
  console.log('Abrir notificaciones')
  // Implementar panel de notificaciones
}

const handleSettings = () => {
  console.log('Abrir configuración')
  // Navegar a configuración
}

const handleProfile = () => {
  navigateTo('/profile')
}
</script>

<template>
  <nav class="bg-white shadow-sm border-b border-gray-200">
    <div class="px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between h-16">
        
        <!-- Left side - Empty space or future content -->
        <div class="flex items-center flex-1">
          <!-- Espacio disponible para futuro contenido -->
        </div>

        <!-- Right side - Actions and User -->
        <div class="flex items-center space-x-4">
          
          <!-- Notifications -->
          <div class="relative">
            <button
              @click="handleNotifications"
              class="bg-white p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 relative"
            >
              <span class="sr-only">Ver notificaciones</span>
              <BellIcon class="h-6 w-6" />
              <span 
                v-if="notificationCount > 0"
                class="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center"
              >
                {{ notificationCount > 9 ? '9+' : notificationCount }}
              </span>
            </button>
          </div>

          <!-- Settings -->
          <button
            @click="handleSettings"
            class="bg-white p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <span class="sr-only">Configuración</span>
            <Cog6ToothIcon class="h-6 w-6" />
          </button>

          <!-- User Profile -->
          <div class="relative">
            <button
              @click="handleProfile"
              class="flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <span class="sr-only">Abrir menú de usuario</span>
              <div class="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
                <span class="text-sm font-medium text-white">
                  {{ userInitials }}
                </span>
              </div>
            </button>
          </div>
          
        </div>
      </div>
    </div>
  </nav>
</template>