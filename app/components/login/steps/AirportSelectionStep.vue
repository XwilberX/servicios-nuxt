<template>
  <div class="space-y-4">
    <div class="text-center p-4 bg-green-50 border border-green-200 rounded-lg">
      <div class="flex items-center justify-center mb-2">
        <svg class="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
        </svg>
      </div>
      <p class="text-sm text-green-700">
        <strong>¡Bienvenido!</strong> {{ welcomeMessage }}
      </p>
      <p class="text-xs text-green-600 mt-1">
        <strong>Debes seleccionar</strong> el aeropuerto con el que trabajarás para continuar
      </p>
    </div>

    <div>
      <label for="airportSelect" class="block mb-2 text-sm font-medium text-gray-900">
        Seleccionar Aeropuerto <span class="text-red-500">*</span>
      </label>
      <div class="relative">
        <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
          <svg class="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM4 8a1 1 0 000 2h8a1 1 0 100-2H4z"/>
          </svg>
        </div>
        <select 
          id="airportSelect" 
          v-model="selectedAirportId"
          class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 pr-10 p-3 transition-colors duration-200"
          :disabled="isLoading"
        >
          <option value="">-- Selecciona un aeropuerto (obligatorio) --</option>
          <option 
            v-for="airport in availableAirports" 
            :key="airport.id" 
            :value="airport.id"
          >
            {{ airport.descripcion }}
          </option>
        </select>
      </div>
      <p class="text-xs text-gray-600 mt-1">
        <strong>Obligatorio:</strong> Debes seleccionar un aeropuerto para acceder al sistema
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Portal } from '~/types'

interface Props {
  welcomeMessage: string
  availableAirports: Portal[]
  modelValue: string
  isLoading?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false
})

const emit = defineEmits<Emits>()

// Computed para v-model
const selectedAirportId = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// Métodos públicos
const focusFirst = () => {
  const selectElement = document.getElementById('airportSelect') as HTMLElement
  if (selectElement) {
    selectElement.focus()
  }
}

const validateStep = (): boolean => {
  return selectedAirportId.value !== ''
}

// Exponer métodos públicos
defineExpose({
  focusFirst,
  validateStep
})
</script>

