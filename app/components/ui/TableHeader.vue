<template>
  <thead class="text-xs text-gray-700 uppercase bg-gray-50">
    <tr>
      <!-- Columna de selección múltiple -->
      <th v-if="showSelection" class="px-3 sm:px-6 py-3 whitespace-nowrap">
        <input
          :checked="isAllSelected"
          :indeterminate="isIndeterminate"
          @change="$emit('select-all-toggle')"
          type="checkbox"
          class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        >
      </th>

      <!-- Columnas de datos -->
      <th
        v-for="column in columns"
        :key="column.key"
        class="px-3 sm:px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-gray-100"
        :class="{
          'text-right': column.align === 'right',
          'text-center': column.align === 'center'
        }"
        @click="handleSort(column)"
      >
        <div class="flex items-center justify-between">
          <span>{{ column.label }}</span>
          <div v-if="column.sortable !== false" class="flex flex-col ml-2">
            <!-- Flecha ascendente -->
            <svg
              class="h-3 w-3 text-gray-400 transition-colors"
              :class="{ 'text-blue-600': sortField === column.key && sortDirection === 'asc' }"
              fill="currentColor"
              viewBox="0 0 12 12"
            >
              <path d="M6 4l-4 4h8l-4-4z"/>
            </svg>
            <!-- Flecha descendente -->
            <svg
              class="h-3 w-3 text-gray-400 -mt-1 transition-colors"
              :class="{ 'text-blue-600': sortField === column.key && sortDirection === 'desc' }"
              fill="currentColor"
              viewBox="0 0 12 12"
            >
              <path d="M6 8l4-4H2l4 4z"/>
            </svg>
          </div>
        </div>
      </th>

      <!-- Columna de acciones -->
      <th v-if="showActions" class="px-6 py-3 text-center">Acciones</th>
    </tr>
  </thead>
</template>

<script setup lang="ts">
import type { TableColumn } from '~/types'

interface Props {
  columns: TableColumn[]
  showSelection?: boolean
  showActions?: boolean
  isAllSelected?: boolean
  isIndeterminate?: boolean
  sortField?: string
  sortDirection?: 'asc' | 'desc'
}

const props = withDefaults(defineProps<Props>(), {
  showSelection: false,
  showActions: true,
  isAllSelected: false,
  isIndeterminate: false,
  sortField: '',
  sortDirection: 'asc'
})

defineEmits<{
  'select-all-toggle': []
  sort: [field: string, direction: 'asc' | 'desc']
}>()

const handleSort = (column: TableColumn) => {
  if (column.sortable === false) return

  let newDirection: 'asc' | 'desc' = 'asc'
  
  // Si ya está ordenado por esta columna, alternar dirección
  if (props.sortField === column.key) {
    newDirection = props.sortDirection === 'asc' ? 'desc' : 'asc'
  }
  
  emit('sort', column.key, newDirection)
}
</script>