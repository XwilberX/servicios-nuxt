<template>
  <div class="flex items-center justify-between">
    <div 
      v-for="(step, index) in steps" 
      :key="step.id"
      class="flex items-center"
      :class="{ 'flex-1': index < steps.length - 1 }"
    >
      <!-- Step circle -->
      <div class="flex items-center">
        <div 
          :class="[
            'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200',
            getStepClasses(step.id)
          ]"
        >
          <CheckIcon v-if="isCompleted(step.id)" class="w-4 h-4" />
          <span v-else>{{ index + 1 }}</span>
        </div>
        
        <!-- Step label (mobile hidden) -->
        <span 
          :class="[
            'ml-2 text-xs font-medium hidden sm:block',
            isActive(step.id) ? 'text-blue-600' : 
            isCompleted(step.id) ? 'text-green-600' : 'text-gray-400'
          ]"
        >
          {{ step.label }}
        </span>
      </div>

      <!-- Connector line -->
      <div 
        v-if="index < steps.length - 1"
        :class="[
          'flex-1 h-0.5 mx-4 transition-colors duration-200',
          isCompleted(step.id) ? 'bg-green-500' : 'bg-gray-200'
        ]"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { CheckIcon } from '@heroicons/vue/24/solid'
import type { LoginStep } from '~/composables/use2FAFlow'

interface StepConfig {
  id: LoginStep
  label: string
}

interface Props {
  currentStep: LoginStep
  completedSteps: LoginStep[]
}

const props = defineProps<Props>()

const steps: StepConfig[] = [
  { id: 'userCheck', label: 'Credenciales' },
  { id: '2fa', label: 'Verificación' },
  { id: 'airport', label: 'Aeropuerto' },
  { id: 'changePassword', label: 'Contraseña' }
]

const isActive = (stepId: LoginStep) => stepId === props.currentStep

const isCompleted = (stepId: LoginStep) => props.completedSteps.includes(stepId)

const getStepClasses = (stepId: LoginStep) => {
  if (isCompleted(stepId)) {
    return 'bg-green-500 text-white'
  } else if (isActive(stepId)) {
    return 'bg-blue-500 text-white'
  } else {
    return 'bg-gray-200 text-gray-400'
  }
}
</script>

<style scoped>
/* Animaciones suaves para transiciones de estado */
.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 200ms;
}

.transition-colors {
  transition-property: color, background-color, border-color;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 200ms;
}

/* Animación para check icon */
.w-4.h-4 {
  animation: checkIn 0.2s ease-out;
}

@keyframes checkIn {
  from {
    transform: scale(0);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>