<template>
  <aside
    :class="[
      'fixed right-0 top-0 z-40 flex h-screen flex-col overflow-hidden bg-white transition-transform duration-300 print-hidden',
      isOpen ? 'translate-x-0' : 'translate-x-full'
    ]"
    style="width: 400px; box-shadow: -8px 0 24px -4px rgba(0, 0, 0, 0.25);"
  >
    <!-- Button Ribbon (Always Visible) -->
    <div
      v-if="showRibbon"
      class="shrink-0 border-b border-gray-200 bg-white"
      :style="{ height: RIBBON_HEIGHT + 'px' }"
    >
      <div 
        ref="ribbonScroller"
        class="flex items-center gap-2 px-4 overflow-x-auto scrollbar-thin"
        :style="{ height: RIBBON_HEIGHT + 'px' }"
        @pointerdown="handlePointerDown"
        @pointermove="handlePointerMove"
        @pointerup="handlePointerUp"
        @pointercancel="handlePointerUp"
        @lostpointercapture="handlePointerUp"
      >
        <button
          v-for="mode in modes"
          :key="mode.id"
          @click="handleModeClick(mode.id, $event)"
          v-tooltip="mode.tooltip || mode.label"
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
      class="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-8"
      :style="{ paddingTop: showRibbon ? '8px' : '0' }"
    >
      <slot></slot>
    </div>
  </aside>
</template>

<script setup>
import { computed, ref } from 'vue'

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
const showRibbon = computed(() => props.modes.length > 1)
const ribbonScroller = ref(null)
const pointerState = ref({
  active: false,
  pointerId: null,
  startX: 0,
  startScrollLeft: 0,
  moved: false,
})

const handlePointerDown = (event) => {
  if (!ribbonScroller.value) return

  pointerState.value = {
    active: true,
    pointerId: event.pointerId,
    startX: event.clientX,
    startScrollLeft: ribbonScroller.value.scrollLeft,
    moved: false,
  }
}

const handlePointerMove = (event) => {
  if (!pointerState.value.active || pointerState.value.pointerId !== event.pointerId || !ribbonScroller.value) {
    return
  }

  const deltaX = event.clientX - pointerState.value.startX
  if (Math.abs(deltaX) > 6) {
    pointerState.value.moved = true
  }
  ribbonScroller.value.scrollLeft = pointerState.value.startScrollLeft - deltaX
}

const handlePointerUp = (event) => {
  if (pointerState.value.pointerId !== event.pointerId) return

  pointerState.value.active = false
  pointerState.value.pointerId = null
  pointerState.value.startX = 0
  pointerState.value.startScrollLeft = 0

  if (pointerState.value.moved) {
    window.setTimeout(() => {
      pointerState.value.moved = false
    }, 0)
  }
}

const handleModeClick = (modeId, event) => {
  if (pointerState.value.moved) {
    event.preventDefault()
    event.stopPropagation()
    pointerState.value.moved = false
    return
  }

  emit('mode-change', modeId)
}
</script>

<style scoped>
/* Custom thin scrollbar for the button ribbon */
.scrollbar-thin {
  scrollbar-width: thin;
  scrollbar-color: #d1d5db transparent;
  touch-action: pan-x;
  cursor: grab;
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
.scrollbar-thin:active {
  cursor: grabbing;
}
</style>
