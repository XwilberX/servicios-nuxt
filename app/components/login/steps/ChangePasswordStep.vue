<template>
  <div class="space-y-6">
    <!-- Alert de primer login -->
    <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <div class="flex items-start">
        <ExclamationTriangleIcon class="w-5 h-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
        <div>
          <h3 class="text-sm font-medium text-yellow-800 mb-1">
            Primer inicio de sesión
          </h3>
          <p class="text-sm text-yellow-700">
            Por seguridad, debes cambiar tu contraseña antes de continuar. 
            Asegúrate de elegir una contraseña segura que solo tú conozcas.
          </p>
        </div>
      </div>
    </div>

    <!-- Nueva contraseña -->
    <div>
      <label for="newPassword" class="block mb-2 text-sm font-medium text-gray-900">
        Nueva contraseña
      </label>
      <div class="relative">
        <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
          <LockClosedIcon class="w-4 h-4 text-gray-500" />
        </div>
        <input 
          ref="newPasswordInput"
          :type="showNewPassword ? 'text' : 'password'" 
          id="newPassword"
          name="newPassword"
          v-model="passwords.newPassword"
          :class="[
            'bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 pr-10 p-3 transition-colors duration-200',
            hasNewPasswordError 
              ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
              : 'border-gray-300'
          ]"
          placeholder="••••••••••••" 
          required 
          :disabled="isLoading"
          @input="validatePasswords"
          @blur="validatePasswords"
          autocomplete="new-password"
          aria-describedby="newPassword-error newPassword-help"
        />
        
        <!-- Toggle password visibility -->
        <button 
          type="button" 
          @click="showNewPassword = !showNewPassword"
          class="absolute inset-y-0 right-0 flex items-center pr-3.5 hover:bg-gray-100 rounded-r-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          :disabled="isLoading"
          :aria-label="showNewPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        >
          <EyeIcon v-if="!showNewPassword" class="w-4 h-4 text-gray-500 hover:text-gray-700" />
          <EyeSlashIcon v-else class="w-4 h-4 text-gray-500 hover:text-gray-700" />
        </button>
      </div>
      
      <!-- Error message -->
      <div v-if="hasNewPasswordError" class="mt-1">
        <p class="text-sm text-red-600" id="newPassword-error" role="alert">
          {{ newPasswordError }}
        </p>
      </div>
      
      <!-- Password requirements -->
      <div class="mt-2" id="newPassword-help">
        <p class="text-xs text-gray-600 mb-2">La contraseña debe cumplir:</p>
        <ul class="space-y-1">
          <li class="flex items-center text-xs">
            <CheckIcon v-if="requirements.length" class="w-3 h-3 text-green-500 mr-2" />
            <XMarkIcon v-else class="w-3 h-3 text-red-500 mr-2" />
            <span :class="requirements.length ? 'text-green-700' : 'text-red-600'">
              Al menos 8 caracteres
            </span>
          </li>
          <li class="flex items-center text-xs">
            <CheckIcon v-if="requirements.uppercase" class="w-3 h-3 text-green-500 mr-2" />
            <XMarkIcon v-else class="w-3 h-3 text-red-500 mr-2" />
            <span :class="requirements.uppercase ? 'text-green-700' : 'text-red-600'">
              Una letra mayúscula
            </span>
          </li>
          <li class="flex items-center text-xs">
            <CheckIcon v-if="requirements.lowercase" class="w-3 h-3 text-green-500 mr-2" />
            <XMarkIcon v-else class="w-3 h-3 text-red-500 mr-2" />
            <span :class="requirements.lowercase ? 'text-green-700' : 'text-red-600'">
              Una letra minúscula
            </span>
          </li>
          <li class="flex items-center text-xs">
            <CheckIcon v-if="requirements.number" class="w-3 h-3 text-green-500 mr-2" />
            <XMarkIcon v-else class="w-3 h-3 text-red-500 mr-2" />
            <span :class="requirements.number ? 'text-green-700' : 'text-red-600'">
              Un número
            </span>
          </li>
          <li class="flex items-center text-xs">
            <CheckIcon v-if="requirements.special" class="w-3 h-3 text-green-500 mr-2" />
            <XMarkIcon v-else class="w-3 h-3 text-red-500 mr-2" />
            <span :class="requirements.special ? 'text-green-700' : 'text-red-600'">
              Un carácter especial (!@#$%^&*)
            </span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Confirmar contraseña -->
    <div>
      <label for="confirmPassword" class="block mb-2 text-sm font-medium text-gray-900">
        Confirmar nueva contraseña
      </label>
      <div class="relative">
        <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
          <LockClosedIcon class="w-4 h-4 text-gray-500" />
        </div>
        <input 
          :type="showConfirmPassword ? 'text' : 'password'" 
          id="confirmPassword"
          name="confirmPassword"
          v-model="passwords.confirmPassword"
          :class="[
            'bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 pr-10 p-3 transition-colors duration-200',
            hasConfirmPasswordError 
              ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
              : 'border-gray-300'
          ]"
          placeholder="••••••••••••" 
          required 
          :disabled="isLoading"
          @input="validatePasswords"
          @blur="validatePasswords"
          autocomplete="new-password"
          aria-describedby="confirmPassword-error"
        />
        
        <!-- Toggle password visibility -->
        <button 
          type="button" 
          @click="showConfirmPassword = !showConfirmPassword"
          class="absolute inset-y-0 right-0 flex items-center pr-3.5 hover:bg-gray-100 rounded-r-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          :disabled="isLoading"
          :aria-label="showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        >
          <EyeIcon v-if="!showConfirmPassword" class="w-4 h-4 text-gray-500 hover:text-gray-700" />
          <EyeSlashIcon v-else class="w-4 h-4 text-gray-500 hover:text-gray-700" />
        </button>
      </div>
      
      <!-- Error message -->
      <div v-if="hasConfirmPasswordError" class="mt-1">
        <p class="text-sm text-red-600" id="confirmPassword-error" role="alert">
          {{ confirmPasswordError }}
        </p>
      </div>

      <!-- Match indicator -->
      <div v-if="passwords.confirmPassword && passwords.newPassword" class="mt-2 flex items-center">
        <CheckIcon v-if="passwordsMatch" class="w-4 h-4 text-green-500 mr-2" />
        <XMarkIcon v-else class="w-4 h-4 text-red-500 mr-2" />
        <span :class="passwordsMatch ? 'text-green-700' : 'text-red-600'" class="text-xs">
          {{ passwordsMatch ? 'Las contraseñas coinciden' : 'Las contraseñas no coinciden' }}
        </span>
      </div>
    </div>

    <!-- Strength indicator -->
    <div v-if="passwords.newPassword" class="space-y-2">
      <div class="flex justify-between">
        <span class="text-xs text-gray-600">Seguridad de la contraseña:</span>
        <span :class="strengthColor" class="text-xs font-medium">{{ strengthText }}</span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-2">
        <div 
          :class="strengthColor.replace('text-', 'bg-')" 
          :style="{ width: strengthPercent + '%' }"
          class="h-2 rounded-full transition-all duration-300"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, nextTick } from 'vue'
