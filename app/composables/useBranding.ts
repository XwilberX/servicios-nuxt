import { ref, computed } from 'vue'

// Configuración de branding con recursos locales
const DEFAULT_BRANDING = {
  appName: 'Servicios Aeroportuarios',
  loginLogoUrl: '/assets/img/2024sedenagafsacomm.png',
  backgroundPattern: '/assets/img/tex.svg'
}

export function useBranding() {
  const brandingConfig = ref(DEFAULT_BRANDING)

  const appName = computed(() => brandingConfig.value.appName)
  const loginLogoUrl = computed(() => brandingConfig.value.loginLogoUrl)
  const backgroundPattern = computed(() => brandingConfig.value.backgroundPattern)

  return {
    appName,
    loginLogoUrl,
    backgroundPattern,
    brandingConfig
  }
}