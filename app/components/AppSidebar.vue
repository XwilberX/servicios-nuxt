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
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/vue/24/outline";
import { inject, ref, watch, computed } from "vue";
import { authService } from '~/utils/auth';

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

// Datos del usuario desde authService
const userData = computed(() => authService.getUserData())
const userName = computed(() => {
  if (!userData.value) return 'Usuario'
  return userData.value.first_name 
    ? `${userData.value.first_name} ${userData.value.last_name || ''}`.trim()
    : userData.value.username
})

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

const handleLogout = async () => {
  try {
    await authService.logout()
    await navigateTo('/login')
  } catch (error) {
    console.error('Error en logout:', error)
  }
};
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

      <!-- User info -->
      <div class="p-4">
        <div
          v-if="isSidebarOpen"
          class="flex items-center justify-between rounded-lg bg-gray-800 p-3"
        >
          <div class="flex items-center min-w-0">
            <UserCircleIcon class="h-8 w-8 flex-shrink-0 text-gray-400" />
            <div class="ml-3 overflow-hidden text-left">
              <div class="truncate text-sm font-medium text-white">
                {{ userName }}
              </div>
              <div class="truncate text-xs text-gray-400">Operador</div>
            </div>
          </div>
          <button
            @click="handleLogout"
            class="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-700 hover:text-white flex-shrink-0"
            title="Cerrar Sesión"
          >
            <ArrowRightOnRectangleIcon class="h-4 w-4" />
          </button>
        </div>

        <div v-else>
          <button
            @click="handleLogout"
            class="flex w-full justify-center rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-700 hover:text-white"
            title="Cerrar Sesión"
          >
            <UserCircleIcon class="h-6 w-6" />
          </button>
        </div>
      </div>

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