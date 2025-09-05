<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200">
    <!-- Filter Bar Skeleton -->
    <div class="p-4 border-b border-gray-200">
      <div class="flex flex-wrap items-center gap-4">
        <!-- Search skeleton -->
        <div class="relative flex-1 min-w-64">
          <div class="h-10 bg-gray-200 rounded-lg animate-pulse"></div>
        </div>
        
        <!-- Filter buttons skeleton -->
        <div class="flex items-center gap-3">
          <div class="flex bg-gray-100 rounded-lg p-1">
            <div class="h-8 w-16 bg-gray-200 rounded-md animate-pulse"></div>
            <div class="h-8 w-20 bg-gray-200 rounded-md animate-pulse ml-1"></div>
            <div class="h-8 w-24 bg-gray-200 rounded-md animate-pulse ml-1"></div>
          </div>
        </div>
        
        <!-- Create button skeleton -->
        <div class="h-10 w-24 bg-gray-200 rounded-lg animate-pulse"></div>
      </div>
    </div>

    <!-- Table skeleton -->
    <div class="p-4">
      <div class="relative shadow-md sm:rounded-lg overflow-hidden">
        <div class="overflow-x-auto">
          <!-- Table header skeleton -->
          <div class="bg-gray-50 border-b border-gray-200">
            <div class="flex items-center px-3 sm:px-6 py-3">
              <div v-for="n in columns" :key="`header-${n}`" class="flex-1 px-3 first:px-0 last:px-0">
                <div class="h-4 bg-gray-200 rounded animate-pulse" :class="getColumnWidth(n)"></div>
              </div>
            </div>
          </div>

          <!-- Table rows skeleton -->
          <div v-for="row in rows" :key="`row-${row}`" class="border-b border-gray-100 last:border-b-0">
            <div class="flex items-center px-3 sm:px-6 py-4">
              <div v-for="col in columns" :key="`cell-${row}-${col}`" class="flex-1 px-3 first:px-0 last:px-0">
                <div v-if="col === 1" class="flex items-center">
                  <!-- Icon skeleton -->
                  <div class="h-8 w-8 bg-gray-200 rounded-full animate-pulse mr-3"></div>
                  <!-- Text skeleton -->
                  <div class="h-4 bg-gray-200 rounded animate-pulse" :class="getColumnWidth(col)"></div>
                </div>
                <div v-else-if="isStatusColumn(col)" class="flex justify-center">
                  <!-- Status toggle skeleton -->
                  <div class="h-6 w-11 bg-gray-200 rounded-full animate-pulse"></div>
                </div>
                <div v-else-if="isActionsColumn(col)" class="flex justify-center items-center space-x-2">
                  <!-- Action buttons skeleton -->
                  <div class="h-7 w-16 bg-gray-200 rounded-md animate-pulse"></div>
                  <div class="h-7 w-20 bg-gray-200 rounded-md animate-pulse"></div>
                </div>
                <div v-else>
                  <div class="h-4 bg-gray-200 rounded animate-pulse" :class="getColumnWidth(col)"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination skeleton -->
        <div class="border-t border-gray-200 p-4">
          <div class="flex items-center justify-between">
            <div class="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
            <div class="flex items-center space-x-2">
              <div class="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
              <div class="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
              <div class="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
              <div class="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  columns?: number
  rows?: number
}

const props = withDefaults(defineProps<Props>(), {
  columns: 6,
  rows: 5
})

// Helper functions for different column widths
const getColumnWidth = (colIndex: number) => {
  const widths = ['w-32', 'w-24', 'w-28', 'w-20', 'w-16', 'w-24']
  return widths[colIndex - 1] || 'w-24'
}

const isStatusColumn = (colIndex: number) => {
  // Assuming status is typically the 5th column
  return colIndex === props.columns - 1
}

const isActionsColumn = (colIndex: number) => {
  // Actions is typically the last column
  return colIndex === props.columns
}
</script>