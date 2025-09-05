<script setup lang="ts">
import {
  HomeIcon,
  BuildingOfficeIcon,
  PaperAirplaneIcon,
  DocumentTextIcon,
  CalculatorIcon,
  ChartBarIcon,
  DocumentDuplicateIcon,
  CurrencyDollarIcon,
  ArchiveBoxIcon,
  MapPinIcon,
  Bars3Icon,
  XMarkIcon,
} from "@heroicons/vue/24/outline";
import { inject, ref, watch, onMounted } from "vue";
import { authService } from '~/utils/auth';
import { useNotificationStore } from '~/composables/useNotificationStore';

interface MenuItem {
  name: string;
  href: string;
  icon: any;
}

interface MenuGroup {
  name: string;
  items: MenuItem[];
}

interface Props {
  appName?: string;
}

const props = withDefaults(defineProps<Props>(), {
  appName: "Servicios Aeroportuarios",
});

const isSidebarOpen = ref(true);
const updateSidebarWidth = inject("updateSidebarWidth") as (
  isOpen: boolean,
) => void;

// Composables y estado
const notificationStore = useNotificationStore()

// Estados reactivos para datos del usuario y aeropuertos
const userData = ref<any>(null)
const availableAirports = ref<any[]>([])
const selectedAirport = ref<any>(null)
const selectedAirportId = ref('')
const showAirportModal = ref(false)


// Cargar datos desde authService
const loadUserData = () => {
  if (process.client) {
    try {
      // Obtener datos del usuario
      const user = authService.getUserData()
      userData.value = user
      
      // Obtener portales y aeropuertos
      const portales = authService.getPortales()
      if (portales && Array.isArray(portales)) {
        const serviciosPortal = portales.find((p: any) => 
          p.codigo === 'servicios-aeropuertuarios' || p.codigo === 'servicios-aeroportuarios'
        )
        availableAirports.value = serviciosPortal?.aeropuertos || []
      }
      
      // Obtener aeropuerto seleccionado desde localStorage
      const savedAirport = localStorage.getItem('selectedAirport')
      if (savedAirport) {
        selectedAirport.value = JSON.parse(savedAirport)
        selectedAirportId.value = selectedAirport.value?.id?.toString() || ''
      }
      
      console.log('Datos cargados:', {
        user: userData.value,
        airports: availableAirports.value.length,
        selected: selectedAirport.value
      })
    } catch (error) {
      console.error('Error cargando datos del usuario:', error)
    }
  }
}

// Cargar datos al montar
onMounted(() => {
  if (process.client) {
    loadUserData()
    
    // Click outside handler para cerrar modal
    document.addEventListener('click', handleClickOutside)
  }
})

// Cerrar modal al hacer click fuera
const handleClickOutside = (event: Event) => {
  const modal = document.querySelector('.airport-modal')
  const button = event.target as HTMLElement
  
  if (modal && showAirportModal.value && !modal.contains(event.target as Node) && !button.closest('[data-airport-toggle]')) {
    showAirportModal.value = false
  }
}

// Configuración de menús agrupados
const menuGroups: MenuGroup[] = [
  {
    name: "Principal",
    items: [
      { name: "Dashboard", href: "/", icon: HomeIcon },
    ]
  },
  {
    name: "Catálogos",
    items: [
      { name: "Aerolíneas", href: "/aerolineas", icon: PaperAirplaneIcon },
      { name: "Aeronaves", href: "/aeronaves", icon: BuildingOfficeIcon },
      { name: "Matrículas", href: "/matriculas", icon: DocumentTextIcon },
      { name: "Aeropuertos", href: "/aeropuertos", icon: MapPinIcon },
    ]
  },
  {
    name: "Operaciones",
    items: [
      { name: "Vuelos", href: "/vuelos", icon: PaperAirplaneIcon },
      { name: "Facturación", href: "/facturacion", icon: CurrencyDollarIcon },
      { name: "Calculadora", href: "/calculadora", icon: CalculatorIcon },
    ]
  },
  {
    name: "Reportes",
    items: [
      { name: "Bóveda Fiscal", href: "/boveda-fiscal", icon: ArchiveBoxIcon },
      { name: "Tarifas", href: "/tarifas", icon: ChartBarIcon },
    ]
  }
];

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

// Notify parent about width changes
watch(
  isSidebarOpen,
  (newValue) => {
    if (updateSidebarWidth) {
      updateSidebarWidth(newValue);
    }
  },
  { immediate: true },
);


// Funciones para manejo de aeropuertos
const handleAirportChange = (airportId: string) => {
  if (!airportId) return
  
  const airport = availableAirports.value.find(a => a.id.toString() === airportId)
  if (!airport) return
  
  // Solo cambiar si es diferente
  if (selectedAirport.value?.id.toString() !== airportId) {
    selectedAirport.value = airport
    selectedAirportId.value = airportId
    
    // Guardar en localStorage
    if (process.client) {
      localStorage.setItem('selectedAirport', JSON.stringify(airport))
    }
    
    // Mostrar notificación
    notificationStore.success(`Aeropuerto cambiado: ${airport.descripcion}`)
    
    // Emitir evento para otros componentes
    window.dispatchEvent(new CustomEvent('airportChanged', { 
      detail: airport 
    }))
  }
  
  showAirportModal.value = false
}

