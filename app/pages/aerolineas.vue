<template>
  <div class="p-6">
    <DataTable
      title="Aerolíneas"
      subtitle="Gestión de aerolíneas registradas en el sistema"
      entity-name="Aerolíneas"
      :data="aerolineas"
      :columns="columns"
      :loading="loading"
      :has-been-loaded="hasBeenLoaded"
      :current-page="pagination.currentPage"
      :total-pages="pagination.totalPages"
      :total-items="pagination.totalItems"
      :items-per-page="pagination.pageSize"
      :search-term="searchTerm"
      :search-loading="searchLoading"
      :status-filter-value="statusFilter"
      :sort-field="sortBy"
      :sort-direction="sortOrder"
      :show-export-buttons="true"
      :exporting-excel="exportingExcel"
      :exporting-pdf="exportingPdf"
      primary-field="nombre"
      @create="handleCreate"
      @edit="handleEdit"
      @delete="handleDelete"
      @search="handleSearch"
      @sort="handleSort"
      @status-filter-change="handleFilter"
      @page-change="handlePaginate"
      @items-per-page-change="handleItemsPerPageChange"
      @export-excel="handleExportExcel"
      @export-pdf="handleExportPdf"
    />

    <!-- Modal de creación/edición (placeholder) -->
    <div v-if="showModal" class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          {{ editingItem ? 'Editar' : 'Crear' }} Aerolínea
        </h3>
        <p class="text-gray-600">Modal de formulario (demo)</p>
        <div class="mt-4 flex justify-end space-x-2">
          <button
            type="button"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            @click="closeModal"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
            @click="closeModal"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Aerolinea, TableColumn } from '~/types'
import DataTable from '~/components/ui/DataTable.vue'

// Configurar layout
definePageMeta({
  layout: 'default'
})

// Estado
const aerolineas = ref<Aerolinea[]>([])
const loading = ref(false)
const hasBeenLoaded = ref(false)
const searchLoading = ref(false)
const showModal = ref(false)
const editingItem = ref<Aerolinea | null>(null)
const exportingExcel = ref(false)
const exportingPdf = ref(false)

// Paginación
const pagination = ref({
  currentPage: 1,
  pageSize: 5,  // Cambiado a 5 para ver más páginas
  totalItems: 0,
  totalPages: 0
})

// Filtros y ordenamiento
const statusFilter = ref<boolean | null>(null)
const sortBy = ref('')
const sortOrder = ref<'asc' | 'desc'>('asc')
const searchTerm = ref('')

// Configuración de columnas
const columns: TableColumn[] = [
  {
    key: 'nombre',
    label: 'Nombre',
    sortable: true,
    type: 'text'
  },
  {
    key: 'codigo_iata',
    label: 'Código IATA',
    sortable: true,
    type: 'text'
  },
  {
    key: 'codigo_icao',
    label: 'Código ICAO',
    sortable: true,
    type: 'text'
  },
  {
    key: 'pais',
    label: 'País',
    sortable: true,
    type: 'text'
  },
  {
    key: 'estatus',
    label: 'Estado',
    sortable: true,
    type: 'status'
  },
  {
    key: 'created_at',
    label: 'Fecha Creación',
    sortable: true,
    type: 'date'
  }
]

