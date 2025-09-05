<template>
  <div class="w-full max-w-md">
    <!-- Card unificado con logo, título y formulario -->
    <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
      <!-- Logo y título -->
      <div class="text-center mb-8">
        <div class="flex justify-center mb-6">
          <div class="w-48 h-32 bg-gray-50 rounded-xl flex items-center justify-center p-3">
            <img 
              :src="loginLogoUrl" 
              :alt="appName"
              class="max-w-full max-h-full object-contain"
              @error="handleLogoError"
              loading="eager"
            />
          </div>
        </div>
        
        <h2 class="text-3xl font-bold text-gray-900 mb-2">
          {{ appName }}
        </h2>
        <p class="text-sm text-gray-600">
          {{ flowManager.stepDescription }}
        </p>
      </div>

      <!-- Formulario de login multi-paso -->
      <form @submit.prevent="handleSubmit" class="space-y-6" novalidate>
        
        <!-- PASO 1: Verificación de usuario -->
        <UserCheckStep 
          v-if="flowManager.state.value.currentStep === 'userCheck'"
          ref="userCheckStepRef"
          v-model:credentials="credentials"
          :is-loading="flowManager.state.value.isLoading"
        />

        <!-- PASO 2: Código 2FA -->
        <TwoFactorStep 
          v-if="flowManager.state.value.currentStep === '2fa'"
          ref="twoFactorStepRef"
          :model-value="flowManager.state.value.verificationCode"
          @update:model-value="flowManager.updateVerificationCode"
          :email-masked="flowManager.state.value.emailMasked"
          :time-left="flowManager.state.value.timeLeft"
          :can-resend="flowManager.state.value.canResend"
          :is-loading="flowManager.state.value.isLoading"
          @resend-code="authManager.handleResendCode"
        />

        <!-- PASO 3: Selección de aeropuerto -->
        <AirportSelectionStep 
          v-if="flowManager.state.value.currentStep === 'airport'"
          ref="airportStepRef"
          :model-value="flowManager.state.value.selectedAirportId"
          @update:model-value="flowManager.updateSelectedAirport"
          :welcome-message="flowManager.state.value.welcomeMessage"
          :available-airports="flowManager.state.value.availableAirports"
          :is-loading="flowManager.state.value.isLoading"
        />

        <!-- PASO 4: Cambio de contraseña -->
        <ChangePasswordStep 
          v-if="flowManager.state.value.currentStep === 'changePassword'"
          ref="changePasswordStepRef"
          :is-loading="flowManager.state.value.isLoading"
          @update:new-password="passwordChangeData.newPassword = $event"
          @update:confirm-password="passwordChangeData.confirmPassword = $event"
          @update:is-valid="passwordChangeData.isValid = $event"
        />

        <!-- Submit button -->
        <button 
          type="submit" 
          :disabled="!canSubmit"
          :class="[
            'w-full text-white font-medium rounded-lg text-sm px-5 py-3 text-center transition-all duration-200 shadow-lg hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-offset-2',
            canSubmit 
              ? 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:opacity-90 focus:ring-blue-300' 
              : 'bg-gray-400 cursor-not-allowed opacity-50'
          ]"
        >
          <div v-if="flowManager.state.value.isLoading" class="inline-flex items-center">
            <LoadingSpinner class="mr-3" />
            {{ flowManager.loadingText }}
          </div>
          <span v-else>{{ flowManager.buttonText }}</span>
        </button>

        <!-- Botón volver (solo después del primer paso) -->
        <button 
          v-if="flowManager.state.value.currentStep !== 'userCheck'"
          type="button" 
          @click="flowManager.goBack"
          :disabled="flowManager.state.value.isLoading"
          class="w-full text-gray-600 bg-gray-100 hover:bg-gray-200 font-medium rounded-lg text-sm px-5 py-2 text-center transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Volver
        </button>
      </form>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useBranding } from '~/composables/useBranding'
import { useAuth } from '~/composables/useAuth'
import type { LoginCredentials } from '~/types'

// Componentes
import UserCheckStep from './steps/UserCheckStep.vue'
import TwoFactorStep from './steps/TwoFactorStep.vue'
import AirportSelectionStep from './steps/AirportSelectionStep.vue'
import ChangePasswordStep from './steps/ChangePasswordStep.vue'
import LoadingSpinner from '~/components/ui/LoadingSpinner.vue'