import { 
  ExclamationTriangleIcon, 
  LockClosedIcon, 
  EyeIcon, 
  EyeSlashIcon,
  CheckIcon,
  XMarkIcon 
} from '@heroicons/vue/24/outline'

interface Props {
  isLoading?: boolean
}

interface Emits {
  (e: 'update:newPassword', value: string): void
  (e: 'update:confirmPassword', value: string): void
  (e: 'update:isValid', value: boolean): void
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false
})

const emit = defineEmits<Emits>()

// Referencias
const newPasswordInput = ref<HTMLInputElement>()

// Estado local
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const passwords = reactive({
  newPassword: '',
  confirmPassword: ''
})

const errors = reactive({
  newPassword: '',
  confirmPassword: ''
})

// Computed para requirements
const requirements = computed(() => ({
  length: passwords.newPassword.length >= 8,
  uppercase: /[A-Z]/.test(passwords.newPassword),
  lowercase: /[a-z]/.test(passwords.newPassword),
  number: /\d/.test(passwords.newPassword),
  special: /[!@#$%^&*(),.?":{}|<>]/.test(passwords.newPassword)
}))

const allRequirementsMet = computed(() => 
  Object.values(requirements.value).every(Boolean)
)

const passwordsMatch = computed(() => 
  passwords.newPassword && passwords.confirmPassword && 
  passwords.newPassword === passwords.confirmPassword
)

const hasNewPasswordError = computed(() => errors.newPassword !== '')
const hasConfirmPasswordError = computed(() => errors.confirmPassword !== '')

const newPasswordError = computed(() => errors.newPassword)
const confirmPasswordError = computed(() => errors.confirmPassword)

// Password strength
const strengthScore = computed(() => {
  let score = 0
  if (requirements.value.length) score++
  if (requirements.value.uppercase) score++
  if (requirements.value.lowercase) score++
  if (requirements.value.number) score++
  if (requirements.value.special) score++
  return score
})

const strengthText = computed(() => {
  switch (strengthScore.value) {
    case 0:
    case 1: return 'Muy débil'
    case 2: return 'Débil'
    case 3: return 'Regular'
    case 4: return 'Fuerte'
    case 5: return 'Muy fuerte'
    default: return 'Débil'
  }
})

const strengthColor = computed(() => {
  switch (strengthScore.value) {
    case 0:
    case 1: return 'text-red-600'
    case 2: return 'text-orange-600'
    case 3: return 'text-yellow-600'
    case 4: return 'text-blue-600'
    case 5: return 'text-green-600'
    default: return 'text-red-600'
  }
})

const strengthPercent = computed(() => (strengthScore.value / 5) * 100)

// Computed para validación general
const isValid = computed(() => 
  allRequirementsMet.value && 
  passwordsMatch.value && 
  !hasNewPasswordError.value && 
  !hasConfirmPasswordError.value
)

// Validar contraseñas
const validatePasswords = () => {
  // Reset errores
  errors.newPassword = ''
  errors.confirmPassword = ''

  // Validar nueva contraseña
  if (passwords.newPassword) {
    if (passwords.newPassword.length < 8) {
      errors.newPassword = 'La contraseña debe tener al menos 8 caracteres'
    } else if (!allRequirementsMet.value) {
      errors.newPassword = 'La contraseña no cumple todos los requisitos'
    }
  }

  // Validar confirmación
  if (passwords.confirmPassword) {
    if (passwords.newPassword && passwords.confirmPassword !== passwords.newPassword) {
      errors.confirmPassword = 'Las contraseñas no coinciden'
    }
  }

  // Emit eventos
  emit('update:newPassword', passwords.newPassword)
  emit('update:confirmPassword', passwords.confirmPassword)
  emit('update:isValid', isValid.value)
}

// Watch para cambios en las contraseñas
watch(() => passwords.newPassword, validatePasswords)
watch(() => passwords.confirmPassword, validatePasswords)

// Métodos públicos
const focusFirst = async () => {
  await nextTick()
  if (newPasswordInput.value) {
    newPasswordInput.value.focus()
  }
}

const validateStep = (): boolean => {
  validatePasswords()
  return isValid.value
}

// Inicializar
onMounted(() => {
  focusFirst()
})

// Exponer métodos públicos
defineExpose({
  focusFirst,
  validateStep
})
</script>

<style scoped>
/* Animaciones suaves */
.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 300ms;
}

.transition-colors {
  transition-property: color, background-color, border-color;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 200ms;
}

/* Efectos hover */
button:hover:not(:disabled) {
  transform: translateY(-1px);
}

button:active:not(:disabled) {
  transform: translateY(0);
}

/* Focus styles */
input:focus {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

input.border-red-300:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}
</style>