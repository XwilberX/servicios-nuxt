<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
    <div class="sm:mx-auto sm:w-full sm:max-w-md">
      <div class="flex justify-center">
        <div class="h-16 w-16 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
          <svg class="h-10 w-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
          </svg>
        </div>
      </div>
      <h1 class="mt-4 text-center text-3xl font-bold text-gray-900">
        Servicios Aeroportuarios
      </h1>
      <p class="mt-2 text-center text-sm text-gray-600">
        Sistema de Gestión Integral
      </p>
    </div>

    <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
      <div class="bg-white py-8 px-4 shadow-xl sm:rounded-lg sm:px-10 border border-gray-200">
        <slot />
      </div>
    </div>

    <!-- Footer -->
    <div class="mt-8 text-center">
      <p class="text-xs text-gray-500">
        © {{ new Date().getFullYear() }} Servicios Aeroportuarios. Todos los derechos reservados.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
// Layout para páginas de autenticación (login, registro, etc.)
// Incluye branding y diseño centrado

// Verificar que no esté autenticado (middleware se encarga de redirección)
onMounted(() => {
  // Si ya está autenticado, redirigir al dashboard
  if (process.client) {
    const isAuth = localStorage.getItem('isAuthenticated') === 'true'
    if (isAuth) {
      navigateTo('/')
    }
  }
})
</script>

<style scoped>
/* Animaciones sutiles para el login */
.bg-gradient-to-br {
  background-image: linear-gradient(to bottom right, #eff6ff, #e0e7ff);
}

/* Animación de entrada */
.sm\\:rounded-lg {
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>