// Datos de ejemplo para demo
const demoData: Aerolinea[] = [
  {
    id: 1,
    nombre: 'Aeromexico',
    codigo_iata: 'AM',
    codigo_icao: 'AMX',
    pais: 'México',
    estatus: 'activo',
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-01-15T10:30:00Z'
  },
  {
    id: 2,
    nombre: 'Volaris',
    codigo_iata: 'Y4',
    codigo_icao: 'VOI',
    pais: 'México',
    estatus: 'activo',
    created_at: '2024-01-16T14:20:00Z',
    updated_at: '2024-01-16T14:20:00Z'
  },
  {
    id: 3,
    nombre: 'Interjet',
    codigo_iata: '4O',
    codigo_icao: 'ABC',
    pais: 'México',
    estatus: 'inactivo',
    created_at: '2024-01-10T09:15:00Z',
    updated_at: '2024-01-20T16:45:00Z'
  },
  {
    id: 4,
    nombre: 'VivaAerobus',
    codigo_iata: 'VB',
    codigo_icao: 'VIV',
    pais: 'México',
    estatus: 'activo',
    created_at: '2024-01-12T11:00:00Z',
    updated_at: '2024-01-12T11:00:00Z'
  },
  {
    id: 5,
    nombre: 'Copa Airlines',
    codigo_iata: 'CM',
    codigo_icao: 'CMP',
    pais: 'Panamá',
    estatus: 'activo',
    created_at: '2024-01-08T08:30:00Z',
    updated_at: '2024-01-08T08:30:00Z'
  },
  {
    id: 6,
    nombre: 'American Airlines',
    codigo_iata: 'AA',
    codigo_icao: 'AAL',
    pais: 'Estados Unidos',
    estatus: 'activo',
    created_at: '2024-01-05T12:15:00Z',
    updated_at: '2024-01-05T12:15:00Z'
  },
  {
    id: 7,
    nombre: 'Delta Air Lines',
    codigo_iata: 'DL',
    codigo_icao: 'DAL',
    pais: 'Estados Unidos',
    estatus: 'activo',
    created_at: '2024-01-07T15:45:00Z',
    updated_at: '2024-01-07T15:45:00Z'
  },
  {
    id: 8,
    nombre: 'United Airlines',
    codigo_iata: 'UA',
    codigo_icao: 'UAL',
    pais: 'Estados Unidos',
    estatus: 'inactivo',
    created_at: '2024-01-03T09:30:00Z',
    updated_at: '2024-01-22T14:20:00Z'
  },
  {
    id: 9,
    nombre: 'JetBlue Airways',
    codigo_iata: 'B6',
    codigo_icao: 'JBU',
    pais: 'Estados Unidos',
    estatus: 'activo',
    created_at: '2024-01-09T11:10:00Z',
    updated_at: '2024-01-09T11:10:00Z'
  },
  {
    id: 10,
    nombre: 'Southwest Airlines',
    codigo_iata: 'WN',
    codigo_icao: 'SWA',
    pais: 'Estados Unidos',
    estatus: 'activo',
    created_at: '2024-01-11T16:25:00Z',
    updated_at: '2024-01-11T16:25:00Z'
  },
  {
    id: 11,
    nombre: 'Alaska Airlines',
    codigo_iata: 'AS',
    codigo_icao: 'ASA',
    pais: 'Estados Unidos',
    estatus: 'activo',
    created_at: '2024-01-13T08:40:00Z',
    updated_at: '2024-01-13T08:40:00Z'
  },
  {
    id: 12,
    nombre: 'Spirit Airlines',
    codigo_iata: 'NK',
    codigo_icao: 'NKS',
    pais: 'Estados Unidos',
    estatus: 'inactivo',
    created_at: '2024-01-14T13:55:00Z',
    updated_at: '2024-01-21T10:15:00Z'
  },
  {
    id: 13,
    nombre: 'Air Canada',
    codigo_iata: 'AC',
    codigo_icao: 'ACA',
    pais: 'Canadá',
    estatus: 'activo',
    created_at: '2024-01-06T14:20:00Z',
    updated_at: '2024-01-06T14:20:00Z'
  },
  {
    id: 14,
    nombre: 'WestJet',
    codigo_iata: 'WS',
    codigo_icao: 'WJA',
    pais: 'Canadá',
    estatus: 'activo',
    created_at: '2024-01-18T10:35:00Z',
    updated_at: '2024-01-18T10:35:00Z'
  },
  {
    id: 15,
    nombre: 'LATAM Airlines',
    codigo_iata: 'LA',
    codigo_icao: 'LAN',
    pais: 'Chile',
    estatus: 'activo',
    created_at: '2024-01-04T07:50:00Z',
    updated_at: '2024-01-04T07:50:00Z'
  },
  {
    id: 16,
    nombre: 'Avianca',
    codigo_iata: 'AV',
    codigo_icao: 'AVA',
    pais: 'Colombia',
    estatus: 'activo',
    created_at: '2024-01-17T12:05:00Z',
    updated_at: '2024-01-17T12:05:00Z'
  },
  {
    id: 17,
    nombre: 'Gol Linhas Aéreas',
    codigo_iata: 'G3',
    codigo_icao: 'GLO',
    pais: 'Brasil',
    estatus: 'inactivo',
    created_at: '2024-01-19T15:30:00Z',
    updated_at: '2024-01-23T09:45:00Z'
  },
  {
    id: 18,
    nombre: 'Azul Brazilian Airlines',
    codigo_iata: 'AD',
    codigo_icao: 'AZU',
    pais: 'Brasil',
    estatus: 'activo',
    created_at: '2024-01-02T11:15:00Z',
    updated_at: '2024-01-02T11:15:00Z'
  },
  {
    id: 19,
    nombre: 'Iberia',
    codigo_iata: 'IB',
    codigo_icao: 'IBE',
    pais: 'España',
    estatus: 'activo',
    created_at: '2024-01-01T16:40:00Z',
    updated_at: '2024-01-01T16:40:00Z'
  },
  {
    id: 20,
    nombre: 'Air France',
    codigo_iata: 'AF',
    codigo_icao: 'AFR',
    pais: 'Francia',
    estatus: 'activo',
    created_at: '2024-01-20T13:25:00Z',
    updated_at: '2024-01-20T13:25:00Z'
  }
]

