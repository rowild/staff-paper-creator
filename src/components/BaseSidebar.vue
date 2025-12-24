<template>
  <aside
    :class="[
      'fixed right-0 top-0 h-screen bg-white transition-transform duration-300 z-40 print-hidden',
      isOpen ? 'translate-x-0' : 'translate-x-full'
    ]"
    style="width: 400px; box-shadow: -8px 0 24px -4px rgba(0, 0, 0, 0.25);"
  >
    <!-- Button Ribbon (Always Visible) -->
    <div 
      class="sticky top-0 bg-white border-b border-gray-200 z-10"
      :style="{ height: RIBBON_HEIGHT + 'px' }"
    >
      <div 
        class="flex items-center gap-2 px-4 overflow-x-auto scrollbar-thin"
        :style="{ height: RIBBON_HEIGHT + 'px' }"
      >
        <button
          v-for="mode in modes"
          :key="mode.id"
          @click="$emit('mode-change', mode.id)"
          :class="[
            'flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
            currentMode === mode.id
              ? 'bg-gray-800 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          ]"
        >
          {{ mode.label }}
        </button>
      </div>
    </div>

    <!-- Content Area (Below Ribbon) -->
    <div 
      class="overflow-y-auto"
      :style="{ 
        height: `calc(100vh - ${RIBBON_HEIGHT}px)`,
        paddingTop: '8px'
      }"
    >
      <slot></slot>
    </div>
  </aside>
</template>

<script setup>
// Height of the button ribbon in pixels
const RIBBON_HEIGHT = 56

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: true
  },
  currentMode: {
    type: String,
    default: 'config'
  },
  modes: {
    type: Array,
    default: () => [
      { id: 'config', label: 'Configuration' },
      { id: 'brackets', label: 'Brackets' }
    ]
  }
})

const emit = defineEmits(['mode-change'])
</script>

<style scoped>
/* Custom thin scrollbar for the button ribbon */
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
