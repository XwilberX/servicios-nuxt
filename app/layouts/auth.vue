<template>
  <div class="min-h-screen relative overflow-hidden">
    <!-- Background pattern layer -->
    <div class="auth-background"></div>
    
    <!-- Overlay layer -->
    <div class="auth-overlay"></div>
    
    <!-- Main content -->
    <main 
      class="relative z-10 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
      role="main"
      aria-label="Página de autenticación"
    >
      <!-- Content container -->
      <div class="w-full max-w-md space-y-8">
        <!-- Login form slot -->
        <div class="relative z-20">
          <slot />
        </div>
        
        <!-- Footer -->
        <footer class="text-center pt-6">
          <p class="text-xs text-gray-500/80 bg-white/60 backdrop-blur-sm rounded-lg px-3 py-2">
            © {{ new Date().getFullYear() }} {{ appName }}. Todos los derechos reservados.
          </p>
        </footer>
      </div>
    </main>
    
    <!-- Sistema de notificaciones -->
    <NotificationSystem />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useBranding } from '~/composables/useBranding'
import { authService } from '~/utils/auth'
import NotificationSystem from '~/components/ui/NotificationSystem.vue'

// Composables
const { appName, backgroundPattern } = useBranding()

// Verificar sesión activa y redirigir si es necesario
const checkActiveSession = async () => {
  try {
    if (!process.client) return
    
    console.log('🔍 AuthLayout: Verificando sesión activa...')
    
    // Verificar sesión en servidor
    const serverResult = await authService.verifyServerSession()
    console.log('🌐 Resultado del servidor:', serverResult)
    
    if (serverResult.isValid) {
      console.log('✅ Servidor confirma sesión válida, verificando completitud...')
      
      // Verificación completa con manejo de aeropuertos
      const fullResult = await authService.verifyForLayout()
      console.log('🔍 Resultado de verificación completa:', fullResult)
      
      if (fullResult.isValid) {
        console.log('✅ Sesión completamente válida en login, redirigiendo a /...')
        
        // Si se auto-seleccionó un aeropuerto, guardarlo para mostrar notificación después
        if (fullResult.autoSelectedAirport) {
          sessionStorage.setItem('showAirportAutoSelected', JSON.stringify(fullResult.autoSelectedAirport))
        }
        
        await navigateTo('/')
      } else {
        console.log('❌ Verificación completa falló:', fullResult.error)
        // Hay sesión en servidor pero falla alguna validación local
        // Mostrar login para que pueda reautenticarse
      }
    } else {
      console.log('❌ Servidor dice que no hay sesión válida:', serverResult.error)
      // No hay sesión en el servidor, mostrar login normal
    }
  } catch (error) {
    console.log('💥 Error verificando sesión en AuthLayout:', error)
    // Error en verificación, mostrar login normal
  }
}

// Aplicar background pattern dinámico
const applyBackground = () => {
  if (!process.client) return
  
  const style = document.createElement('style')
  style.id = 'auth-background-style'
  style.textContent = `
    .auth-background {
      background-image: url('${backgroundPattern.value}');
    }
  `
  document.head.appendChild(style)
}

// Limpiar estilos al desmontar
const cleanupStyles = () => {
  if (!process.client) return
  
  const style = document.getElementById('auth-background-style')
  if (style) {
    style.remove()
  }
}

// Lifecycle hooks
onMounted(() => {
  applyBackground()
  checkActiveSession()
})

onUnmounted(() => {
  cleanupStyles()
})

// Metadata de la página
useHead({
  title: `${appName.value} - Iniciar Sesión`,
  meta: [
    { name: 'description', content: `Accede al sistema ${appName.value}` },
    { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
    { name: 'theme-color', content: '#ffffff' }
  ],
  htmlAttrs: {
    lang: 'es'
  },
  bodyAttrs: {
    class: 'bg-gray-50 antialiased'
  }
})
</script>

<style scoped>
/* Background pattern layer (replicando el diseño original) */
.auth-background {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f8fafc;
  background-repeat: repeat;
  background-size: 350px 494px;
  z-index: -2;
}

/* Overlay sutil (replicando el diseño original) */
.auth-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(0.5px);
  z-index: -1;
}

/* Animaciones mejoradas */
main {
  animation: authFadeIn 0.4s ease-out;
}

@keyframes authFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Responsive improvements */
@media (max-width: 640px) {
  main {
    padding-left: 1rem;
    padding-right: 1rem;
  }
  
  .auth-background {
    background-size: 250px 354px;
  }
}

@media (max-width: 480px) {
  .auth-background {
    background-size: 200px 284px;
  }
}

/* High contrast mode support */
@media (prefers-contrast: high) {
  .auth-overlay {
    background: rgba(255, 255, 255, 0.4);
  }
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {
  main {
    animation: none;
  }
  
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Focus visible improvements */
:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
  border-radius: 4px;
}

/* Print styles */
@media print {
  .auth-background,
  .auth-overlay {
    display: none;
  }
  
  main {
    background: white;
    color: black;
  }
}
</style>