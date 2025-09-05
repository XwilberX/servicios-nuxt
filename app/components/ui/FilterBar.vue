<template>
  <div class="flex flex-wrap items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
    <!-- Búsqueda -->
    <div v-if="showSearch" class="relative flex-1 min-w-64">
      <div class="relative">
        <input
          :value="searchValue"
          @input="handleSearch"
          type="text"
          :placeholder="searchPlaceholder"
          :disabled="searchLoading"
          class="w-full pl-4 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
        >
        <div class="absolute inset-y-0 right-0 flex items-center pr-3">
          <MagnifyingGlassIcon v-if="!searchLoading" class="h-5 w-5 text-gray-400" />
          <svg 
            v-else 
            class="w-4 h-4 text-blue-600 animate-spin" 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24"
          >
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      </div>
    </div>
    
    <!-- Filtros dinámicos -->
    <div class="flex flex-wrap items-center gap-3">
      <slot name="filters">
        <!-- Filtro de estatus por defecto -->
        <StatusFilter
          v-if="showStatusFilter"
          :model-value="statusFilterValue"
          @update:model-value="handleStatusChange"
        />
      </slot>
    </div>
    
    <!-- Controles de selección de vuelos -->
    <div v-if="showFlightSelection" class="flex items-center gap-3">
      <!-- Checkbox maestro y contador -->
      <div class="flex items-center gap-2">
        <input
          type="checkbox"
          :checked="isAllSelected"
          :indeterminate="isIndeterminate"
          @change="$emit('select-all-toggle')"
          class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <span class="text-sm text-gray-700">
          <template v-if="selectedCount > 0">
            {{ selectedCount }} de {{ selectableCount }} seleccionado{{ selectedCount !== 1 ? 's' : '' }}
            <template v-if="selectedAirline">
              <br>
              <span class="text-xs text-blue-600 font-medium">{{ selectedAirline }}</span>
            </template>
          </template>
          <template v-else>
            Seleccionar todo
          </template>
        </span>
      </div>

      <!-- Botón limpiar selección -->
      <button
        v-if="selectedCount > 0"
        @click="$emit('clear-selection')"
        class="text-sm text-blue-600 hover:text-blue-800 font-medium"
      >
        Limpiar
      </button>

      <!-- Botón facturación masiva -->
      <button
        v-if="selectedCount > 0"
        @click="$emit('bulk-billing')"
        class="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
      >
        <CheckIcon class="w-4 h-4 mr-1.5" />
        Facturación Masiva
      </button>
    </div>

    <!-- Selector de elementos por página -->
    <div v-if="showItemsPerPageSelector" class="flex items-center space-x-2">
      <label class="text-sm text-gray-700">Mostrar:</label>
      <select
        :value="itemsPerPage"
        @change="handleItemsPerPageChange"
        class="border border-gray-300 rounded-md text-sm py-1.5 px-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
      >
        <option v-for="option in itemsPerPageOptions" :key="option" :value="option">
          {{ option }}
        </option>
      </select>
      <span class="text-sm text-gray-700">por página</span>
    </div>

    <!-- Botón Crear -->
    <button
      v-if="showCreateButton"
      @click="$emit('create')"
      class="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition-colors duration-150 cursor-pointer"
    >
      <PlusIcon class="w-4 h-4 mr-2" />
      Agregar
    </button>
  </div>
</template>

<script setup lang="ts">
import { 
  MagnifyingGlassIcon, 
  PlusIcon, 
  CheckIcon
} from '@heroicons/vue/24/outline'
import StatusFilter from './StatusFilter.vue'

interface Props {
  searchPlaceholder?: string
  searchLoading?: boolean
  searchValue?: string
  statusFilterValue?: boolean | null
  showCreateButton?: boolean
  showStatusFilter?: boolean
  showSearch?: boolean
  showFlightSelection?: boolean
  selectedCount?: number
  selectableCount?: number
  isAllSelected?: boolean
  isIndeterminate?: boolean
  selectedAirline?: string
  
  // Props para selector de items per page
  showItemsPerPageSelector?: boolean
  itemsPerPage?: number
  itemsPerPageOptions?: number[]
}

const props = withDefaults(defineProps<Props>(), {
  searchPlaceholder: 'Buscar...',
  searchLoading: false,
  searchValue: '',
  statusFilterValue: null,
  showCreateButton: true,
  showStatusFilter: true,
  showSearch: true,
  showFlightSelection: false,
  selectedCount: 0,
  selectableCount: 0,
  isAllSelected: false,
  isIndeterminate: false,
  selectedAirline: '',
  showItemsPerPageSelector: false,
  itemsPerPage: 10,
  itemsPerPageOptions: () => [10, 25, 50, 100]
})

defineEmits<{
  search: [value: string]
  'status-filter-change': [value: boolean | null]
  create: []
  'select-all-toggle': []
  'clear-selection': []
  'bulk-billing': []
  'items-per-page-change': [itemsPerPage: number]
}>()

// Debounced search handler
const handleSearch = useDebounceFn((event: Event) => {
  const target = event.target as HTMLInputElement
  emit('search', target.value)
}, 300)

const handleStatusChange = (value: boolean | null) => {
  emit('status-filter-change', value)
}

const handleItemsPerPageChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  const newItemsPerPage = parseInt(target.value)
  emit('items-per-page-change', newItemsPerPage)
}
</script>