<template>
  <div class="flex items-center gap-2">
    <!-- Botón de exportar a Excel -->
    <button
      @click="handleExcelExport"
      class="inline-flex items-center px-3 py-1.5 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 focus:ring-2 focus:ring-green-200 transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-green-50"
      title="Exportar a Excel"
      :disabled="exportingExcel || exportingPdf"
    >
      <template v-if="exportingExcel">
        <div class="animate-spin h-4 w-4 mr-1 border-2 border-green-600 border-t-transparent rounded-full"></div>
        Exportando...
      </template>
      <template v-else>
        <DocumentArrowDownIcon class="w-4 h-4 mr-1" />
        Excel
      </template>
    </button>
    
    <!-- Botón de exportar a PDF -->
    <button
      @click="handlePdfExport"
      class="inline-flex items-center px-3 py-1.5 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 focus:ring-2 focus:ring-red-200 transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-red-50"
      title="Exportar a PDF"
      :disabled="exportingPdf || exportingExcel"
    >
      <template v-if="exportingPdf">
        <div class="animate-spin h-4 w-4 mr-1 border-2 border-red-600 border-t-transparent rounded-full"></div>
        Exportando...
      </template>
      <template v-else>
        <DocumentIcon class="w-4 h-4 mr-1" />
        PDF
      </template>
    </button>
  </div>
</template>

<script setup lang="ts">
import { DocumentArrowDownIcon, DocumentIcon } from '@heroicons/vue/24/outline'

interface Props {
  exportingExcel?: boolean
  exportingPdf?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  exportingExcel: false,
  exportingPdf: false
})

defineEmits<{
  'export-excel': []
  'export-pdf': []
}>()

const handleExcelExport = () => {
  if (!props.exportingExcel && !props.exportingPdf) {
    emit('export-excel')
  }
}

const handlePdfExport = () => {
  if (!props.exportingPdf && !props.exportingExcel) {
    emit('export-pdf')
  }
}
</script>