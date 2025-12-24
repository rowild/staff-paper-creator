<template>
  <div class="min-h-screen bg-gray-50 flex">
    <!-- Side Drawer (Right Side) -->
    <aside
      :class="[
        'fixed right-0 top-0 h-full bg-white shadow-lg transition-transform duration-300 z-40 overflow-y-auto print-hidden',
        drawerOpen ? 'translate-x-0' : 'translate-x-full'
      ]"
      style="width: 400px;"
    >
      <div class="p-6">
        <div class="flex items-center justify-between gap-2 mb-6">
          <h2 class="text-xl font-bold text-gray-800">Configuration</h2>
        </div>

        <!-- Configuration content -->
        <div id="configuration-panel" class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
          <label for="paper-size" class="text-sm font-medium text-gray-700">Paper size</label>
          <select
            id="paper-size"
            v-model="selectedPaperSize"
            class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option v-for="size in paperSizeOptions" :key="size.value" :value="size.value">
              {{ size.label }}
            </option>
          </select>
        </div>

        <div class="flex flex-col gap-2">
          <label for="orientation" class="text-sm font-medium text-gray-700">Orientation</label>
          <select
            id="orientation"
            v-model="selectedOrientation"
            class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option v-for="option in orientationOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>

        <div class="flex flex-col gap-2">
          <label for="staff-count" class="text-sm font-medium text-gray-700">Staves per page</label>
          <div class="flex flex-col gap-2 sm:flex-row">
            <select
              id="staff-count"
              v-model="selectedStaffOption"
              @change="handlePresetChange"
              class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option v-for="preset in staffPresetOptions" :key="preset" :value="String(preset)">
                {{ preset }} staves
              </option>
              <option value="custom">Custom</option>
            </select>

            <input
              v-if="selectedStaffOption === 'custom'"
              v-model="customStaffCountInput"
              type="number"
              min="1"
              max="200"
              placeholder="Enter staves"
              class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:max-w-xs"
            >
          </div>
          <p v-if="selectedStaffOption === 'custom' && !hasValidStaffCount" class="text-sm text-red-600">
            Enter a value between 1 and 200 to generate custom staves.
          </p>
        </div>

        <!-- Barlines Control -->
        <div class="flex items-center justify-between">
          <label class="text-sm font-medium text-gray-700">Barlines</label>
          <button
            type="button"
            @click="showBarlines = !showBarlines"
            :class="[
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
              showBarlines ? 'bg-blue-600' : 'bg-gray-300'
            ]"
          >
            <span
              :class="[
                'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                showBarlines ? 'translate-x-6' : 'translate-x-1'
              ]"
            ></span>
          </button>
        </div>

        <!-- Vertical Alignment Control -->
        <div class="flex items-center justify-between">
          <label class="text-sm font-medium text-gray-700">Vertical alignment</label>
          <button
            type="button"
            @click="verticalAlignment = verticalAlignment === 'spread' ? 'top' : 'spread'"
            :class="[
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
              verticalAlignment === 'spread' ? 'bg-blue-600' : 'bg-gray-300'
            ]"
          >
            <span
              :class="[
                'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                verticalAlignment === 'spread' ? 'translate-x-6' : 'translate-x-1'
              ]"
            ></span>
          </button>
        </div>

        <!-- Staff Line Spacing Control -->
        <div class="flex items-center justify-between">
          <label class="text-sm font-medium text-gray-700">Staff line spacing (spatium)</label>
          <div class="flex items-center gap-1">
            <button
              type="button"
              @mousedown="startHoldIncrement(() => spatiumValue = Math.max(4, spatiumValue - 1))"
              @mouseup="stopHoldIncrement"
              @mouseleave="stopHoldIncrement"
              class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
              :disabled="spatiumValue <= 4"
              :class="{ 'opacity-50 cursor-not-allowed': spatiumValue <= 4 }"
            >
              −
            </button>
            <div class="w-20 rounded-md border border-gray-300 px-2 py-1 text-center text-sm font-medium text-gray-700 bg-white">{{ spatiumValue }}px</div>
            <button
              type="button"
              @mousedown="startHoldIncrement(() => spatiumValue = Math.min(20, spatiumValue + 1))"
              @mouseup="stopHoldIncrement"
              @mouseleave="stopHoldIncrement"
              class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
              :disabled="spatiumValue >= 20"
              :class="{ 'opacity-50 cursor-not-allowed': spatiumValue >= 20 }"
            >
              +
            </button>
          </div>
        </div>

        <!-- Space Above Staff Control -->
        <div class="flex items-center justify-between">
          <div>
            <label class="text-sm font-medium text-gray-700">Space above staff</label>
            <p class="text-xs text-gray-500">For ledger lines, stems, articulations</p>
          </div>
          <div class="flex items-center gap-1">
            <button
              type="button"
              @mousedown="startHoldIncrement(() => spaceAboveStaffLn = Math.max(0, spaceAboveStaffLn - 1))"
              @mouseup="stopHoldIncrement"
              @mouseleave="stopHoldIncrement"
              class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
              :disabled="spaceAboveStaffLn <= 0"
              :class="{ 'opacity-50 cursor-not-allowed': spaceAboveStaffLn <= 0 }"
            >
              −
            </button>
            <div class="w-20 rounded-md border border-gray-300 px-2 py-1 text-center text-sm font-medium text-gray-700 bg-white">{{ spaceAboveStaffLn }} lines</div>
            <button
              type="button"
              @mousedown="startHoldIncrement(() => spaceAboveStaffLn = Math.min(8, spaceAboveStaffLn + 1))"
              @mouseup="stopHoldIncrement"
              @mouseleave="stopHoldIncrement"
              class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
              :disabled="spaceAboveStaffLn >= 8"
              :class="{ 'opacity-50 cursor-not-allowed': spaceAboveStaffLn >= 8 }"
            >
              +
            </button>
          </div>
        </div>

        <!-- Space Below Staff Control -->
        <div class="flex items-center justify-between">
          <div>
            <label class="text-sm font-medium text-gray-700">Space below staff</label>
            <p class="text-xs text-gray-500">For ledger lines, lyrics, annotations</p>
          </div>
          <div class="flex items-center gap-1">
            <button
              type="button"
              @mousedown="startHoldIncrement(() => spaceBelowStaffLn = Math.max(0, spaceBelowStaffLn - 1))"
              @mouseup="stopHoldIncrement"
              @mouseleave="stopHoldIncrement"
              class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
              :disabled="spaceBelowStaffLn <= 0"
              :class="{ 'opacity-50 cursor-not-allowed': spaceBelowStaffLn <= 0 }"
            >
              −
            </button>
            <div class="w-20 rounded-md border border-gray-300 px-2 py-1 text-center text-sm font-medium text-gray-700 bg-white">{{ spaceBelowStaffLn }} lines</div>
            <button
              type="button"
              @mousedown="startHoldIncrement(() => spaceBelowStaffLn = Math.min(8, spaceBelowStaffLn + 1))"
              @mouseup="stopHoldIncrement"
              @mouseleave="stopHoldIncrement"
              class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
              :disabled="spaceBelowStaffLn >= 8"
              :class="{ 'opacity-50 cursor-not-allowed': spaceBelowStaffLn >= 8 }"
            >
              +
            </button>
          </div>
        </div>

        <!-- Inter-Stave Spacing Control -->
        <div class="flex flex-col gap-1">
          <div class="flex items-center justify-between">
            <div>
              <label class="text-sm font-medium text-gray-700">Inter-stave spacing</label>
              <p class="text-xs text-gray-500">Gap between staves</p>
            </div>
            <div class="flex items-center gap-1">
              <button
                type="button"
                @mousedown="startHoldIncrement(() => interStaveSpacing = Math.max(0, interStaveSpacing - 5))"
                @mouseup="stopHoldIncrement"
                @mouseleave="stopHoldIncrement"
                class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
                :disabled="interStaveSpacing < 0 || interStaveSpacing <= 0"
                :class="{ 'opacity-50 cursor-not-allowed': interStaveSpacing < 0 || interStaveSpacing <= 0 }"
              >
                −
              </button>
              <div class="w-20 rounded-md border border-gray-300 px-2 py-1 text-center text-sm font-medium text-gray-700 bg-white">{{ interStaveSpacing < 0 ? 'auto' : interStaveSpacing + 'px' }}</div>
              <button
                type="button"
                @mousedown="startHoldIncrement(() => { if (interStaveSpacing < 0) interStaveSpacing = 0; interStaveSpacing = Math.min(200, interStaveSpacing + 5) })"
                @mouseup="stopHoldIncrement"
                @mouseleave="stopHoldIncrement"
                class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
                :disabled="interStaveSpacing >= 200"
                :class="{ 'opacity-50 cursor-not-allowed': interStaveSpacing >= 200 }"
              >
                +
              </button>
            </div>
          </div>
          <!-- Reset to auto button - only shown when not in auto mode -->
          <div v-if="interStaveSpacing >= 0" class="flex justify-end">
            <button
              type="button"
              @click="interStaveSpacing = -1"
              class="text-xs text-blue-600 hover:text-blue-800 hover:underline"
            >
              Reset to auto
            </button>
          </div>
        </div>

      <div>
        <label class="text-sm font-medium text-gray-700 mb-3 block">Page margins</label>
        <p class="text-xs text-gray-600 mb-4">Adjusting margins automatically recalculates inter-stave spacing to fit all staves on the page</p>
        <div class="grid grid-cols-3 gap-4">
          <!-- Top margin (centered in top row) -->
          <div class="col-start-2 flex flex-col items-center gap-2">
            <div class="flex items-center gap-2">
              <button
                type="button"
                @mousedown="startHoldIncrement(() => marginTop = Math.max(0, marginTop - 10))"
                @mouseup="stopHoldIncrement"
                @mouseleave="stopHoldIncrement"
                class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
                :disabled="marginTop <= 0"
                :class="{ 'opacity-50 cursor-not-allowed': marginTop <= 0 }"
              >
                −
              </button>
              <input
                type="number"
                v-model.number="marginTop"
                min="0"
                class="w-16 rounded-md border border-gray-300 px-2 py-1 text-center text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                @mousedown="startHoldIncrement(() => marginTop = marginTop + 10)"
                @mouseup="stopHoldIncrement"
                @mouseleave="stopHoldIncrement"
                class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
              >
                +
              </button>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xl">↑</span>
              <span class="text-xs text-gray-600">Top</span>
            </div>
          </div>

          <!-- Left and Right margins (middle row) -->
          <div class="col-start-1 flex items-center justify-end gap-2">
            <div class="flex flex-col items-center gap-1">
              <div class="flex items-center gap-2">
                <span class="text-xl">←</span>
                <span class="text-xs text-gray-600">Left</span>
              </div>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => marginLeft = Math.max(0, marginLeft - 10))"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="marginLeft <= 0"
                  :class="{ 'opacity-50 cursor-not-allowed': marginLeft <= 0 }"
                >
                  −
                </button>
                <input
                  type="number"
                  v-model.number="marginLeft"
                  min="0"
                  class="w-14 rounded-md border border-gray-300 px-1 py-1 text-center text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => marginLeft = marginLeft + 10)"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div class="col-start-3 flex items-center justify-start gap-2">
            <div class="flex flex-col items-center gap-1">
              <div class="flex items-center gap-2">
                <span class="text-xs text-gray-600">Right</span>
                <span class="text-xl">→</span>
              </div>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => marginRight = Math.max(0, marginRight - 10))"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="marginRight <= 0"
                  :class="{ 'opacity-50 cursor-not-allowed': marginRight <= 0 }"
                >
                  −
                </button>
                <input
                  type="number"
                  v-model.number="marginRight"
                  min="0"
                  class="w-14 rounded-md border border-gray-300 px-1 py-1 text-center text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => marginRight = marginRight + 10)"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <!-- Bottom margin (centered in bottom row) -->
          <div class="col-start-2 flex flex-col items-center gap-2">
            <div class="flex items-center gap-2">
              <span class="text-xl">↓</span>
              <span class="text-xs text-gray-600">Bottom</span>
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                @mousedown="startHoldIncrement(() => marginBottom = Math.max(0, marginBottom - 10))"
                @mouseup="stopHoldIncrement"
                @mouseleave="stopHoldIncrement"
                class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
                :disabled="marginBottom <= 0"
                :class="{ 'opacity-50 cursor-not-allowed': marginBottom <= 0 }"
              >
                −
              </button>
              <input
                type="number"
                v-model.number="marginBottom"
                min="0"
                class="w-16 rounded-md border border-gray-300 px-2 py-1 text-center text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                @mousedown="startHoldIncrement(() => marginBottom = marginBottom + 10)"
                @mouseup="stopHoldIncrement"
                @mouseleave="stopHoldIncrement"
                class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>


        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <main class="flex-1 transition-all duration-300" :style="{ marginRight: drawerOpen ? '400px' : '0' }">
      <!-- Toggle Buttons (Top Right) - positioned relative to drawer -->
      <div
        class="fixed top-4 z-30 flex items-center gap-2 print-hidden transition-all duration-300"
        :style="{ right: drawerOpen ? '416px' : '16px' }"
      >
        <!-- Debug Toggle -->
        <button
          type="button"
          @click="showDebugOverlay = !showDebugOverlay"
          :class="[
            'flex h-12 px-3 items-center gap-2 rounded-md shadow-lg transition-colors focus:outline-none focus:ring-2',
            showDebugOverlay ? 'bg-orange-500 text-white focus:ring-orange-400' : 'bg-white text-gray-700 border border-gray-300 focus:ring-gray-400'
          ]"
          aria-label="Toggle debug overlay"
        >
          <span class="text-sm font-medium">Debug</span>
          <span
            :class="[
              'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
              showDebugOverlay ? 'bg-orange-300' : 'bg-gray-300'
            ]"
          >
            <span
              :class="[
                'inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform shadow',
                showDebugOverlay ? 'translate-x-4' : 'translate-x-1'
              ]"
            ></span>
          </span>
        </button>
        <!-- Print Button -->
        <button
          @click="printPage"
          class="flex h-12 px-4 items-center justify-center rounded-md bg-emerald-600 text-white shadow-lg transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          aria-label="Print"
        >
          <span class="text-sm font-medium">Print</span>
        </button>
        <!-- Drawer Toggle -->
        <button
          @click="drawerOpen = !drawerOpen"
          class="flex h-12 w-12 items-center justify-center rounded-md bg-blue-600 text-white shadow-lg transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          :aria-label="drawerOpen ? 'Close configuration' : 'Open configuration'"
        >
          {{ drawerOpen ? '✕' : '☰' }}
        </button>
      </div>

      <!-- Header -->
      <header class="px-6 py-8 md:px-10 print-hidden">
        <h1 class="text-3xl font-bold text-gray-800">
          Staff paper creator
          <span class="ml-2 text-sm font-normal text-gray-500">v{{ version }}</span>
        </h1>
        <p class="mt-2 text-gray-600">Configure printable staff paper tailored to your needs.</p>
      </header>

      <!-- Canvas Section -->
      <section class="px-6 md:px-10">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600 print-hidden">
        <span>Paper: {{ selectedPaperSize }} ({{ displayPaperSize }})</span>
        <span>Staves: {{ staffCountText }}</span>
      </div>
      <div id="staff-container" class="flex justify-center overflow-x-auto">
        <div
          ref="containerRef"
          id="canvas-container"
          class="inline-block border-2 border-gray-200 bg-white p-4"
          :style="{
            maxHeight: `calc(100vh - ${HEADER_OFFSET}px)`,
            overflowY: 'hidden'
          }"
        >
          <canvas
            id="staff-canvas"
            ref="canvasRef"
            :style="{
              width: canvasDisplayWidth + 'px',
              height: canvasDisplayHeight + 'px'
            }"
          ></canvas>
        </div>
      </div>
    </section>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch, onMounted, onUnmounted } from 'vue'
