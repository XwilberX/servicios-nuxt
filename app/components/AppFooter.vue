<script setup lang="ts">
import { computed } from "vue";

interface Props {
  appName?: string;
  rightsText?: string;
}

const props = withDefaults(defineProps<Props>(), {
  appName: "Servicios Aeroportuarios",
  rightsText: "Todos los derechos reservados.",
});

const currentYear = computed(() => new Date().getFullYear());
</script>

<template>
  <footer class="border-t border-gray-200 bg-white py-4">
    <div class="container mx-auto px-4 text-center">
      <span class="text-sm text-gray-500">
        © {{ currentYear }} {{ appName }}. {{ rightsText }}
      </span>
    </div>
  </footer>
</template>