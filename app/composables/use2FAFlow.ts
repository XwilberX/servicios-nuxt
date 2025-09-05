import { ref, computed, nextTick } from 'vue'
import type { Portal } from '~/types'

export type LoginStep = 'userCheck' | '2fa' | 'airport' | 'changePassword'

export interface StepConfig {
  id: LoginStep
  title: string
  description: string
  buttonText: string
  loadingText: string
  canGoBack: boolean
  autoFocus?: string // selector para auto-focus
}

export interface TwoFAFlowState {
  currentStep: LoginStep
  isLoading: boolean
  userInfo: any
  verificationCode: string
  emailMasked: string
  timeLeft: number
  canResend: boolean
  selectedAirportId: string
  availableAirports: Portal[]
  welcomeMessage: string
}

const STEP_CONFIGS: Record<LoginStep, StepConfig> = {
  userCheck: {
    id: 'userCheck',
    title: 'Iniciar Sesión',
    description: 'Ingresa tus credenciales para comenzar el proceso de autenticación',
    buttonText: 'Iniciar Autenticación 2FA',
    loadingText: 'Verificando credenciales...',
    canGoBack: false,
    autoFocus: '[name="userIdentifier"]'
  },
  '2fa': {
    id: '2fa',
    title: 'Verificación 2FA',
    description: 'Ingresa el código de verificación enviado a tu email',
    buttonText: 'Verificar Código',
    loadingText: 'Verificando código...',
    canGoBack: true,
    autoFocus: '[name="verificationCode"]'
  },
  airport: {
    id: 'airport',
    title: 'Selección de Aeropuerto',
    description: 'Selecciona el aeropuerto con el que trabajarás',
    buttonText: 'Continuar al Dashboard',
    loadingText: 'Confirmando selección...',
    canGoBack: true,
    autoFocus: '[name="airportSelect"]'
  },
  changePassword: {
    id: 'changePassword',
    title: 'Cambiar Contraseña',
    description: 'Es tu primer inicio de sesión. Por seguridad, debes cambiar tu contraseña',
    buttonText: 'Cambiar Contraseña',
    loadingText: 'Cambiando contraseña...',
    canGoBack: false,
    autoFocus: '[name="newPassword"]'
  }
}

export function use2FAFlow() {
  // Estado reactivo
  const state = ref<TwoFAFlowState>({
    currentStep: 'userCheck',
    isLoading: false,
    userInfo: {},
    verificationCode: '',
    emailMasked: '',
    timeLeft: 600, // 10 minutos
    canResend: false,
    selectedAirportId: '',
    availableAirports: [],
    welcomeMessage: ''
  })

  // Timer para código 2FA
  let codeTimer: NodeJS.Timeout | null = null

  // Computed properties
  const currentStepConfig = computed(() => STEP_CONFIGS[state.value.currentStep])
  
  const stepDescription = computed(() => currentStepConfig.value.description)
  const buttonText = computed(() => {
    const config = currentStepConfig.value
    if (state.value.currentStep === 'airport' && !state.value.selectedAirportId) {
      return 'Selecciona un aeropuerto para continuar'
    }
    return config.buttonText
  })
  const loadingText = computed(() => currentStepConfig.value.loadingText)
  const canGoBack = computed(() => currentStepConfig.value.canGoBack)

  const canSubmit = computed(() => {
    if (state.value.isLoading) return false
    
    switch (state.value.currentStep) {
      case 'userCheck':
        return true // Se validará desde el componente padre
      case '2fa':
        return state.value.verificationCode.length === 6
      case 'airport':
        return state.value.selectedAirportId !== ''
      case 'changePassword':
        return true // Se validará desde el componente padre
      default:
        return false
    }
  })

  // Formatear tiempo restante
  const timeLeftFormatted = computed(() => {
    const minutes = Math.floor(state.value.timeLeft / 60)
    const seconds = state.value.timeLeft % 60
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  })

  // Navegación entre pasos
  const goToStep = async (step: LoginStep) => {
    state.value.currentStep = step
    await nextTick()
    
    // Auto-focus en el nuevo paso
    const config = STEP_CONFIGS[step]
    if (config.autoFocus) {
      const element = document.querySelector(config.autoFocus) as HTMLElement
      if (element) {
        element.focus()
      }
    }
  }

  const goToNextStep = async () => {
    const steps: LoginStep[] = ['userCheck', '2fa', 'airport', 'changePassword']
    const currentIndex = steps.indexOf(state.value.currentStep)
    
    if (currentIndex < steps.length - 1) {
      await goToStep(steps[currentIndex + 1])
    }
  }

  const goBack = async () => {
    const steps: LoginStep[] = ['userCheck', '2fa', 'airport', 'changePassword']
    const currentIndex = steps.indexOf(state.value.currentStep)
    
    if (currentIndex > 0) {
      await goToStep(steps[currentIndex - 1])
    }
  }

  // Manejo del timer de código
  const startCodeTimer = (expiresIn = 600) => {
    state.value.timeLeft = expiresIn
    state.value.canResend = false
    
    if (codeTimer) {
      clearInterval(codeTimer)
    }

    codeTimer = setInterval(() => {
      state.value.timeLeft--
      
      if (state.value.timeLeft <= 0) {
        clearInterval(codeTimer!)
        state.value.canResend = true
        state.value.timeLeft = 0
      }
    }, 1000)
  }

  const stopCodeTimer = () => {
    if (codeTimer) {
      clearInterval(codeTimer)
      codeTimer = null
    }
  }

  // Estados de loading
  const setLoading = (loading: boolean) => {
    state.value.isLoading = loading
  }

  // Actualizar datos del flujo
  const updateUserInfo = (userInfo: any) => {
    state.value.userInfo = userInfo
  }

  const updateEmailMasked = (email: string) => {
    state.value.emailMasked = email
  }

  const updateAirports = (airports: Portal[], welcomeMsg?: string) => {
    state.value.availableAirports = airports
    if (welcomeMsg) {
      state.value.welcomeMessage = welcomeMsg
    }
  }

  const updateVerificationCode = (code: string) => {
    state.value.verificationCode = code
  }

  const updateSelectedAirport = (airportId: string) => {
    state.value.selectedAirportId = airportId
  }

  // Limpiar datos sensibles
  const clearSensitiveData = () => {
    state.value.verificationCode = ''
    state.value.userInfo = {}
    stopCodeTimer()
  }

  // Reset completo
  const resetFlow = () => {
    state.value = {
      currentStep: 'userCheck',
      isLoading: false,
      userInfo: {},
      verificationCode: '',
      emailMasked: '',
      timeLeft: 600,
      canResend: false,
      selectedAirportId: '',
      availableAirports: [],
      welcomeMessage: ''
    }
    stopCodeTimer()
  }

  // Cleanup
  const cleanup = () => {
    stopCodeTimer()
  }

  // Hook de limpieza
  onUnmounted(() => {
    cleanup()
  })

  return {
    // Estado
    state: readonly(state),
    
    // Computed
    currentStepConfig,
    stepDescription,
    buttonText,
    loadingText,
    canGoBack,
    canSubmit,
    timeLeftFormatted,

    // Navegación
    goToStep,
    goToNextStep,
    goBack,

    // Timer
    startCodeTimer,
    stopCodeTimer,

    // Estado
    setLoading,

    // Actualizar datos
    updateUserInfo,
    updateEmailMasked,
    updateAirports,
    updateVerificationCode,
    updateSelectedAirport,

    // Limpieza
    clearSensitiveData,
    resetFlow,
    cleanup
  }
}