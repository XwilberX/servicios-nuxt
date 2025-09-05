<template>
  <div class="space-y-6">
    <!-- Usuario o Email -->
    <div>
      <label for="userIdentifier" class="block mb-2 text-sm font-medium text-gray-900">
        Usuario o correo electrónico
      </label>
      <div class="relative">
        <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
          <UserIcon class="w-4 h-4 text-gray-500" />
        </div>
        <input 
          ref="userInput"
          type="text" 
          id="userIdentifier"
          name="userIdentifier"
          v-model="credentials.userIdentifier"
          class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-3 transition-colors duration-200"
          placeholder="usuario123 o usuario@empresa.com" 
          required 
          :disabled="isLoading"
          autocomplete="username"
        />
      </div>
      
      
      <!-- Help text -->
      <p class="text-xs text-gray-600 mt-2" id="userIdentifier-help">
        Puedes usar tu nombre de usuario o correo electrónico
      </p>
    </div>

    <!-- Contraseña -->
    <div>
      <label for="password" class="block mb-2 text-sm font-medium text-gray-900">
        Contraseña
      </label>
      <div class="relative">
        <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
          <LockIcon class="w-4 h-4 text-gray-500" />
        </div>
        <input 
          :type="showPassword ? 'text' : 'password'" 
          id="password"
          name="password"
          v-model="credentials.password"
          class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 pr-10 p-3 transition-colors duration-200"
          placeholder="••••••••" 
          required 
          :disabled="isLoading"
          autocomplete="current-password"
        />
        
        <!-- Toggle password visibility -->
        <button 
          type="button" 
          @click="togglePassword"
          class="absolute inset-y-0 right-0 flex items-center pr-3.5 focus:outline-none"
          :disabled="isLoading"
          :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        >
          <EyeIcon v-if="!showPassword" class="w-4 h-4 text-gray-500 hover:text-gray-700" />
          <EyeSlashIcon v-else class="w-4 h-4 text-gray-500 hover:text-gray-700" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import type { LoginCredentials } from '~/types'
// Iconos
import { 
  UserIcon, 
  LockClosedIcon as LockIcon, 
  EyeIcon, 
  EyeSlashIcon 
} from '@heroicons/vue/24/outline'

interface Props {
  credentials: LoginCredentials
  isLoading?: boolean
}

interface Emits {
  (e: 'update:credentials', credentials: LoginCredentials): void
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false
})

const emit = defineEmits<Emits>()

// Estado local simple
const showPassword = ref(false)
const userInput = ref<HTMLInputElement>()

// Computed para sincronizar con el padre
const credentials = computed({
  get: () => props.credentials,
  set: (value) => emit('update:credentials', value)
})

const togglePassword = () => {
  showPassword.value = !showPassword.value
}

// Métodos públicos
const focusFirst = async () => {
  await nextTick()
  if (userInput.value) {
    userInput.value.focus()
  }
}

const validateStep = (): boolean => {
  return credentials.value.userIdentifier.trim() !== '' && 
         credentials.value.password.trim() !== ''
}

// Enfocar campo al montar
onMounted(async () => {
  await nextTick()
  focusFirst()
})

// Exponer métodos públicos
defineExpose({
  focusFirst,
  validateStep
})
</script>

<style scoped>
/* Animaciones suaves para transiciones */
.transition-colors {
  transition-property: color, background-color, border-color;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 200ms;
}

/* Estilos de foco mejorados */
input:focus {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

input.border-red-300:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

/* Hover effects */
button:hover:not(:disabled) {
  transform: translateY(-1px);
}

button:active:not(:disabled) {
  transform: translateY(0);
}
</style>