import { Renderer, Stave, Barline } from 'vexflow'
import { PAPER_SIZES, calculatePaperDimensions, calculateStaffConfig } from './js/paperUtils.js'
import packageJson from '../package.json'

const version = packageJson.version
const DPI = 150

// Layout constants
const HEADER_OFFSET = 180 // pixels for header + info bar + padding

// VexFlow renderer instance for proper cleanup
let vexflowRenderer = null

// Dynamic print style injection
let printStyleElement = null

const updatePrintStyles = () => {
  // Remove existing style element if present
  if (printStyleElement && printStyleElement.parentNode) {
    printStyleElement.parentNode.removeChild(printStyleElement)
  }

  // Create new style element
  printStyleElement = document.createElement('style')
  printStyleElement.setAttribute('media', 'print')
  printStyleElement.textContent = `
    @page {
      size: ${selectedPaperSize.value} ${selectedOrientation.value};
      margin: 0;
    }
  `
  document.head.appendChild(printStyleElement)
}

const paperSizeOptions = Object.entries(PAPER_SIZES).map(([value, dimensions]) => ({
  value,
  label: `${value} (${dimensions.width} × ${dimensions.height} mm)`
}))

const orientationOptions = [
  { value: 'portrait', label: 'Portrait' },
  { value: 'landscape', label: 'Landscape' }
]