const toggleAirportModal = () => {
  showAirportModal.value = !showAirportModal.value
}
</script>

<template>
  <div class="flex">
    <!-- Sidebar -->
    <div
      :class="[
        'fixed flex h-screen flex-col bg-gray-900 text-white transition-all duration-300 z-30',
        isSidebarOpen ? 'w-64' : 'w-16',
      ]"
    >
      <!-- Header -->
      <div class="border-b border-gray-700 p-4">
        <div class="flex items-center justify-between">
          <div v-if="isSidebarOpen" class="flex items-center min-w-0 flex-1 mr-3">
            <h1 class="truncate text-base font-semibold">{{ appName }}</h1>
          </div>

          <button
            @click="toggleSidebar"
            class="rounded-lg p-2 transition-colors hover:bg-gray-700 flex-shrink-0"
          >
            <Bars3Icon v-if="!isSidebarOpen" class="h-5 w-5" />
            <XMarkIcon v-else class="h-5 w-5" />
          </button>
        </div>
      </div>

      <!-- Airport Selection Section -->
      <div v-if="availableAirports.length > 0" class="border-b border-gray-700 px-4 py-3">
        <!-- Versión expandida -->
        <div v-if="isSidebarOpen">
          <label class="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
            Aeropuerto Actual
          </label>
          <select 
            :value="selectedAirportId"
            @change="handleAirportChange($event.target.value)"
            class="w-full bg-gray-800 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2"
          >
            <option value="">Seleccionar aeropuerto...</option>
            <option 
              v-for="airport in availableAirports" 
              :key="airport.id" 
              :value="airport.id"
            >
              {{ airport.descripcion }}
            </option>
          </select>
        </div>
        
        <!-- Versión contraída -->
        <div v-else class="relative group">
          <button
            @click="toggleAirportModal"
            type="button"
            data-airport-toggle
            class="flex items-center justify-center w-full p-2 text-white transition duration-75 rounded-lg group hover:bg-gray-700 relative"
            :title="selectedAirport ? `Aeropuerto: ${selectedAirport.descripcion}` : 'Seleccionar aeropuerto'"
          >
            <MapPinIcon class="w-5 h-5 text-gray-400 flex-shrink-0" />
          </button>
          
          <!-- Modal para versión contraída -->
          <div 
            v-if="showAirportModal"
            class="airport-modal absolute left-full ml-2 bg-gray-800 border border-gray-600 rounded-lg shadow-xl py-3 px-4 min-w-[250px] max-w-[300px] z-50"
            @click.stop
          >
            <div class="flex justify-between items-center mb-3 pb-2 border-b border-gray-600">
              <h3 class="text-sm font-semibold text-white">Seleccionar Aeropuerto</h3>
              <button 
                @click="showAirportModal = false"
                class="text-gray-400 hover:text-white text-lg font-bold leading-none"
              >×</button>
            </div>
            
            <div class="space-y-2 max-h-60 overflow-y-auto">
              <div 
                v-for="airport in availableAirports" 
                :key="airport.id"
                @click="handleAirportChange(airport.id.toString())"
                :class="[
                  'p-2 rounded cursor-pointer transition-colors text-sm',
                  selectedAirport?.id.toString() === airport.id.toString()
                    ? 'bg-gray-600 text-white border border-gray-500' 
                    : 'hover:bg-gray-700 text-gray-300'
                ]"
              >
                <div class="font-medium">{{ airport.descripcion }}</div>
                <div v-if="selectedAirport?.id.toString() === airport.id.toString()" class="text-xs text-gray-400 mt-1">
                  Actual
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-4 py-6 overflow-y-auto">
        <div class="space-y-6">
          <div v-for="group in menuGroups" :key="group.name">
            <!-- Group Header -->
            <div v-if="isSidebarOpen" class="px-3 mb-2">
              <h3 class="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {{ group.name }}
              </h3>
            </div>
            
            <!-- Group Items -->
            <ul class="space-y-1">
              <li v-for="item in group.items" :key="item.name">
                <NuxtLink
                  :to="item.href"
                  :class="[
                    'flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    'hover:bg-gray-700 hover:text-white',
                  ]"
                  active-class="bg-blue-600 text-white"
                  :title="!isSidebarOpen ? item.name : ''"
                >
                  <component :is="item.icon" class="h-5 w-5 flex-shrink-0" />
                  <span v-if="isSidebarOpen" class="ml-3 truncate">{{
                    item.name
                  }}</span>
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </nav>


      <!-- App info -->
      <div class="border-t border-gray-700">
        <div v-if="isSidebarOpen" class="px-4 py-4">
          <div class="text-sm font-medium text-gray-400">
            Sistema Aeroportuario v2.0
          </div>
        </div>
      </div>
    </div>
  </div>
</template>