// Referencias a componentes de pasos
const userCheckStepRef = ref<InstanceType<typeof UserCheckStep>>()
const twoFactorStepRef = ref<InstanceType<typeof TwoFactorStep>>()
const airportStepRef = ref<InstanceType<typeof AirportSelectionStep>>()
const changePasswordStepRef = ref<InstanceType<typeof ChangePasswordStep>>()

// Composables
const { loginLogoUrl, appName } = useBranding()
const authManager = useAuth()
const { flowManager, credentials, passwordChangeData } = authManager

// Computed properties
const canSubmit = computed(() => {
  if (flowManager.state.value.isLoading) return false
  
  // Validación específica por paso
  switch (flowManager.state.value.currentStep) {
    case 'userCheck':
      return credentials.value.userIdentifier.trim() !== '' && 
             credentials.value.password.trim() !== ''
    case '2fa':
      return flowManager.canSubmit.value
    case 'airport':
      return flowManager.canSubmit.value
    case 'changePassword':
      return passwordChangeData.value.isValid
    default:
      return false
  }
})


// Manejar envío del formulario
const handleSubmit = async () => {
  let success = false

  try {
    switch (flowManager.state.value.currentStep) {
      case 'userCheck':
        // Validar paso antes de proceder
        if (userCheckStepRef.value?.validateStep()) {
          success = await authManager.handleUserCheckStep()
          if (success) {
            await focusCurrentStep()
          }
        }
        break

      case '2fa':
        success = await authManager.handle2FAStep()
        if (!success && twoFactorStepRef.value) {
          // Limpiar código y re-enfocar en caso de error
          setTimeout(() => {
            twoFactorStepRef.value?.clearCode()
          }, 100)
        } else if (success) {
          await focusCurrentStep()
        }
        break

      case 'airport':
        if (airportStepRef.value?.validateStep()) {
          success = await authManager.handleAirportStep()
          if (success && flowManager.state.value.currentStep === 'changePassword') {
            await focusCurrentStep()
          }
        }
        break

      case 'changePassword':
        if (changePasswordStepRef.value?.validateStep()) {
          success = await authManager.handleChangePasswordStep({
            newPassword: passwordChangeData.value.newPassword,
            confirmPassword: passwordChangeData.value.confirmPassword
          })
        }
        break
    }
  } catch (error) {
    console.error('Error en handleSubmit:', error)
  }
}

// Enfocar el paso actual después de navegación
const focusCurrentStep = async () => {
  await nextTick()
  
  switch (flowManager.state.value.currentStep) {
    case 'userCheck':
      userCheckStepRef.value?.focusFirst()
      break
    case '2fa':
      twoFactorStepRef.value?.focusFirst()
      break
    case 'airport':
      airportStepRef.value?.focusFirst()
      break
    case 'changePassword':
      changePasswordStepRef.value?.focusFirst()
      break
  }
}

// Manejar error de logo
const handleLogoError = (event: Event) => {
  console.warn('Error cargando logo:', event)
  // Podríamos mostrar un logo por defecto o un placeholder
  const img = event.target as HTMLImageElement
  img.style.display = 'none'
}

// Verificar sesión existente al montar
onMounted(async () => {
  try {
    const hasActiveSession = await authManager.checkExistingSession()
    if (hasActiveSession) {
      // Ya autenticado, redirigir
      await navigateTo('/')
      return
    }
  } catch (error) {
    console.log('No hay sesión activa, mostrar login')
  }
  
  // Enfocar primer campo
  await focusCurrentStep()
})

// Limpieza al desmontar
onUnmounted(() => {
  authManager.cleanup()
})
</script>

<style scoped>
/* Animaciones del card principal */
.rounded-2xl {
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Transiciones suaves para botones */
button {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

button:hover:not(:disabled) {
  transform: translateY(-1px);
}

button:active:not(:disabled) {
  transform: translateY(0);
}

/* Efecto de gradiente dinámico en botón principal */
.bg-gradient-to-r:hover:not(:disabled) {
  background-size: 120% 120%;
}

/* Logo container con mejor aspecto */
.w-48.h-32 {
  box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.06);
}

/* Focus visible mejorado */
button:focus-visible {
  outline: 2px solid transparent;
  outline-offset: 2px;
}
</style>