const staffPresetOptions = Object.freeze([4, 7, 10, 13, 16, 19, 22, 24])

// UI state
const drawerOpen = ref(true) // Side drawer open by default

const selectedPaperSize = ref('A4')
const selectedOrientation = ref('portrait')
const selectedStaffOption = ref(String(staffPresetOptions[0]))
const customStaffCountInput = ref('')
const showBarlines = ref(false)
const verticalAlignment = ref('top') // 'spread' or 'top'
const interStaveSpacing = ref(-1) // -1 = auto (calculated based on vertical alignment), 0+ = manual spacing in pixels
const showDebugOverlay = ref(false) // Debug visualization toggle
const spatiumValue = ref(10) // Default VexFlow spacing (Tables.STAVE_LINE_DISTANCE) - distance between lines within a staff
const spaceAboveStaffLn = ref(4) // VexFlow default: 4 line-units of "headroom" above the top staff line (for ledger lines, stems, etc.)
const spaceBelowStaffLn = ref(4) // VexFlow default: 4 line-units of space below the bottom staff line (for ledger lines, lyrics, etc.)
const marginTop = ref(50)
const marginRight = ref(50)
const marginBottom = ref(50)
const marginLeft = ref(50)

const canvasRef = ref(null)
const containerRef = ref(null)

