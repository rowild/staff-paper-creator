<template>
  <aside
    id="quick-presets-drawer"
    :class="['quick-presets-drawer print-hidden', { 'quick-presets-drawer-open': isOpen }]"
    aria-label="Quick presets"
    :aria-hidden="!isOpen"
    :inert="!isOpen"
  >
    <div class="flex min-h-0 flex-1 flex-col items-center">
      <button
        type="button"
        class="quick-format-button"
        @click="toggleOrientation"
        v-tooltip="selectedOrientation === 'portrait' ? 'Switch all formats to landscape' : 'Switch all formats to portrait'"
        :aria-label="selectedOrientation === 'portrait' ? 'Switch all formats to landscape' : 'Switch all formats to portrait'"
      >
        <svg class="h-4 w-4" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <rect v-if="selectedOrientation === 'portrait'" x="4" y="1.5" width="10" height="15" rx="1" />
          <rect v-else x="1.5" y="4" width="15" height="10" rx="1" />
        </svg>
      </button>

      <div class="my-2 h-1 w-5 shrink-0 rounded-full bg-slate-700" aria-hidden="true"></div>

      <div class="quick-presets-list flex min-h-0 w-full flex-1 flex-col items-center gap-1 overflow-y-auto">
        <button
          v-for="size in sizes"
          :key="size.key"
          type="button"
          @click="selectedPaperSize = size.key"
          v-tooltip="`${size.key} — ${size.w} × ${size.h} mm`"
          :aria-label="`Select ${size.key} paper`"
          :aria-pressed="selectedPaperSize === size.key"
          :class="[
            'quick-paper-button',
            selectedPaperSize === size.key ? 'quick-paper-button-active' : '',
          ]"
        >
          {{ size.label }}
        </button>
      </div>

      <div class="my-2 h-1 w-5 shrink-0 rounded-full bg-slate-700" aria-hidden="true"></div>

      <div ref="staffChooserRef" class="quick-staff-chooser">
        <button
          type="button"
          :class="[
            'quick-staff-count-button',
            isStaffSliderOpen ? 'quick-staff-count-button-open' : '',
          ]"
          :aria-expanded="isStaffSliderOpen"
          aria-controls="quick-staff-count-slider"
          v-tooltip="isStaffSliderOpen ? 'Close stave-count slider' : 'Choose number of staves'"
          @click="toggleStaffSlider"
        >
          {{ displayedStaffCount }}
        </button>

        <div v-if="isStaffSliderOpen" class="quick-staff-slider-panel" @pointerdown.stop>
          <input
            id="quick-staff-count-slider"
            ref="staffSliderRef"
            v-model.number="sliderStaffCount"
            type="range"
            min="1"
            max="40"
            step="1"
            class="quick-staff-slider"
            aria-label="Number of staves"
            :aria-valuetext="`${displayedStaffCount} staves`"
          />
        </div>
      </div>
    </div>

    <div class="quick-presets-version" aria-label="Application version">
      <span>v{{ version }}</span>
    </div>
  </aside>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { PAPER_SIZES } from '../js/paperUtils.js'
import { useSidebarPanelContext } from '../composables/sidebarPanelContext.js'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  version: {
    type: String,
    required: true,
  },
})

const {
  selectedOrientation,
  selectedPaperSize,
  setStaffCount,
  staffCount,
} = useSidebarPanelContext()

const STAFF_COUNT_MIN = 1
const STAFF_COUNT_MAX = 40
const staffChooserRef = ref(null)
const staffSliderRef = ref(null)
const isStaffSliderOpen = ref(false)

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

const clampStaffCount = (value) => Math.min(
  STAFF_COUNT_MAX,
  Math.max(STAFF_COUNT_MIN, Math.round(Number(value) || 12))
)

const displayedStaffCount = computed(() => Number(staffCount.value) || 12)
const sliderStaffCount = computed({
  get: () => clampStaffCount(displayedStaffCount.value),
  set: (value) => {
    setStaffCount(clampStaffCount(value))
  },
})

const toggleOrientation = () => {
  selectedOrientation.value = selectedOrientation.value === 'portrait' ? 'landscape' : 'portrait'
}

const toggleStaffSlider = async () => {
  isStaffSliderOpen.value = !isStaffSliderOpen.value
  if (!isStaffSliderOpen.value) return

  await nextTick()
  staffSliderRef.value?.focus()
}

const closeStaffSliderOnOutsidePointer = (event) => {
  if (!isStaffSliderOpen.value || staffChooserRef.value?.contains(event.target)) return
  isStaffSliderOpen.value = false
}

