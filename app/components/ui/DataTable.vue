<template>
  <div>
    <!-- Loading state inicial con skeleton -->
    <div v-if="loading && !hasBeenLoaded">
      <div v-if="title || subtitle" class="mb-6">
        <div class="h-8 w-48 bg-gray-200 rounded animate-pulse mb-2"></div>
        <div class="h-4 w-96 bg-gray-200 rounded animate-pulse"></div>
      </div>
      <TableSkeleton :columns="columns.length + (showActions ? 1 : 0)" />
    </div>

    <!-- Error state -->
    <div v-else-if="error && !data.length && !hasBeenLoaded" class="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg">
      <p class="font-bold">Error</p>
      <p>{{ error }}</p>
    </div>

    <!-- Contenido principal -->
    <div v-else>
      <!-- Título y subtítulo -->
      <div v-if="title || subtitle" class="mb-6">
        <h1 v-if="title" class="text-2xl font-bold text-gray-900">{{ title }}</h1>
        <p v-if="subtitle" class="mt-1 text-sm text-gray-600">{{ subtitle }}</p>
      </div>

      <!-- Card principal que contiene todo el contenido -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <!-- Barra de filtros -->
        <div v-if="showFilterBar" class="p-4 border-b border-gray-200">
          <FilterBar
            :search-placeholder="`Buscar ${entityName}...`"
            :search-value="searchTerm"
            :search-loading="searchLoading"
            :status-filter-value="statusFilterValue"
            :show-create-button="showCreateButton"
            :show-status-filter="showStatusFilter"
            :show-search="showSearch"
            :show-flight-selection="showFlightSelection"
            :selected-count="selectedCount"
            :selectable-count="selectableCount"
            :is-all-selected="isAllSelected"
            :is-indeterminate="isIndeterminate"
            @search="$emit('search', $event)"
            @status-filter-change="$emit('status-filter-change', $event)"
            @create="$emit('create')"
            @select-all-toggle="$emit('select-all-toggle')"
            @clear-selection="$emit('clear-selection')"
            @bulk-billing="$emit('bulk-billing')"
          >
            <!-- Slot para filtros adicionales -->
            <template #filters>
              <slot name="filters" />
            </template>
          </FilterBar>
        </div>

        <!-- Controles entre FilterBar y tabla: Exportación y selector de items por página -->
        <div v-if="showExportButtons || (showPagination && totalItems > 0)" class="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
          <!-- Botones de exportación -->
          <div v-if="showExportButtons">
            <ExportButtons
              :exporting-excel="exportingExcel"
              :exporting-pdf="exportingPdf"
              @export-excel="$emit('export-excel')"
              @export-pdf="$emit('export-pdf')"
            />
          </div>
          <div v-else></div>
          
          <!-- Selector de items por página -->
          <div v-if="showPagination && totalItems > 0" class="flex items-center space-x-2">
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
        </div>

        <!-- Tabla -->
        <div class="p-4">
          <div class="relative shadow-md sm:rounded-lg overflow-x-auto min-w-0 table-container">
            <table class="w-full text-sm text-left text-gray-500 responsive-table">
            <!-- Header -->
            <TableHeader
              :columns="columns"
              :show-selection="showSelection"
              :show-actions="showActions"
              :is-all-selected="isAllSelected"
              :is-indeterminate="isIndeterminate"
              :sort-field="sortField"
              :sort-direction="sortDirection"
              @select-all-toggle="$emit('select-all-toggle')"
              @sort="handleSort"
            />

            <!-- Body -->
            <TableBody
              :data="data"
              :columns="columns"
              :loading="loading && hasBeenLoaded"
              :show-selection="showSelection"
              :show-actions="showActions"
              :selected-items="selectedItems"
              :primary-field="primaryField"
              :entity-name="entityName"
              :update-item-status="updateItemStatus"
              @edit="$emit('edit', $event)"
              @delete="$emit('delete', $event)"
              @item-selected="handleItemSelection"
              @status-change="$emit('status-change', $event)"
            >
              <!-- Slot para acciones personalizadas -->
              <template #actions="{ item }">
                <slot name="actions" :item="item" />
              </template>
            </TableBody>
            </table>
          </div>

          <!-- Paginación -->
          <div v-if="showPagination" class="mt-4">
            <PaginationControls
              :current-page="currentPage"
              :total-pages="totalPages"
              :total-items="totalItems"
              :items-per-page="itemsPerPage"
              :items-per-page-options="itemsPerPageOptions"
              @page-change="$emit('page-change', $event)"
              @items-per-page-change="$emit('items-per-page-change', $event)"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TableColumn } from '~/types'
