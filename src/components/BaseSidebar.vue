<template>
  <aside
    :class="[
      'fixed right-0 top-0 z-40 flex h-screen max-h-screen flex-col overflow-hidden bg-white transition-transform duration-300 print-hidden',
      isOpen ? 'translate-x-0' : 'translate-x-full'
    ]"
    style="width: min(400px, calc(100vw - 16px)); box-shadow: -8px 0 24px -4px rgba(0, 0, 0, 0.25);"
  >
    <div class="sidebar-header shrink-0 border-b border-gray-200 bg-white">
      <slot name="header"></slot>
    </div>

    <div v-if="$slots['format-bar']" class="shrink-0 border-b border-gray-200 bg-white">
      <slot name="format-bar"></slot>
    </div>

    <div
      v-if="showRibbon"
      class="sidebar-tabs shrink-0 border-b border-gray-200 bg-white"
      :style="{ height: RIBBON_HEIGHT + 'px' }"
    >
      <div
        ref="ribbonScroller"
        class="flex items-center gap-1.5 overflow-x-auto px-3 scrollbar-thin"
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
          type="button"
          @click="handleModeClick(mode.id, $event)"
          v-tooltip="mode.tooltip || mode.label"
          :class="[
            'flex-shrink-0 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors',
            currentMode === mode.id
              ? 'bg-gray-800 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          ]"
        >
          {{ mode.label }}
        </button>
      </div>
    </div>

    <div class="relative min-h-0 flex-1 overflow-hidden bg-white">
      <div class="h-full overflow-y-auto overscroll-contain">
        <slot></slot>
      </div>

      <div
        v-if="$slots.drawer"
        class="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-3"
      >
        <div class="pointer-events-auto w-full max-w-full">
          <slot name="drawer"></slot>
        </div>
      </div>
    </div>

    <div class="sidebar-footer shrink-0 border-t border-gray-200 bg-white">
      <slot name="footer"></slot>
    </div>
  </aside>
</template>

<script setup>
import { computed, ref } from 'vue'

const RIBBON_HEIGHT = 46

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
