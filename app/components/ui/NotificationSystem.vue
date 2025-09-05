<template>
  <div
    v-if="notifications.length > 0"
    class="fixed top-4 right-4 z-[9999999] flex flex-col gap-2 w-full max-w-sm pointer-events-none"
  >
    <transition-group name="notification" appear>
      <div
        v-for="notification in notifications"
        :key="notification.id"
        :class="getNotificationClasses(notification.type).wrapper"
        class="notification-toast pointer-events-auto relative rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border"
        style="z-index: 9999999;"
        role="alert"
        @mouseenter="pauseTimer(notification.id)"
        @mouseleave="resumeTimer(notification.id)"
      >
        <!-- Progress bar minimalista -->
        <div 
          :class="getNotificationClasses(notification.type).progress"
          class="absolute bottom-0 left-0 h-0.5 transition-all duration-100 ease-linear"
          :style="{ width: getProgressWidth(notification.id) + '%' }"
        ></div>
        
        <!-- Contenido compacto -->
        <div class="flex items-center p-3 gap-3">
          <!-- Icono minimalista -->
          <div class="flex-shrink-0">
            <div 
              :class="getNotificationClasses(notification.type).iconBg" 
              class="w-6 h-6 rounded-full flex items-center justify-center"
            >
              <component
                :is="getNotificationIcon(notification.type)"
                :class="getNotificationClasses(notification.type).iconColor"
                class="w-3.5 h-3.5"
              />
            </div>
          </div>
          
          <!-- Contenido de texto -->
          <div class="flex-1 min-w-0">
            <div 
              v-if="notification.title" 
              :class="getNotificationClasses(notification.type).textColor"
              class="font-medium text-sm leading-tight"
            >
              {{ notification.title }}
            </div>
            <div 
              :class="notification.title ? 
                `text-xs mt-0.5 ${getNotificationClasses(notification.type).subtextColor}` : 
                `text-sm ${getNotificationClasses(notification.type).textColor}`"
              class="leading-tight"
            >
              {{ notification.message }}
            </div>
          </div>
          
          <!-- Botón cerrar minimalista -->
          <button
            @click="removeNotification(notification.id)"
            :class="getNotificationClasses(notification.type).subtextColor"
            class="flex-shrink-0 p-1 rounded-lg hover:bg-black/10 transition-colors duration-200 focus:outline-none"
            aria-label="Cerrar"
          >
            <CloseIcon class="w-3 h-3" />
          </button>
        </div>
      </div>
    </transition-group>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useNotificationStore } from '~/composables/useNotificationStore'

const notifications = ref<any[]>([])
const timers = ref(new Map())
const progress = ref(new Map())
let unsubscribe: (() => void) | null = null

const notificationStore = useNotificationStore()

// Iconos minimalistas y simples
const SuccessIcon = defineComponent({
  name: 'SuccessIcon',
  setup() {
    return () => h('svg', {
      class: 'w-3.5 h-3.5',
      'aria-hidden': 'true',
      xmlns: 'http://www.w3.org/2000/svg',
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor',
      'stroke-width': '2.5'
    }, [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        d: 'M5 13l4 4L19 7'
      })
    ])
  }
})

const ErrorIcon = defineComponent({
  name: 'ErrorIcon',
  setup() {
    return () => h('svg', {
      class: 'w-3.5 h-3.5',
      'aria-hidden': 'true',
      xmlns: 'http://www.w3.org/2000/svg',
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor',
      'stroke-width': '2.5'
    }, [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        d: 'M6 18L18 6M6 6l12 12'
      })
    ])
  }
})

const WarningIcon = defineComponent({
  name: 'WarningIcon',
  setup() {
    return () => h('svg', {
      class: 'w-3.5 h-3.5',
      'aria-hidden': 'true',
      xmlns: 'http://www.w3.org/2000/svg',
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor',
      'stroke-width': '2.5'
    }, [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        d: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
      })
    ])
  }
})

const InfoIcon = defineComponent({
  name: 'InfoIcon',
  setup() {
    return () => h('svg', {
      class: 'w-3.5 h-3.5',
      'aria-hidden': 'true',
      xmlns: 'http://www.w3.org/2000/svg',
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor',
      'stroke-width': '2.5'
    }, [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        d: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
      })
    ])
  }
})

const CloseIcon = defineComponent({
  name: 'CloseIcon',
  setup() {
    return () => h('svg', {
      class: 'w-3 h-3',
      'aria-hidden': 'true',
      xmlns: 'http://www.w3.org/2000/svg',
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor',
      'stroke-width': '2.5'
    }, [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        d: 'M6 18L18 6M6 6l12 12'
      })
    ])
  }
})

