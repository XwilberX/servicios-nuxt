<template>
  <div class="flex items-center space-x-1">
    <span class="text-sm font-medium text-gray-700 mr-2">Estatus:</span>
    <div class="flex bg-gray-100 rounded-lg p-1">
      <button
        @click="selectFilter(null)"
        :class="[
          'px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 cursor-pointer',
          modelValue === null
            ? 'bg-white text-gray-900 shadow-sm border border-gray-200'
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
        ]"
        title="Mostrar todos"
      >
        Todos
      </button>
      <button
        @click="selectFilter(true)"
        :class="[
          'px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 cursor-pointer',
          modelValue === true
            ? 'bg-green-100 text-green-800 border border-green-200'
            : 'text-gray-600 hover:text-green-700 hover:bg-green-50'
        ]"
        title="Mostrar solo activos"
      >
        <svg class="w-3 h-3 inline mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
        </svg>
        Activos
      </button>
      <button
        @click="selectFilter(false)"
        :class="[
          'px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 cursor-pointer',
          modelValue === false
            ? 'bg-red-100 text-red-800 border border-red-200'
            : 'text-gray-600 hover:text-red-700 hover:bg-red-50'
        ]"
        title="Mostrar solo inactivos"
      >
        <svg class="w-3 h-3 inline mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
        </svg>
        Inactivos
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  modelValue?: boolean | null
}

withDefaults(defineProps<Props>(), {
  modelValue: null
})

defineEmits<{
  'update:modelValue': [value: boolean | null]
}>()

function selectFilter(value: boolean | null) {
  emit('update:modelValue', value)
}
</script>