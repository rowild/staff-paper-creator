<template>
  <div class="min-h-screen bg-gray-50 flex print-hidden">
    <!-- Side Drawer (Right Side) -->
    <aside
      :class="[
        'fixed right-0 top-0 h-full bg-white shadow-lg transition-transform duration-300 z-40 overflow-y-auto',
        drawerOpen ? 'translate-x-0' : 'translate-x-full'
      ]"
      style="width: 400px;"
    >
      <div class="p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-bold text-gray-800">Configuration</h2>
          <button
            @click="drawerOpen = false"
            class="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-gray-700 transition-colors hover:bg-gray-300"
            aria-label="Close drawer"
          >
            ✕
          </button>
        </div>

        <!-- Configuration content -->
        <div id="configuration-panel" class="flex flex-col gap-6">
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
          <p class="text-sm text-gray-500">{{ displayPaperSize }}</p>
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
              class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:max-w-xs"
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
        <div class="rounded-lg border border-gray-200 p-4">
          <div class="flex items-center justify-between">
            <div>
              <label class="text-sm font-medium text-gray-700">Barlines</label>
              <p class="text-xs text-gray-500 mt-1">{{ showBarlines ? 'Show' : 'Hide' }} vertical lines at staff ends</p>
            </div>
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
        </div>

        <!-- Vertical Alignment Control -->
        <div class="rounded-lg border border-gray-200 p-4">
          <div class="flex items-center justify-between">
            <div>
              <label class="text-sm font-medium text-gray-700">Vertical alignment</label>
              <p class="text-xs text-gray-500 mt-1">
                {{ verticalAlignment === 'spread' ? 'Staves distributed across full page height' : 'Staves start at top margin with fixed spacing' }}
              </p>
            </div>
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
        </div>

        <!-- Staff Line Spacing Control -->
        <div class="rounded-lg border border-gray-200 p-4">
          <div class="flex items-center justify-between">
            <div>
              <label class="text-sm font-medium text-gray-700">Staff line spacing (spatium)</label>
              <p class="text-xs text-gray-500 mt-1">Distance between the 5 lines within each staff</p>
            </div>
            <div class="flex items-center gap-2">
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
              <span class="min-w-[3rem] text-center text-sm font-medium text-gray-700">{{ spatiumValue }}px</span>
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

      <div class="flex flex-col gap-3">
        <button
          type="button"
          class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          :disabled="selectedStaffOption === 'custom' && !hasValidStaffCount"
          :class="{ 'opacity-60 cursor-not-allowed': selectedStaffOption === 'custom' && !hasValidStaffCount }"
          @click="renderStaffPaper"
        >
          Generate
        </button>
        </div>
        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <main class="flex-1 transition-all duration-300" :style="{ marginRight: drawerOpen ? '400px' : '0' }">
      <!-- Toggle Buttons (Top Right) -->
      <div class="fixed right-4 top-4 z-30 flex gap-2">
        <button
          @click="printPage"
          class="flex h-12 px-4 items-center justify-center rounded-md bg-emerald-600 text-white shadow-lg transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          aria-label="Print"
        >
          <span class="text-sm font-medium">Print</span>
        </button>
        <button
          @click="drawerOpen = !drawerOpen"
          class="flex h-12 w-12 items-center justify-center rounded-md bg-blue-600 text-white shadow-lg transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          :aria-label="drawerOpen ? 'Close configuration' : 'Open configuration'"
        >
          {{ drawerOpen ? '✕' : '☰' }}
        </button>
      </div>

      <!-- Header -->
      <header class="px-6 py-8 md:px-10">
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
      <div id="staff-container" class="flex justify-center">
        <div
          id="canvas-container"
          class="inline-block border-2 border-gray-200 bg-white p-4"
        >
          <canvas
            id="staff-canvas"
            ref="canvasRef"
            class="h-auto max-w-full"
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

onMounted(() => {
  updatePrintStyles()
})

onUnmounted(() => {
  if (printStyleElement && printStyleElement.parentNode) {
    printStyleElement.parentNode.removeChild(printStyleElement)
  }
})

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
const showBarlines = ref(true)
const verticalAlignment = ref('spread') // 'spread' or 'top'
const spatiumValue = ref(10) // Default VexFlow spacing (Tables.STAVE_LINE_DISTANCE) - distance between lines within a staff
const marginTop = ref(50)
const marginRight = ref(50)
const marginBottom = ref(50)
const marginLeft = ref(50)

const canvasRef = ref(null)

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

const clearCanvas = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const context = canvas.getContext('2d')
  if (context) {
    context.clearRect(0, 0, canvas.width, canvas.height)
  }
}

const drawStaves = () => {
  const canvas = canvasRef.value
  if (!canvas) return

  const count = staffCount.value
  if (!count) {
    clearCanvas()
    return
  }

  const dimensions = paperDimensions.value
  canvas.width = dimensions.width
  canvas.height = dimensions.height

  const twoDContext = canvas.getContext('2d')
  twoDContext.clearRect(0, 0, dimensions.width, dimensions.height)
  twoDContext.fillStyle = '#ffffff'
  twoDContext.fillRect(0, 0, dimensions.width, dimensions.height)

  // Draw page border
  twoDContext.strokeStyle = '#e5e7eb'
  twoDContext.lineWidth = 2
  twoDContext.strokeRect(0, 0, dimensions.width, dimensions.height)

  // Calculate staff configuration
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
    verticalAlignment.value
  )

  // Draw margin guides (dashed blue rectangle showing the content area)
  twoDContext.strokeStyle = '#93c5fd' // light blue
  twoDContext.lineWidth = 1
  twoDContext.setLineDash([5, 5]) // dashed line
  twoDContext.strokeRect(
    config.marginLeft,
    config.marginTop,
    dimensions.width - config.marginLeft - config.marginRight,
    dimensions.height - config.marginTop - config.marginBottom
  )
  twoDContext.setLineDash([]) // reset to solid line

  const renderer = new Renderer(canvas, Renderer.Backends.CANVAS)
  renderer.resize(dimensions.width, dimensions.height)
  const context = renderer.getContext()

  for (let index = 0; index < config.staffCount; index += 1) {
    const y = config.marginTop + config.topSpacing + index * (config.staffHeight + config.staffGap)
    const stave = new Stave(config.marginLeft, y, config.staffWidth, {
      spacingBetweenLinesPx: spatiumValue.value
    })

    // Set barline visibility based on toggle
    if (!showBarlines.value) {
      stave.setBegBarType(Barline.type.NONE)
      stave.setEndBarType(Barline.type.NONE)
    }

    stave.setContext(context).draw()
  }
}

const renderStaffPaper = async () => {
  await nextTick()
  drawStaves()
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

// Watch for staff rendering updates
watch([selectedPaperSize, selectedOrientation, staffCount, showBarlines, verticalAlignment, spatiumValue, marginTop, marginRight, marginBottom, marginLeft], renderStaffPaper, { immediate: true })

// Watch for print style updates when paper size or orientation changes
watch([selectedPaperSize, selectedOrientation], () => {
  if (printStyleElement) {
    updatePrintStyles()
  }
})
</script>