// Container sizing state
const canvasDisplayWidth = ref(0)
const canvasDisplayHeight = ref(0)

// Hold-to-increment functionality
let holdIntervalId = null
let holdTimeoutId = null

const startHoldIncrement = (callback, initialDelay = 500, repeatInterval = 100) => {
  // Execute once immediately on click
  callback()

  // Wait for initialDelay before starting auto-repeat
  holdTimeoutId = setTimeout(() => {
    holdIntervalId = setInterval(callback, repeatInterval)
  }, initialDelay)
}

const stopHoldIncrement = () => {
  if (holdTimeoutId) {
    clearTimeout(holdTimeoutId)
    holdTimeoutId = null
  }
  if (holdIntervalId) {
    clearInterval(holdIntervalId)
    holdIntervalId = null
  }
}

// Debounce utility for resize handler
const debounce = (func, wait) => {
  let timeoutId = null
  return (...args) => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    timeoutId = setTimeout(() => {
      func.apply(null, args)
      timeoutId = null
    }, wait)
  }
}

// Debounced resize handler (200ms delay)
const RESIZE_DEBOUNCE_MS = 200
const handleWindowResize = debounce(() => {
  calculateContainerSize()
}, RESIZE_DEBOUNCE_MS)

const paperDimensions = computed(() =>
  calculatePaperDimensions(selectedPaperSize.value, DPI, selectedOrientation.value)
)

