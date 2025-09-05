<template>
  <div id="app">
    <!-- Layout principal de la aplicación -->
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup>
// Configurar meta tags globales
useHead({
  title: 'Servicios Aeroportuarios',
  meta: [
    { name: 'description', content: 'Sistema de gestión de servicios aeroportuarios' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { charset: 'utf-8' }
  ],
  link: [
    { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
  ]
})
</script>

<style>
/* Aplicar fuente global */
#app {
  min-height: 100vh;
}
</style>