import FilterBar from './FilterBar.vue'
import ExportButtons from './ExportButtons.vue'
import TableHeader from './TableHeader.vue'
import TableBody from './TableBody.vue'
import PaginationControls from './PaginationControls.vue'
import TableSkeleton from './TableSkeleton.vue'

interface Props {
  // Datos principales
  data: any[]
  columns: TableColumn[]
  loading?: boolean
  hasBeenLoaded?: boolean
  error?: string

  // Configuración de tabla
  title?: string
  subtitle?: string
  entityName?: string
  primaryField?: string
  
  // Controles de funcionalidades
  showFilterBar?: boolean
  showSearch?: boolean
  showStatusFilter?: boolean
  showCreateButton?: boolean
  showExportButtons?: boolean
  showActions?: boolean
  showSelection?: boolean
  showFlightSelection?: boolean
  showPagination?: boolean

  // Estados de búsqueda y filtros
  searchTerm?: string
  searchLoading?: boolean
  statusFilterValue?: boolean | null

  // Función para actualizar estatus
  updateItemStatus?: ((id: string | number, status: boolean) => Promise<void>) | null

  // Paginación
  currentPage?: number
  totalPages?: number
  totalItems?: number
  itemsPerPage?: number
  itemsPerPageOptions?: number[]

  // Ordenamiento
  sortField?: string
  sortDirection?: 'asc' | 'desc'

  // Selección múltiple
  selectedItems?: any[]
  selectedCount?: number
  selectableCount?: number
  isAllSelected?: boolean
  isIndeterminate?: boolean

  // Estados de exportación
  exportingExcel?: boolean
  exportingPdf?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  hasBeenLoaded: false,
  error: '',
  entityName: 'elementos',
  primaryField: 'nombre',
  showFilterBar: true,
  showSearch: true,
  showStatusFilter: true,
  showCreateButton: true,
  showExportButtons: false,
  showActions: true,
  showSelection: false,
  showFlightSelection: false,
  showPagination: true,
  searchTerm: '',
  searchLoading: false,
  statusFilterValue: null,
  updateItemStatus: null,
  currentPage: 1,
  totalPages: 0,
  totalItems: 0,
  itemsPerPage: 10,
  itemsPerPageOptions: () => [10, 25, 50, 100],
  sortField: '',
  sortDirection: 'asc',
  selectedItems: () => [],
  selectedCount: 0,
  selectableCount: 0,
  isAllSelected: false,
  isIndeterminate: false,
  exportingExcel: false,
  exportingPdf: false
})

const emit = defineEmits<{
  // CRUD operations
  create: []
  edit: [item: any]
  delete: [item: any]
  
  // Search and filters
  search: [term: string]
  'status-filter-change': [value: boolean | null]
  
  // Sorting
  sort: [field: string, direction: 'asc' | 'desc']
  
  // Pagination
  'page-change': [page: number]
  'items-per-page-change': [itemsPerPage: number]
  
  // Selection
  'select-all-toggle': []
  'clear-selection': []
  'item-selected': [item: any, selected: boolean]
  
  // Status change
  'status-change': [data: { id: string | number; status: boolean }]
  
  // Bulk operations
  'bulk-billing': []
  
  // Export
  'export-excel': []
  'export-pdf': []
}>()

// Event handlers
const handleSort = (field: string, direction: 'asc' | 'desc') => {
  emit('sort', field, direction)
}

const handleItemSelection = (item: any, selected: boolean) => {
  emit('item-selected', item, selected)
}

const handleItemsPerPageChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  const newItemsPerPage = parseInt(target.value)
  emit('items-per-page-change', newItemsPerPage)
}
</script>