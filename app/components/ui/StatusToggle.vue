<template>
  <div class="flex items-center space-x-2">
    <!-- Switch Toggle -->
    <button
      type="button"
      :class="[
        'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2',
        isLoading ? 'opacity-50 cursor-not-allowed' : ''
      ]"
      :style="{ backgroundColor: status ? '#00a63e' : '#e5e7eb' }"
      @click="toggleStatus"
      :disabled="isLoading"
    >
      <span class="sr-only">Cambiar estado</span>
      <span
        :class="[
          'pointer-events-none relative inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
          status ? 'translate-x-5' : 'translate-x-0'
        ]"
      >
        <!-- Loading spinner inside the toggle -->
        <span
          v-if="isLoading"
          class="absolute inset-0 flex h-full w-full items-center justify-center"
        >
          <svg class="h-3 w-3 animate-spin text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </span>
        <!-- Status icons when not loading -->
        <span
          v-else
          :class="[
            'absolute inset-0 flex h-full w-full items-center justify-center transition-opacity',
            status ? 'opacity-0 duration-100 ease-out' : 'opacity-100 duration-200 ease-in'
          ]"
        >
          <!-- Inactive icon (X) -->
          <svg class="h-3 w-3 text-gray-400" fill="none" viewBox="0 0 12 12">
            <path d="M4 8l2-2m0 0l2-2M6 6L4 4m2 2l2 2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        <span
          v-if="!isLoading"
          :class="[
            'absolute inset-0 flex h-full w-full items-center justify-center transition-opacity',
            status ? 'opacity-100 duration-200 ease-in' : 'opacity-0 duration-100 ease-out'
          ]"
        >
          <!-- Active icon (checkmark) -->
          <svg class="h-3 w-3" fill="none" viewBox="0 0 12 12" :style="{ color: '#00a63e' }">
            <path d="M3.5 6l1.5 1.5L8.5 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      </span>
    </button>
    
    <!-- Status text -->
    <span v-if="showLabel" class="text-sm font-medium" :style="{ color: status ? '#00a63e' : '#6b7280' }">
      {{ status ? activeLabel : inactiveLabel }}
    </span>
  </div>
</template>

<script setup lang="ts">
interface Props {
  id: string | number
  initialStatus?: boolean
  showLabel?: boolean
  activeLabel?: string
  inactiveLabel?: string
  updateFunction?: ((id: string | number, status: boolean) => Promise<void>) | null
}

const props = withDefaults(defineProps<Props>(), {
  initialStatus: false,
  showLabel: false,
  activeLabel: 'Activo',
  inactiveLabel: 'Inactivo',
  updateFunction: null
})

defineEmits<{
  'status-change': [data: { id: string | number; status: boolean }]
}>()

// State
const status = ref(props.initialStatus)
const isLoading = ref(false)

// Watch for prop changes
watch(() => props.initialStatus, (newStatus) => {
  status.value = newStatus
})

// Methods
async function toggleStatus() {
  if (isLoading.value) return
  
  const newStatus = !status.value
  
  try {
    isLoading.value = true
    
    // If custom update function is provided, use it
    if (props.updateFunction) {
      await props.updateFunction(props.id, newStatus)
    }
    
    // Update local status
    status.value = newStatus
    
    // Emit the change
    emit('status-change', {
      id: props.id,
      status: newStatus
    })
    
  } catch (error) {
    console.error('Error updating status:', error)
    // TODO: Add notification system here
    // You can import notification store/composable here if needed
  } finally {
    isLoading.value = false
  }
}
</script>