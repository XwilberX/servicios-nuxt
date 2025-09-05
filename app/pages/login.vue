<template>
  <LoginForm />
</template>

<script setup lang="ts">
import LoginForm from '~/components/login/LoginForm.vue'

// Configurar layout de autenticación
definePageMeta({
  layout: 'auth'
})

// Metadata se maneja en el layout
</script>