// Colores tradicionales sólidos y sutiles
function getNotificationClasses(type: string) {
  switch (type) {
    case 'success':
      return {
        wrapper: 'bg-green-50 border-green-200',
        iconBg: 'bg-green-100',
        iconColor: 'text-green-600',
        progress: 'bg-green-500',
        textColor: 'text-green-800',
        subtextColor: 'text-green-600'
      }
    case 'error':
      return {
        wrapper: 'bg-red-50 border-red-200',
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
        progress: 'bg-red-500',
        textColor: 'text-red-800',
        subtextColor: 'text-red-600'
      }
    case 'warning':
      return {
        wrapper: 'bg-yellow-50 border-yellow-200',
        iconBg: 'bg-yellow-100',
        iconColor: 'text-yellow-600',
        progress: 'bg-yellow-500',
        textColor: 'text-yellow-800',
        subtextColor: 'text-yellow-600'
      }
    case 'info':
    default:
      return {
        wrapper: 'bg-blue-50 border-blue-200',
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        progress: 'bg-blue-500',
        textColor: 'text-blue-800',
        subtextColor: 'text-blue-600'
      }
  }
}

// Función para obtener el icono según el tipo de notificación
function getNotificationIcon(type: string) {
  switch (type) {
    case 'success':
      return SuccessIcon
    case 'error':
      return ErrorIcon
    case 'warning':
      return WarningIcon
    case 'info':
    default:
      return InfoIcon
  }
}

// Gestión de progress bar
function getProgressWidth(id: string | number) {
  return progress.value.get(id) || 100
}

function pauseTimer(id: string | number) {
  const timer = timers.value.get(id)
  if (timer) {
    clearInterval(timer.interval)
  }
}

function resumeTimer(id: string | number) {
  startTimer(id)
}

function startTimer(id: string | number) {
  const timer = timers.value.get(id)
  if (!timer) return
  
  const interval = setInterval(() => {
    const currentProgress = progress.value.get(id) || 100
    const newProgress = Math.max(0, currentProgress - (100 / (timer.duration / 100)))
    
    progress.value.set(id, newProgress)
    
    if (newProgress <= 0) {
      clearInterval(interval)
      removeNotification(id)
    }
  }, 100)
  
  timers.value.set(id, { ...timer, interval })
}

function removeNotification(id: string | number) {
  const timer = timers.value.get(id)
  if (timer && timer.interval) {
    clearInterval(timer.interval)
  }
  timers.value.delete(id)
  progress.value.delete(id)
  notificationStore.removeNotification(id)
}

function setupNewNotification(notification: any) {
  // Configurar progress bar
  progress.value.set(notification.id, 100)
  
  // Configurar timer usando la duración del notification o 3000ms por defecto
  const duration = notification.duration || 3000
  timers.value.set(notification.id, { duration })
  
  // Iniciar timer
  startTimer(notification.id)
}

onMounted(() => {
  // Suscribirse al store de notificaciones
  unsubscribe = notificationStore.subscribe((updatedNotifications: any[]) => {
    const currentIds = new Set(notifications.value.map(n => n.id))
    const newIds = new Set(updatedNotifications.map(n => n.id))
    
    // Configurar nuevas notificaciones
    updatedNotifications.forEach(notification => {
      if (!currentIds.has(notification.id)) {
        setupNewNotification(notification)
      }
    })
    
    // Limpiar notificaciones eliminadas
    currentIds.forEach(id => {
      if (!newIds.has(id)) {
        const timer = timers.value.get(id)
        if (timer && timer.interval) {
          clearInterval(timer.interval)
        }
        timers.value.delete(id)
        progress.value.delete(id)
      }
    })
    
    notifications.value = [...updatedNotifications]
  })
  
  // Obtener notificaciones iniciales
  const initialNotifications = [...notificationStore.notifications.value]
  initialNotifications.forEach(setupNewNotification)
  notifications.value = initialNotifications
})

onUnmounted(() => {
  // Limpiar todos los timers
  timers.value.forEach((timer: any) => {
    if (timer.interval) {
      clearInterval(timer.interval)
    }
  })
  timers.value.clear()
  progress.value.clear()
  
  if (unsubscribe) {
    unsubscribe()
  }
})
</script>

<style scoped>
/* Animaciones suaves y minimalistas */
.notification-enter-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.notification-leave-active {
  transition: all 0.25s cubic-bezier(0.32, 0, 0.67, 0);
}

.notification-enter-from {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}

.notification-leave-to {
  opacity: 0;
  transform: translateY(-5px) scale(0.98);
}

.notification-move {
  transition: transform 0.25s ease;
}

/* Toast sólido y sutil */
.notification-toast:hover {
  transform: translateY(-1px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

/* Responsive */
@media (max-width: 640px) {
  .notification-toast {
    margin: 0 1rem;
    max-width: calc(100vw - 2rem);
  }
}
</style>