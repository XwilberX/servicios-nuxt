<template>
  <div class="p-6 max-w-4xl mx-auto">
    <h1 class="text-3xl font-bold text-gray-900 mb-8">Test Sistema de Notificaciones</h1>
    
    <div class="bg-white p-6 rounded-lg shadow-md">
      <h2 class="text-xl font-semibold mb-4">Probar Notificaciones</h2>
      
      <div class="grid grid-cols-1 gap-3">
        <!-- Botón Success -->
        <button
          type="button"
          @click="testSuccess"
          class="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          ✓ Notificación de Éxito (Verde)
        </button>
        
        <!-- Botón Error -->
        <button
          type="button"
          @click="testError"
          class="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          ✗ Notificación de Error (Rojo)
        </button>
        
        <!-- Botón Warning - EXPLÍCITAMENTE VISIBLE -->
        <button
          type="button"
          @click="testWarning"
          class="w-full px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-500"
          style="background-color: rgb(202, 138, 4) !important;"
        >
          ⚠ Notificación de Advertencia (Amarillo)
        </button>
        
        <!-- Botón Info -->
        <button
          type="button"
          @click="testInfo"
          class="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          ℹ Notificación Informativa (Azul)
        </button>
        
        <!-- Botón Multiple -->
        <button
          type="button"
          @click="testMultiple"
          class="w-full px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          ⋯ Múltiples Notificaciones
        </button>
      </div>
      
      <div class="mt-6 p-4 bg-gray-100 rounded text-sm">
        <p class="font-semibold mb-2">Estado de pruebas:</p>
        <p>Última notificación: {{ lastNotification }}</p>
        <p>Total de clics: {{ clickCount }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useNotificationStore } from '~/composables/useNotificationStore'

// Estado local para debugging
const lastNotification = ref('Ninguna')
const clickCount = ref(0)

// Obtener el store
const notificationStore = useNotificationStore()

// Funciones de prueba explícitas
const testSuccess = () => {
  clickCount.value++
  lastNotification.value = 'Success'
  console.log('Testing success notification')
  notificationStore.success('¡Operación completada exitosamente!', 4000)
}

const testError = () => {
  clickCount.value++
  lastNotification.value = 'Error'
  console.log('Testing error notification')
  notificationStore.error('Error al procesar la solicitud', 5000)
}

const testWarning = () => {
  clickCount.value++
  lastNotification.value = 'Warning'
  console.log('Testing warning notification')
  notificationStore.warning('Advertencia: Revisa los datos', 4500)
}

const testInfo = () => {
  clickCount.value++
  lastNotification.value = 'Info'
  console.log('Testing info notification')
  notificationStore.info('Información actualizada', 3500)
}

const testMultiple = () => {
  clickCount.value++
  lastNotification.value = 'Multiple'
  console.log('Testing multiple notifications')
  
  notificationStore.info('Primera notificación', 6000)
  setTimeout(() => notificationStore.warning('Segunda notificación', 5000), 500)
  setTimeout(() => notificationStore.success('Tercera notificación', 4000), 1000)
  setTimeout(() => notificationStore.error('Cuarta notificación', 7000), 1500)
}

// Log para verificar que el componente se monta correctamente
onMounted(() => {
  console.log('Test notifications page mounted')
})
</script>