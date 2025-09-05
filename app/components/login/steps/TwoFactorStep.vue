<template>
  <div class="space-y-6">
    <!-- Información de envío de código -->
    <div class="bg-green-50 border border-green-200 rounded-lg p-4">
      <div class="flex items-center">
        <EnvelopeIcon class="w-5 h-5 text-green-500 mr-2" />
        <div>
          <p class="text-sm font-medium text-green-900">Código enviado</p>
          <p class="text-xs text-green-700">Revisa tu correo: {{ emailMasked }}</p>
        </div>
      </div>
    </div>

    <div>
      <label for="verificationCode" class="block mb-2 text-sm font-medium text-gray-900">
        Código de verificación (6 dígitos)
      </label>
      <div class="relative">
        <input 
          type="text" 
          id="verificationCode" 
          v-model="verificationCode"
          class="bg-gray-50 border border-gray-300 text-gray-900 text-lg rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-4 text-center tracking-widest transition-colors duration-200" 
          placeholder="123456" 
          maxlength="6"
          pattern="[0-9]{6}"
          inputmode="numeric"
          autocomplete="one-time-code"
          required 
          :disabled="isLoading"
          ref="codeInput"
        />
      </div>
      <p class="text-xs text-gray-600 mt-2">
        El código expira en {{ Math.floor(timeLeft / 60) }}:{{ String(timeLeft % 60).padStart(2, '0') }}
      </p>
    </div>

    <!-- Botón de reenvío -->
    <div v-if="canResend" class="text-center">
      <button 
        type="button" 
        @click="$emit('resend-code')"
        :disabled="isLoading"
        class="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
      >
        ¿No recibiste el código? Reenviar
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { EnvelopeIcon } from '@heroicons/vue/24/outline'

interface Props {
  modelValue: string
  emailMasked: string
  timeLeft: number
  canResend: boolean
  isLoading?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'resendCode'): void
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false
})

const emit = defineEmits<Emits>()

// Referencias
const codeInput = ref<HTMLInputElement>()

// Computed para v-model
const verificationCode = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// Methods

// Métodos públicos
const focusFirst = async () => {
  await nextTick()
  if (codeInput.value) {
    // Pequeña pausa para asegurar que Firefox esté listo
    setTimeout(() => {
      if (codeInput.value) {
        codeInput.value.focus()
      }
    }, 50)
  }
}

const clearCode = () => {
  // Usar nextTick para asegurar que el DOM se actualice antes de limpiar
  nextTick(() => {
    emit('update:modelValue', '')
    if (codeInput.value) {
      codeInput.value.focus()
    }
  })
}

// Enfocar campo al montar
onMounted(() => {
  focusFirst()
})

// Exponer métodos públicos
defineExpose({
  focusFirst,
  clearCode
})
</script>