<template>
  <tbody>
    <!-- Estado de carga -->
    <tr v-if="loading">
      <td :colspan="totalColumns" class="px-6 py-4 text-center">
        <div class="flex justify-center items-center space-x-2">
          <div class="animate-spin h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full"></div>
          <span class="text-sm text-gray-500">Cargando...</span>
        </div>
      </td>
    </tr>

    <!-- Sin datos -->
    <tr v-else-if="!data.length">
      <td :colspan="totalColumns" class="px-6 py-12 text-center">
        <div class="flex flex-col items-center">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h2m0 0h2m-2 0v4a2 2 0 002 2h2a2 2 0 002-2v-4m0 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v6z"/>
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">Sin {{ entityName }}</h3>
          <p class="mt-1 text-sm text-gray-500">No hay registros que mostrar</p>
        </div>
      </td>
    </tr>

    <!-- Datos -->
    <tr
      v-else
      v-for="(item, index) in data"
      :key="item.id || index"
      :class="[
        'bg-white transition-colors duration-200 cursor-pointer',
        selectedItems.includes(item.id)
          ? 'bg-blue-100 border-l-4 border-blue-500 shadow-md'
          : 'hover:bg-gray-50'
      ]"
    >
      <!-- Columna de selección múltiple -->
      <td v-if="showSelection" class="px-6 py-4 whitespace-nowrap">
        <input
          :checked="selectedItems.includes(item.id)"
          @change="handleItemSelection(item)"
          type="checkbox"
          class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        >
      </td>

      <!-- Columnas de datos -->
      <td
        v-for="column in columns"
        :key="column.key"
        class="px-3 sm:px-6 py-4 whitespace-nowrap"
        :class="{
          'text-right': column.align === 'right',
          'text-center': column.align === 'center',
          'text-gray-900 font-medium': column.key === primaryField,
          'text-gray-500': column.key !== primaryField
        }"
      >
        <!-- Renderizado por tipo de columna -->
        <template v-if="column.type === 'status' || column.key === 'estatus'">
          <div class="flex justify-center items-center">
            <StatusToggle 
              :id="item.id"
              :initial-status="getNestedValue(item, column.key) === 'activo'"
              :update-function="updateItemStatus"
              @status-change="handleStatusChange"
            />
          </div>
        </template>

        <template v-else-if="column.type === 'date'">
          <span :title="getNestedValue(item, column.key)">
            {{ formatDate(getNestedValue(item, column.key)) }}
          </span>
        </template>

        <template v-else-if="column.type === 'currency'">
          <span class="font-mono">
            {{ formatCurrency(getNestedValue(item, column.key)) }}
          </span>
        </template>

        <template v-else-if="column.type === 'boolean'">
          <span
            class="inline-flex px-2 py-1 text-xs font-medium rounded-full"
            :class="{
              'bg-green-100 text-green-800': getNestedValue(item, column.key),
              'bg-gray-100 text-gray-800': !getNestedValue(item, column.key)
            }"
          >
            {{ getNestedValue(item, column.key) ? 'Sí' : 'No' }}
          </span>
        </template>

        <template v-else>
          <!-- Campo primario con ícono circular -->
          <span v-if="column.key === primaryField" class="flex items-center">
            <div class="flex-shrink-0 h-8 w-8">
              <div class="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                <svg class="h-4 w-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 0a9 9 0 1118 0 9 9 0 01-18 0z"/>
                </svg>
              </div>
            </div>
            <div class="ml-3">
              <div class="text-sm font-medium text-gray-900">
                {{ getNestedValue(item, column.key) || 'Sin información' }}
              </div>
            </div>
          </span>
          <!-- Otros campos -->
          <span v-else :title="String(getNestedValue(item, column.key) || '')">
            {{ getNestedValue(item, column.key) || '---' }}
          </span>
        </template>
      </td>

      <!-- Columna de acciones -->
      <td v-if="showActions" class="px-3 sm:px-6 py-4 text-center whitespace-nowrap" @click.stop>
        <div class="flex justify-center items-center space-x-2">
          <!-- Slot para acciones personalizadas -->
          <slot name="actions" :item="item">
            <!-- Acciones por defecto -->
            <button
              @click="$emit('edit', item)"
              class="inline-flex items-center px-3 py-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-md hover:bg-amber-100 hover:text-amber-800 hover:shadow-md shadow-sm transition-all duration-150"
            >
              <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
              </svg>
              Editar
            </button>
            <button
              @click="$emit('delete', item)"
              class="inline-flex items-center px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 hover:text-red-800 hover:shadow-md shadow-sm transition-all duration-150"
            >
              <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
              Eliminar
            </button>
          </slot>
        </div>
      </td>
    </tr>
  </tbody>
</template>

<script setup lang="ts">
import type { TableColumn } from '~/types'
import StatusToggle from './StatusToggle.vue'

interface Props {
  data: any[]
  columns: TableColumn[]
  loading?: boolean
  showSelection?: boolean
  showActions?: boolean
  selectedItems?: any[]
  primaryField?: string
  entityName?: string
  updateItemStatus?: ((id: string | number, status: boolean) => Promise<void>) | null
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  showSelection: false,
  showActions: true,
  selectedItems: () => [],
  primaryField: 'nombre',
  entityName: 'elementos',
  updateItemStatus: null
})

defineEmits<{
  edit: [item: any]
  delete: [item: any]
  'item-selected': [item: any, selected: boolean]
  'status-change': [data: { id: string | number; status: boolean }]
}>()

// Computed para el total de columnas
const totalColumns = computed(() => {
  let count = props.columns.length
  if (props.showSelection) count++
  if (props.showActions) count++
  return count
})

// Manejar selección de elementos
const handleItemSelection = (item: any) => {
  const isSelected = props.selectedItems.includes(item.id)
  emit('item-selected', item, !isSelected)
}

// Manejar cambio de estatus
const handleStatusChange = (data: { id: string | number; status: boolean }) => {
  emit('status-change', data)
}

// Utilidades
const getNestedValue = (obj: any, path: string): any => {
  return path.split('.').reduce((current, key) => current?.[key], obj)
}

const formatDate = (date: string | null): string => {
  if (!date) return '---'
  try {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return date
  }
}

const formatCurrency = (value: number | null): string => {
  if (value === null || value === undefined) return '---'
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(value)
}
</script>