const closeStaffSliderOnEscape = (event) => {
  if (event.key === 'Escape') isStaffSliderOpen.value = false
}

watch(
  () => props.isOpen,
  (isOpen) => {
    if (!isOpen) isStaffSliderOpen.value = false
  }
)

onMounted(() => {
  document.addEventListener('pointerdown', closeStaffSliderOnOutsidePointer)
  window.addEventListener('keydown', closeStaffSliderOnEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', closeStaffSliderOnOutsidePointer)
  window.removeEventListener('keydown', closeStaffSliderOnEscape)
})
</script>

<style scoped>
.quick-presets-drawer {
  position: fixed;
  left: 0;
  top: 50%;
  z-index: 45;
  display: flex;
  width: 2.35rem;
  height: min(29rem, calc(100vh - 7rem));
  flex-direction: column;
  overflow: visible;
  border: 1px solid #cbd5e1;
  border-left: 0;
  border-radius: 0 0.55rem 0.55rem 0;
  background: rgba(255, 255, 255, 0.98);
  padding: 0.4rem 0 0.25rem;
  box-shadow:
    3px 0 10px -4px rgba(15, 23, 42, 0.38),
    12px 16px 32px -12px rgba(15, 23, 42, 0.42);
  transform: translate(-110%, -50%);
  transition: transform 220ms ease;
}

.quick-presets-drawer-open {
  transform: translate(0, -50%);
}

.quick-format-button {
  display: flex;
  width: 1.85rem;
  height: 1.85rem;
  flex: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px solid #94a3b8;
  border-radius: 0.4rem;
  background: #f8fafc;
  padding: 0;
  color: #172033;
}

.quick-format-button:hover {
  border-color: #1e40af;
  color: #1e40af;
}

.quick-paper-button {
  width: 1.85rem;
  height: 1.85rem;
  flex: none;
  border-radius: 0.4rem;
  background: #f1f5f9;
  padding: 0;
  color: #334155;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 1;
}

.quick-paper-button:hover {
  background: #e2e8f0;
}

.quick-paper-button-active {
  background: #172033;
  color: #ffffff;
}

.quick-paper-button-active:hover {
  background: #1e293b;
}

.quick-presets-list {
  scrollbar-width: thin;
  scrollbar-color: #94a3b8 transparent;
}

.quick-staff-chooser {
  position: relative;
  width: 1.85rem;
  height: 1.85rem;
  flex: none;
}

.quick-staff-count-button {
  position: relative;
  z-index: 3;
  display: flex;
  width: 1.85rem;
  height: 1.85rem;
  align-items: center;
  justify-content: center;
  border: 1px solid #94a3b8;
  border-radius: 0.4rem;
  background: #f8fafc;
  color: #172033;
  font-size: 0.68rem;
  font-variant-numeric: tabular-nums;
  font-weight: 800;
  line-height: 1;
  transition: transform 180ms ease, background-color 180ms ease, color 180ms ease;
}

.quick-staff-count-button:hover {
  border-color: #1e40af;
  color: #1e40af;
}

.quick-staff-count-button-open {
  background: #172033;
  color: #ffffff;
  transform: translateX(2.25rem);
}

.quick-staff-count-button-open:hover {
  border-color: #172033;
  color: #ffffff;
}

.quick-staff-slider-panel {
  position: absolute;
  left: 0;
  bottom: 0;
  z-index: 2;
  display: flex;
  width: 1.85rem;
  height: 9rem;
  align-items: center;
  justify-content: center;
  border: 1px solid #94a3b8;
  border-radius: 0.55rem;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 10px 14px 30px -18px rgba(15, 23, 42, 0.7);
}

.quick-staff-slider {
  width: 1rem;
  height: 7.75rem;
  cursor: ns-resize;
  accent-color: #1e40af;
  direction: rtl;
  writing-mode: vertical-lr;
}

.quick-presets-version {
  position: relative;
  height: 3.25rem;
  flex: none;
  overflow: hidden;
  color: #94a3b8;
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.quick-presets-version span {
  position: absolute;
  left: 50%;
  top: 50%;
  white-space: nowrap;
  transform: translate(-50%, -50%) rotate(-90deg);
}

@media (max-height: 620px) {
  .quick-presets-drawer {
    height: calc(100vh - 6rem);
    padding-top: 0.3rem;
  }

  .quick-presets-version {
    height: 2.7rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .quick-presets-drawer,
  .quick-staff-count-button {
    transition: none;
  }
}
</style>