// Cargar datos
const loadData = async () => {
  loading.value = true
  
  try {
    // Marcar como cargado después del primer intento
    if (!hasBeenLoaded.value) {
      await new Promise(resolve => setTimeout(resolve, 1000)) // Primera carga más lenta
      hasBeenLoaded.value = true
    } else {
      await new Promise(resolve => setTimeout(resolve, 300)) // Cargas posteriores más rápidas
    }
    
    // Demo: filtrar y paginar datos localmente
    let filteredData = [...demoData]
    
    // Aplicar búsqueda
    if (searchTerm.value) {
      filteredData = filteredData.filter(item =>
        item.nombre.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
        item.codigo_iata.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
        item.codigo_icao.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
        item.pais.toLowerCase().includes(searchTerm.value.toLowerCase())
      )
    }
    
    // Aplicar filtros
    if (statusFilter.value !== null) {
      filteredData = filteredData.filter(item => {
        const isActive = item.estatus === 'activo'
        return statusFilter.value === isActive
      })
    }
    
    // Aplicar ordenamiento
    if (sortBy.value) {
      filteredData.sort((a, b) => {
        const aVal = (a as any)[sortBy.value]
        const bVal = (b as any)[sortBy.value]
        const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0
        return sortOrder.value === 'asc' ? comparison : -comparison
      })
    }
    
    // Paginación
    pagination.value.totalItems = filteredData.length
    pagination.value.totalPages = Math.ceil(filteredData.length / pagination.value.pageSize)
    
    const startIndex = (pagination.value.currentPage - 1) * pagination.value.pageSize
    const endIndex = startIndex + pagination.value.pageSize
    aerolineas.value = filteredData.slice(startIndex, endIndex)
    
    // Debug log
    console.log('Paginación:', {
      totalItems: pagination.value.totalItems,
      totalPages: pagination.value.totalPages,
      currentPage: pagination.value.currentPage,
      pageSize: pagination.value.pageSize,
      startIndex,
      endIndex,
      itemsShown: aerolineas.value.length
    })
    
  } catch (error) {
    console.error('Error cargando aerolíneas:', error)
    aerolineas.value = []
  } finally {
    loading.value = false
  }
}

// Handlers para eventos de la tabla
const handleCreate = () => {
  editingItem.value = null
  showModal.value = true
}

const handleEdit = (item: Aerolinea) => {
  editingItem.value = item
  showModal.value = true
}

const handleDelete = (item: Aerolinea) => {
  if (confirm(`¿Estás seguro de que quieres eliminar la aerolínea "${item.nombre}"?`)) {
    console.log('Eliminando:', item)
    loadData() // Recargar datos
  }
}

const handleSearch = async (term: string) => {
  searchTerm.value = term
  pagination.value.currentPage = 1
  
  // Mostrar loading de búsqueda
  if (hasBeenLoaded.value) {
    searchLoading.value = true
  }
  
  await loadData()
  
  searchLoading.value = false
}

const handleSort = (field: string, order: 'asc' | 'desc') => {
  sortBy.value = field
  sortOrder.value = order
  loadData()
}

const handleFilter = (status: boolean | null) => {
  statusFilter.value = status
  pagination.value.currentPage = 1
  loadData()
}

const handleItemsPerPageChange = (newPageSize: number) => {
  pagination.value.pageSize = newPageSize
  pagination.value.currentPage = 1
  loadData()
}

const handlePaginate = (page: number) => {
  pagination.value.currentPage = page
  loadData()
}

const closeModal = () => {
  showModal.value = false
  editingItem.value = null
}

// Handlers de exportación
const handleExportExcel = async () => {
  exportingExcel.value = true
  try {
    // Simulación de exportación
    await new Promise(resolve => setTimeout(resolve, 2000))
    console.log('Exportando aerolíneas a Excel...')
    // Aquí iría la lógica real de exportación
  } catch (error) {
    console.error('Error exportando a Excel:', error)
  } finally {
    exportingExcel.value = false
  }
}

const handleExportPdf = async () => {
  exportingPdf.value = true
  try {
    // Simulación de exportación
    await new Promise(resolve => setTimeout(resolve, 1500))
    console.log('Exportando aerolíneas a PDF...')
    // Aquí iría la lógica real de exportación
  } catch (error) {
    console.error('Error exportando a PDF:', error)
  } finally {
    exportingPdf.value = false
  }
}

// Cargar datos iniciales
onMounted(() => {
  loadData()
})

// Metadata de la página
useHead({
  title: 'Aerolíneas - Servicios Aeroportuarios',
  meta: [
    { name: 'description', content: 'Gestión de aerolíneas registradas en el sistema' }
  ]
})
</script>