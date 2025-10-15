<template>
  <div class="min-h-screen bg-gray-50 px-6 py-8 md:px-10">
    <header class="mx-auto mb-8 max-w-5xl print-hidden">
      <h1 class="text-3xl font-bold text-gray-800">Staff paper creator</h1>
      <p class="mt-2 text-gray-600">Configure printable staff paper tailored to your needs.</p>
    </header>

    <section
      id="configuration-panel"
      class="mx-auto mb-8 max-w-5xl rounded-lg bg-white p-6 shadow-md print-hidden"
    >
      <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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

        <div class="flex flex-col gap-2 lg:col-span-2">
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
      </div>

      <div class="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          :disabled="selectedStaffOption === 'custom' && !hasValidStaffCount"
          :class="{ 'opacity-60 cursor-not-allowed': selectedStaffOption === 'custom' && !hasValidStaffCount }"
          @click="renderStaffPaper"
        >
          Generate
        </button>
        <button
          type="button"
          class="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          @click="printPage"
        >
          Print
        </button>
      </div>
    </section>

    <section class="mx-auto max-w-5xl rounded-lg bg-white p-6 shadow-md">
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
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import VexFlow from 'vexflow'
import { PAPER_SIZES, calculatePaperDimensions, calculateStaffConfig } from './js/paperUtils.js'

const DPI = 150

const paperSizeOptions = Object.entries(PAPER_SIZES).map(([value, dimensions]) => ({
  value,
  label: `${value} (${dimensions.width} × ${dimensions.height} mm)`
}))

const orientationOptions = [
  { value: 'portrait', label: 'Portrait' },
  { value: 'landscape', label: 'Landscape' }
]

const staffPresetOptions = Object.freeze([4, 7, 10, 13, 16, 19, 22, 24])

const selectedPaperSize = ref('A4')
const selectedOrientation = ref('portrait')
const selectedStaffOption = ref(String(staffPresetOptions[0]))
const customStaffCountInput = ref('')

const canvasRef = ref(null)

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
  twoDContext.strokeStyle = '#e5e7eb'
  twoDContext.lineWidth = 2
  twoDContext.strokeRect(0, 0, dimensions.width, dimensions.height)

  const VF = VexFlow
  const renderer = new VF.Renderer(canvas, VF.Renderer.Backends.CANVAS)
  renderer.resize(dimensions.width, dimensions.height)
  const context = renderer.getContext()

  const config = calculateStaffConfig(dimensions, count)

  for (let index = 0; index < config.staffCount; index += 1) {
    const y = config.margin + config.topSpacing + index * (config.staffHeight + config.staffGap)
    const stave = new VF.Stave(config.margin, y, config.staffWidth, {
      spacing_between_lines_px: config.spacingBetweenLines
    })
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

watch([selectedPaperSize, selectedOrientation, staffCount], renderStaffPaper, { immediate: true })
</script>
