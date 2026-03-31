<template>
  <div class="flex items-center gap-1 overflow-x-auto px-3 py-2 scrollbar-thin">
    <button
      v-for="size in sizes"
      :key="size.key"
      type="button"
      @click="selectedPaperSize = size.key"
      v-tooltip="`${size.key} — ${size.w} × ${size.h} mm`"
      :aria-label="`Select ${size.key} paper`"
      :class="[
        'flex-shrink-0 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors',
        selectedPaperSize === size.key
          ? 'bg-gray-800 text-white'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      ]"
    >
      {{ size.label }}
    </button>

  </div>
</template>

<script setup>
import { PAPER_SIZES } from '../js/paperUtils.js'
import { useSidebarPanelContext } from '../composables/sidebarPanelContext.js'

const { selectedPaperSize } = useSidebarPanelContext()

const LABELS = {
  Letter: 'Ltr',
  Legal: 'Leg',
  Tabloid: 'Tab',
}

const sizes = Object.entries(PAPER_SIZES).map(([key, { width, height }]) => ({
  key,
  label: LABELS[key] ?? key,
  w: width,
  h: height,
}))

</script>

<style scoped>
.scrollbar-thin {
  scrollbar-width: thin;
  scrollbar-color: #d1d5db transparent;
}

.scrollbar-thin::-webkit-scrollbar {
  height: 4px;
}

.scrollbar-thin::-webkit-scrollbar-track {
  background: transparent;
}

.scrollbar-thin::-webkit-scrollbar-thumb {
  background-color: #d1d5db;
  border-radius: 2px;
}
</style>