const staffCount = computed(() => {
  if (selectedStaffOption.value === 'custom') {
    const parsed = parseInt(customStaffCountInput.value, 10)
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 200) {
      return parsed
    }
    return null
  }
  return parseInt(selectedStaffOption.value, 10)
})

const hasValidStaffCount = computed(() => typeof staffCount.value === 'number' && staffCount.value > 0)

const displayPaperSize = computed(() => {
  const dimensions = PAPER_SIZES[selectedPaperSize.value]
  if (!dimensions) return ''
  const { width, height } = selectedOrientation.value === 'landscape'
    ? { width: dimensions.height, height: dimensions.width }
    : dimensions
  return `${width} × ${height} mm`
})

const staffCountText = computed(() => {
  if (!hasValidStaffCount.value) return '—'
  return `${staffCount.value} staves`
})

/**
 * Completely reset canvas and VexFlow state
 * Destroys existing renderer and clears all canvas state
 */
const resetCanvasState = () => {
  const canvas = canvasRef.value
  if (!canvas) return

  // Destroy existing VexFlow renderer reference
  vexflowRenderer = null

  // Get canvas 2D context
  const ctx = canvas.getContext('2d')
  if (ctx) {
    // Reset any transformations
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    // Clear the entire canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  // Reset canvas dimensions to force browser to reallocate
  // This ensures no stale buffer data persists
  canvas.width = 0
  canvas.height = 0
}

/**
 * Calculate the display size for the canvas container
 * Canvas renders at full resolution but displays scaled to fit viewport
 * The canvas should always be fully visible (scaled down if necessary)
 */
const calculateContainerSize = (caller = 'unknown') => {
  const dimensions = paperDimensions.value

  // Calculate available viewport space
  const drawerWidth = drawerOpen.value ? 400 : 0
  const horizontalPadding = 120 // padding on sides + container padding/border (increased)
  const verticalPadding = 60 // additional vertical padding for container border/padding (increased)
  const availableWidth = Math.max(200, window.innerWidth - drawerWidth - horizontalPadding)
  const availableHeight = Math.max(200, window.innerHeight - HEADER_OFFSET - verticalPadding)

  // Calculate scale factors to fit within available space
  const scaleByWidth = availableWidth / dimensions.width
  const scaleByHeight = availableHeight / dimensions.height

  // Use the smaller scale to ensure canvas fits in both dimensions
  // Always scale to fit - remove the cap at 1 so it always fits viewport
  const scale = Math.min(scaleByWidth, scaleByHeight)

  const targetWidth = dimensions.width * scale
  const targetHeight = dimensions.height * scale

  // Ensure minimum sizes
  const newDisplayWidth = Math.max(100, targetWidth)
  const newDisplayHeight = Math.max(100, targetHeight)
  
  console.log(`%c[calculateContainerSize] Called by: ${caller}`, 'color: blue; font-weight: bold')
  console.log('  Window:', { innerWidth: window.innerWidth, innerHeight: window.innerHeight })
  console.log('  Drawer:', { open: drawerOpen.value, width: drawerWidth })
  console.log('  Available:', { width: availableWidth, height: availableHeight })
  console.log('  Paper dimensions:', { width: dimensions.width, height: dimensions.height })
  console.log('  Scale factors:', { byWidth: scaleByWidth.toFixed(4), byHeight: scaleByHeight.toFixed(4), chosen: scale.toFixed(4) })
  console.log('  Previous display:', { width: canvasDisplayWidth.value, height: canvasDisplayHeight.value })
  console.log('  New display:', { width: newDisplayWidth.toFixed(2), height: newDisplayHeight.toFixed(2) })
  
  canvasDisplayWidth.value = newDisplayWidth
  canvasDisplayHeight.value = newDisplayHeight
  
  // Check if canvas element exists and log its current state
  const canvas = canvasRef.value
  if (canvas) {
    console.log('  Canvas element state:', {
      'canvas.width (buffer)': canvas.width,
      'canvas.height (buffer)': canvas.height,
      'style.width': canvas.style.width,
      'style.height': canvas.style.height
    })
  } else {
    console.warn('  Canvas element not yet available')
  }
}

const drawStaves = () => {
  const canvas = canvasRef.value
  if (!canvas) return

  const count = staffCount.value
  if (!count) {
    resetCanvasState()
    return
  }

  // STEP 1: Complete reset of previous state
  resetCanvasState()

  // STEP 2: Set new canvas dimensions from paper size
  const dimensions = paperDimensions.value
  canvas.width = dimensions.width
  canvas.height = dimensions.height

  // STEP 3: Fresh 2D context operations
  const twoDContext = canvas.getContext('2d')

  // Fill white background
  twoDContext.fillStyle = '#ffffff'
  twoDContext.fillRect(0, 0, dimensions.width, dimensions.height)

  // Draw page border
  twoDContext.strokeStyle = '#e5e7eb'
  twoDContext.lineWidth = 2
  twoDContext.strokeRect(0, 0, dimensions.width, dimensions.height)

  // STEP 4: Calculate staff configuration fresh
  const config = calculateStaffConfig(
    dimensions,
    count,
    spatiumValue.value,
    {
      top: marginTop.value,
      right: marginRight.value,
      bottom: marginBottom.value,
      left: marginLeft.value
    },
    verticalAlignment.value,
    spaceAboveStaffLn.value,  // VexFlow's spaceAboveStaffLn
    spaceBelowStaffLn.value,  // VexFlow's spaceBelowStaffLn
    interStaveSpacing.value   // Manual inter-stave gap (0 = auto)
  )

  // STEP 5: Create fresh VexFlow renderer and draw staves
  vexflowRenderer = new Renderer(canvas, Renderer.Backends.CANVAS)
  vexflowRenderer.resize(dimensions.width, dimensions.height)
  const context = vexflowRenderer.getContext()

  // Store staff Y positions for debug overlay
  const staffPositions = []

  for (let index = 0; index < config.staffCount; index += 1) {
    // Position staves using the FULL bounding box height (includes above/below padding)
    const y = config.marginTop + config.topSpacing + index * (config.fullStaffHeight + config.staffGap)
    staffPositions.push(y)

    const stave = new Stave(config.marginLeft, y, config.staffWidth, {
      spacingBetweenLinesPx: spatiumValue.value,
      spaceAboveStaffLn: config.spaceAboveLn,  // Pass VexFlow padding option
      spaceBelowStaffLn: config.spaceBelowLn   // Pass VexFlow padding option
    })

    // Set barline visibility based on toggle
    if (!showBarlines.value) {
      stave.setBegBarType(Barline.type.NONE)
      stave.setEndBarType(Barline.type.NONE)
    }

    stave.setContext(context).draw()
  }

  // STEP 6: Draw debug overlay AFTER VexFlow renders (so it appears on top)
  if (showDebugOverlay.value) {
    // Draw margin guide lines (red, 25% opaque dashed lines)
    twoDContext.strokeStyle = 'rgba(255, 0, 0, 0.25)'
    twoDContext.lineWidth = 2
    twoDContext.setLineDash([10, 5])

    // Top margin line (horizontal)
    twoDContext.beginPath()
    twoDContext.moveTo(0, config.marginTop)
    twoDContext.lineTo(dimensions.width, config.marginTop)
    twoDContext.stroke()

    // Bottom margin line (horizontal)
    twoDContext.beginPath()
    twoDContext.moveTo(0, dimensions.height - config.marginBottom)
    twoDContext.lineTo(dimensions.width, dimensions.height - config.marginBottom)
    twoDContext.stroke()

    // Left margin line (vertical)
    twoDContext.beginPath()
    twoDContext.moveTo(config.marginLeft, 0)
    twoDContext.lineTo(config.marginLeft, dimensions.height)
    twoDContext.stroke()

    // Right margin line (vertical)
    twoDContext.beginPath()
    twoDContext.moveTo(dimensions.width - config.marginRight, 0)
    twoDContext.lineTo(dimensions.width - config.marginRight, dimensions.height)
    twoDContext.stroke()

    twoDContext.setLineDash([]) // reset to solid line

    // Draw staff bounding boxes and numbers
    for (let index = 0; index < staffPositions.length; index += 1) {
      const y = staffPositions[index]

      // VexFlow's FULL bounding box (orange, includes above/below padding areas)
      // This shows the complete space VexFlow reserves for each staff
      twoDContext.strokeStyle = 'rgba(255, 165, 0, 0.35)'
      twoDContext.lineWidth = 2
      twoDContext.setLineDash([4, 4])
      twoDContext.strokeRect(
        config.marginLeft,
        y,
        config.staffWidth,
        config.fullStaffHeight
      )
      twoDContext.setLineDash([])

      // The 5-line staff area ONLY (blue, solid)
      // This is the actual visible staff lines area within VexFlow's bounding box
      // Offset by spaceAbovePx from the top of the bounding box
      twoDContext.strokeStyle = 'rgba(0, 100, 255, 0.5)'
      twoDContext.lineWidth = 1
      twoDContext.strokeRect(
        config.marginLeft,
        y + config.spaceAbovePx,  // Offset by the "headroom" space above
        config.staffWidth,
        config.staffHeight        // Just the 5 lines (4 spaces)
      )

      // Draw horizontal line showing where VexFlow's TOP LINE actually renders
      // VexFlow draws the first line at y + spaceAbovePx
      twoDContext.strokeStyle = 'rgba(0, 180, 0, 0.6)'
      twoDContext.lineWidth = 1
      twoDContext.beginPath()
      twoDContext.moveTo(config.marginLeft - 10, y + config.spaceAbovePx)
      twoDContext.lineTo(config.marginLeft + 20, y + config.spaceAbovePx)
      twoDContext.stroke()

      // Staff number: sits on the actual TOP LINE of the 5-line staff
      // Position 1.5rem (24px) to the left of the staff
      const leftOffset = 24
      twoDContext.fillStyle = 'rgba(255, 0, 0, 0.7)'
      twoDContext.font = 'bold 16px sans-serif'
      twoDContext.textAlign = 'right'
      twoDContext.textBaseline = 'alphabetic'
      twoDContext.fillText(
        String(index + 1),
        config.marginLeft - leftOffset,
        y + config.spaceAbovePx  // Text sits on the actual top line, not the bounding box top
      )
    }

    // Log calculated values for debugging
    console.log('Staff config:', {
      usableHeight: dimensions.height - config.marginTop - config.marginBottom,
      totalStavesHeight: config.staffCount * config.fullStaffHeight,
      totalGapsHeight: (config.staffCount - 1) * config.staffGap,
      totalContentHeight: config.staffCount * config.fullStaffHeight + (config.staffCount - 1) * config.staffGap,
      lastStaffBottom: config.marginTop + (config.staffCount - 1) * (config.fullStaffHeight + config.staffGap) + config.fullStaffHeight,
      bottomMarginLine: dimensions.height - config.marginBottom,
      staffHeight: config.staffHeight,
      fullStaffHeight: config.fullStaffHeight,
      spaceAbovePx: config.spaceAbovePx,
      spaceBelowPx: config.spaceBelowPx,
      staffGap: config.staffGap
    })
  }
  
  // FIX: VexFlow's resize() overwrites the canvas style with full resolution values.
  // We must manually re-apply the correct display dimensions after VexFlow is done.
  if (canvas && canvasDisplayWidth.value > 0 && canvasDisplayHeight.value > 0) {
    canvas.style.width = canvasDisplayWidth.value + 'px'
    canvas.style.height = canvasDisplayHeight.value + 'px'
    console.log('%c[drawStaves] Applied display size fix:', 'color: red; font-weight: bold', {
      width: canvasDisplayWidth.value,
      height: canvasDisplayHeight.value
    })
  }
}

const renderStaffPaper = async () => {
  console.log('%c[renderStaffPaper] START', 'color: green; font-weight: bold')
  console.log('  Waiting for nextTick...')
  await nextTick()
  console.log('  nextTick resolved, calling drawStaves...')
  drawStaves()
  console.log('  drawStaves complete')
  
  // Check canvas state after drawStaves
  const canvas = canvasRef.value
  if (canvas) {
    console.log('  Canvas after drawStaves:', {
      'canvas.width': canvas.width,
      'canvas.height': canvas.height,
      'style.width': canvas.style.width,
      'style.height': canvas.style.height
    })
  }
  
  // Recalculate display size after canvas buffer is set up
  // This ensures CSS dimensions are applied after direct canvas manipulation
  calculateContainerSize('renderStaffPaper-after-draw')
  
  // Force Vue to flush the style updates to the DOM
  console.log('  Waiting for second nextTick...')
  await nextTick()
  
  // Check final canvas state
  if (canvas) {
    console.log('  Canvas FINAL state:', {
      'canvas.width': canvas.width,
      'canvas.height': canvas.height,
      'style.width': canvas.style.width,
      'style.height': canvas.style.height
    })
  }
  console.log('%c[renderStaffPaper] END', 'color: green; font-weight: bold')
}

const handlePresetChange = (event) => {
  if (event.target.value !== 'custom') {
    customStaffCountInput.value = ''
  }
  renderStaffPaper()
}

const printPage = () => {
  window.print()
}

// Watch for staff rendering updates - recalculate container size first, then render
// Note: immediate is false - initial render happens in onMounted after DOM is ready
watch(
  [
    selectedPaperSize,
    selectedOrientation,
    staffCount,
    showBarlines,
    verticalAlignment,
    interStaveSpacing,
    spatiumValue,
    spaceAboveStaffLn,
    spaceBelowStaffLn,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    showDebugOverlay
  ],
  async () => {
    // Recalculate container sizing first (may change with paper/orientation)
    calculateContainerSize()
    // Then perform full re-render
    await renderStaffPaper()
  }
)

// Watch for print style updates when paper size or orientation changes
watch([selectedPaperSize, selectedOrientation], () => {
  if (printStyleElement) {
    updatePrintStyles()
  }
})

// Watch drawer state for container size recalculation
watch(drawerOpen, () => {
  console.log('%c[watch:drawerOpen] Drawer toggled', 'color: orange; font-weight: bold')
  calculateContainerSize('drawerOpen-watcher')
})

// Lifecycle hooks
onMounted(async () => {
  console.log('%c[onMounted] START', 'color: purple; font-weight: bold')
  updatePrintStyles()
  
  // Calculate container size and render after DOM is ready
  console.log('  Calling initial calculateContainerSize...')
  calculateContainerSize('onMounted-initial')
  
  console.log('  Calling renderStaffPaper...')
  await renderStaffPaper()
  
  console.log('  Adding resize listener')
  window.addEventListener('resize', handleWindowResize)
  console.log('%c[onMounted] END', 'color: purple; font-weight: bold')
})

onUnmounted(() => {
  if (printStyleElement && printStyleElement.parentNode) {
    printStyleElement.parentNode.removeChild(printStyleElement)
  }
  window.removeEventListener('resize', handleWindowResize)
  stopHoldIncrement()
})
</script>


