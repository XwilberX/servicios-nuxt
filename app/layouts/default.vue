<script setup lang="ts">
import { ref, provide, onMounted, onUnmounted } from "vue";
import { ArrowsPointingOutIcon, ArrowsPointingInIcon } from '@heroicons/vue/24/outline';
import AppFooter from "~/components/AppFooter.vue";
import AppSidebar from "~/components/AppSidebar.vue";
import AppNavbar from "~/components/AppNavbar.vue";
import NotificationSystem from "~/components/ui/NotificationSystem.vue";
import { useSSO } from '~/composables/useSSO';

const sidebarWidth = ref(256); // 64 * 4 = 256px (w-64)
const isFullscreen = ref(false);

// Inicializar sistema SSO inteligente
const sso = useSSO({
  verificationInterval: 3 * 60 * 1000, // 3 minutos
  enableFocusVerification: true,
  enableVisibilityVerification: true,
  portalCode: 'servicios-aeropuertuarios'
});

const updateSidebarWidth = (isOpen: boolean) => {
  sidebarWidth.value = isOpen ? 256 : 64; // w-64 : w-16
};

const toggleFullscreen = async () => {
  if (!isFullscreen.value) {
    // Entrar a pantalla completa
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      isFullscreen.value = true;
    } catch (err) {
      console.error('Error entering fullscreen:', err);
    }
  } else {
    // Salir de pantalla completa
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
      isFullscreen.value = false;
    } catch (err) {
      console.error('Error exiting fullscreen:', err);
    }
  }
};

// Listener para cuando el usuario salga de fullscreen con ESC o F11
const handleFullscreenChange = () => {
  const isCurrentlyFullscreen = !!document.fullscreenElement;
  isFullscreen.value = isCurrentlyFullscreen;
};

onMounted(() => {
  document.addEventListener('fullscreenchange', handleFullscreenChange);
});

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange);
});

provide('updateSidebarWidth', updateSidebarWidth);
</script>

<template>
  <div class="min-h-screen relative bg-gray-50">
    <!-- Sidebar - hidden when fullscreen -->
    <AppSidebar v-if="!isFullscreen" />
    
    <!-- Fullscreen Toggle Button -->
    <button
      @click="toggleFullscreen"
      class="fixed top-20 right-4 z-40 p-2 bg-white border border-gray-300 rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
      :title="isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'"
    >
      <ArrowsPointingInIcon v-if="isFullscreen" class="h-5 w-5 text-gray-600" />
      <ArrowsPointingOutIcon v-else class="h-5 w-5 text-gray-600" />
    </button>
    
    <div 
      class="flex flex-col min-h-screen transition-all duration-300"
      :class="{ 'ml-0': isFullscreen }"
      :style="{ marginLeft: isFullscreen ? '0px' : sidebarWidth + 'px' }"
    >
      <!-- Navbar - hidden when fullscreen -->
      <AppNavbar v-if="!isFullscreen" />
      
      <!-- Main Content -->
      <main class="flex-1">
        <slot />
      </main>

      <!-- Footer - hidden when fullscreen -->
      <AppFooter v-if="!isFullscreen" />
    </div>
    
    <!-- Sistema de notificaciones (siempre visible) -->
    <NotificationSystem />
  </div>
</template>