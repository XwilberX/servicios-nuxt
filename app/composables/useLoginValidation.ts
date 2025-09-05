import { ref, computed, watch } from 'vue'
import type { LoginCredentials } from '~/types'

export interface ValidationRules {
  userIdentifier: {
    required: boolean
    minLength?: number
    pattern?: RegExp
  }
  password: {
    required: boolean
    minLength?: number
    hasUpperCase?: boolean
    hasLowerCase?: boolean
    hasNumbers?: boolean
    hasSpecialChars?: boolean
  }
}

export interface ValidationErrors {
  userIdentifier?: string[]
  password?: string[]
}

const DEFAULT_RULES: ValidationRules = {
  userIdentifier: {
    required: true,
    minLength: 3
  },
  password: {
    required: true,
    minLength: 6
  }
}

export function useLoginValidation(customRules?: Partial<ValidationRules>) {
  const rules = ref<ValidationRules>({ ...DEFAULT_RULES, ...customRules })
  const errors = ref<ValidationErrors>({})
  const touched = ref<Record<string, boolean>>({})
  
  // Asegurarse de que el estado inicial esté limpio
  errors.value = {}
  touched.value = {}

  // Validar campo individual
  const validateField = (field: keyof LoginCredentials, value: string): string[] => {
    const fieldErrors: string[] = []
    const fieldRules = rules.value[field]

    if (!fieldRules) return fieldErrors

    // Required validation
    if (fieldRules.required && (!value || value.trim() === '')) {
      fieldErrors.push(`${getFieldLabel(field)} es requerido`)
      return fieldErrors // No validar más si está vacío y es requerido
    }

    // Skip other validations if field is empty but not required
    if (!value || value.trim() === '') return fieldErrors

    // MinLength validation
    if (fieldRules.minLength && value.length < fieldRules.minLength) {
      fieldErrors.push(`${getFieldLabel(field)} debe tener al menos ${fieldRules.minLength} caracteres`)
    }

    // Pattern validation
    if (fieldRules.pattern && !fieldRules.pattern.test(value)) {
      fieldErrors.push(`${getFieldLabel(field)} no tiene el formato correcto`)
    }

    // Password specific validations
    if (field === 'password') {
      const pwdRules = fieldRules as ValidationRules['password']
      
      if (pwdRules.hasUpperCase && !/[A-Z]/.test(value)) {
        fieldErrors.push('La contraseña debe contener al menos una letra mayúscula')
      }
      
      if (pwdRules.hasLowerCase && !/[a-z]/.test(value)) {
        fieldErrors.push('La contraseña debe contener al menos una letra minúscula')
      }
      
      if (pwdRules.hasNumbers && !/\d/.test(value)) {
        fieldErrors.push('La contraseña debe contener al menos un número')
      }
      
      if (pwdRules.hasSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
        fieldErrors.push('La contraseña debe contener al menos un carácter especial')
      }
    }

    return fieldErrors
  }

  // Validar todo el formulario
  const validateForm = (credentials: LoginCredentials): boolean => {
    const newErrors: ValidationErrors = {}
    
    // Marcar como enviado para mostrar errores
    touched.value = { ...touched.value, __submitted: true }
    
    Object.keys(credentials).forEach(key => {
      const field = key as keyof LoginCredentials
      const fieldErrors = validateField(field, credentials[field])
      
      if (fieldErrors.length > 0) {
        newErrors[field] = fieldErrors
        // Marcar el campo como tocado para mostrar el error
        touched.value = { ...touched.value, [field]: true }
      }
    })

    errors.value = newErrors
    return Object.keys(newErrors).length === 0
  }

  // Validar campo en tiempo real (solo si debería validarse)
  const validateFieldRealTime = (field: keyof LoginCredentials, value: string) => {
    // Solo validar si el campo fue tocado explícitamente
    if (!touched.value[field]) return
    
    const fieldErrors = validateField(field, value)
    
    if (fieldErrors.length > 0) {
      errors.value = { ...errors.value, [field]: fieldErrors }
    } else {
      const { [field]: removed, ...rest } = errors.value
      errors.value = rest
    }
  }

  // Marcar campo como tocado
  const touchField = (field: keyof LoginCredentials) => {
    touched.value = { ...touched.value, [field]: true }
  }

  // Limpiar errores
  const clearErrors = () => {
    errors.value = {}
    touched.value = {} // También limpiar el estado touched
  }

  // Limpiar campo específico
  const clearFieldError = (field: keyof LoginCredentials) => {
    const { [field]: removed, ...rest } = errors.value
    errors.value = rest
  }

  // Computed properties
  const hasErrors = computed(() => Object.keys(errors.value).length > 0)
  
  const isFieldValid = (field: keyof LoginCredentials) => 
    computed(() => !errors.value[field] || errors.value[field]!.length === 0)
  
  const isFieldInvalid = (field: keyof LoginCredentials) => 
    computed(() => {
      // Solo mostrar como inválido si fue tocado específicamente Y tiene errores
      const wasTouched = touched.value[field] === true
      const hasErrors = errors.value[field] && errors.value[field]!.length > 0
      
      return wasTouched && hasErrors
    })

  // Helpers
  const getFieldLabel = (field: keyof LoginCredentials): string => {
    const labels: Record<keyof LoginCredentials, string> = {
      userIdentifier: 'Usuario',
      username: 'Usuario',
      password: 'Contraseña'
    }
    return labels[field] || field
  }

  const getFieldErrors = (field: keyof LoginCredentials) => 
    computed(() => errors.value[field] || [])

  const getFirstFieldError = (field: keyof LoginCredentials) => 
    computed(() => errors.value[field]?.[0] || '')

  return {
    // State
    errors: readonly(errors),
    touched: readonly(touched),
    rules: readonly(rules),

    // Methods
    validateField,
    validateForm,
    validateFieldRealTime,
    touchField,
    clearErrors,
    clearFieldError,

    // Computed
    hasErrors,
    isFieldValid,
    isFieldInvalid,
    getFieldErrors,
    getFirstFieldError
  }
}