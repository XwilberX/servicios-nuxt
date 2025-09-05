<template>
  <div class="p-6 max-w-4xl mx-auto">
    <h1 class="text-3xl font-bold text-gray-900 mb-8">Demo Sistema de Notificaciones</h1>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Botones de prueba -->
      <div class="bg-white p-6 rounded-lg shadow-md">
        <h2 class="text-xl font-semibold mb-4">Probar Notificaciones</h2>
        
        <div class="space-y-3">
          <button
            @click="showSuccessNotification"
            class="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            Notificación de Éxito
          </button>
          
          <button
            @click="showErrorNotification"
            class="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Notificación de Error
          </button>
          
          <button
            @click="showWarningNotification"
            class="w-full px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors"
          >
            Notificación de Advertencia
          </button>
          
          <button
            @click="showInfoNotification"
            class="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Notificación Informativa
          </button>
          
          <button
            @click="showMultipleNotifications"
            class="w-full px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
          >
            Múltiples Notificaciones
          </button>
        </div>
      </div>
      
      <!-- Información del sistema -->
      <div class="bg-white p-6 rounded-lg shadow-md">
        <h2 class="text-xl font-semibold mb-4">Características del Sistema</h2>
        
        <ul class="space-y-2 text-sm text-gray-600">
          <li>✅ Progress bar animada</li>
          <li>✅ Auto-dismiss configurable</li>
          <li>✅ Hover para pausar timer</li>
          <li>✅ Animaciones suaves</li>
          <li>✅ Iconos por tipo</li>
          <li>✅ Colores diferenciados</li>
          <li>✅ Responsive design</li>
          <li>✅ Botón cerrar manual</li>
          <li>✅ Z-index alto</li>
          <li>✅ Posición fija top-right</li>
        </ul>
      </div>
    </div>
    
    <!-- Ejemplos de código -->
    <div class="mt-8 bg-gray-800 text-white p-6 rounded-lg">
      <h3 class="text-lg font-semibold mb-4">Uso del sistema</h3>
      <pre class="text-sm overflow-x-auto"><code>// En cualquier componente Vue
const { success, error, warning, info } = useNotificationStore()

// Notificaciones simples
success('Operación completada exitosamente')
error('Hubo un error al procesar la solicitud')
warning('Advertencia: revisa los datos')
info('Información actualizada')

// Con duración personalizada
success('Guardado correctamente', 5000)
error('Error crítico', 10000)</code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
const { success, error, warning, info } = useNotificationStore()

const showSuccessNotification = () => {
  success('¡Operación completada exitosamente!', 4000)
}

const showErrorNotification = () => {
  error('Error al procesar la solicitud. Inténtalo de nuevo.', 5000)
}

const showWarningNotification = () => {
  warning('Advertencia: Algunos campos pueden estar incompletos', 4500)
}

const showInfoNotification = () => {
  info('La información ha sido actualizada correctamente', 3500)
}

const showMultipleNotifications = () => {
  info('Primera notificación', 6000)
  setTimeout(() => warning('Segunda notificación', 5000), 500)
  setTimeout(() => success('Tercera notificación', 4000), 1000)
  setTimeout(() => error('Cuarta notificación', 7000), 1500)
}
</script>