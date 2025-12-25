<template>
  <div class="min-h-screen bg-gray-50 flex">
    <!-- Side Drawer with Button Ribbon -->
    <BaseSidebar
      :is-open="drawerOpen"
      :current-mode="sidebarMode"
      :modes="sidebarModes"
      @mode-change="handleSidebarModeChange"
    >
      <!-- BRACKETS MODE SIDEBAR -->
      <BracketsSidebar
        v-if="isBracketsMode"
        :groups="groups"
        :is-selecting-end="isSelectingEnd"
        :current-bracket-type="currentBracketType"

        @delete-group="deleteGroup"
        @update:current-bracket-type="handleBracketTypeChange"
        @hover-group="handleHoverGroupFromSidebar"
        @update-group="handleUpdateGroup"
      />

      <!-- CONFIG MODE SIDEBAR -->
      <div v-else class="p-6">
        <div class="flex items-center justify-between gap-2 mb-6">
          <h2 class="text-xl font-bold text-gray-800">Configuration</h2>
        </div>

        <!-- Configuration content -->
        <div id="configuration-panel" class="flex flex-col gap-4">

        <!-- PAGE SETTINGS Accordion -->
        <div>
          <!-- Accordion Header -->
          <button
            type="button"
            @click="pageSettingsAccordionOpen = !pageSettingsAccordionOpen"
            class="w-full flex items-center justify-between text-left py-2 px-3 bg-gray-100 rounded"
          >
            <span class="text-sm font-medium text-gray-700">Page Settings</span>
            <svg
              :class="['w-4 h-4 transition-transform', pageSettingsAccordionOpen ? 'rotate-180' : '']"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <!-- Accordion Content -->
          <div v-show="pageSettingsAccordionOpen" class="mt-3 flex flex-col gap-3 px-1">
            <!-- Paper Size -->
            <div class="flex items-center gap-2">
              <span class="text-xs text-gray-600 w-1/3">Paper size</span>
              <select
                id="paper-size"
                v-model="selectedPaperSize"
                class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option v-for="size in paperSizeOptions" :key="size.value" :value="size.value">
                  {{ size.label }}
                </option>
              </select>
            </div>

            <!-- Orientation -->
            <div class="flex items-center gap-2">
              <span class="text-xs text-gray-600 w-1/3">Orientation</span>
              <select
                id="orientation"
                v-model="selectedOrientation"
                class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option v-for="option in orientationOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </option>
              </select>
            </div>

            <!-- Page Margins -->
            <div>
              <p class="text-xs text-gray-600 mb-2">Page margins</p>
              <div class="grid grid-cols-3 gap-3">
                <!-- Top margin (centered in top row) -->
                <div class="col-start-2 flex flex-col items-center gap-1">
                  <div class="flex items-center gap-1">
                    <button
                      type="button"
                      @mousedown="startHoldIncrement(() => marginTop = Math.max(0, marginTop - 10))"
                      @mouseup="stopHoldIncrement"
                      @mouseleave="stopHoldIncrement"
                      class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                      :disabled="marginTop <= 0"
                      :class="{ 'opacity-50 cursor-not-allowed': marginTop <= 0 }"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      v-model.number="marginTop"
                      min="0"
                      class="w-12 rounded-md border border-gray-300 px-1 py-0.5 text-center text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      @mousedown="startHoldIncrement(() => marginTop = marginTop + 10)"
                      @mouseup="stopHoldIncrement"
                      @mouseleave="stopHoldIncrement"
                      class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                    >
                      +
                    </button>
                  </div>
                  <div class="flex items-center gap-1">
                    <span class="text-sm">↑</span>
                    <span class="text-xs text-gray-500">Top</span>
                  </div>
                </div>

                <!-- Left and Right margins (middle row) -->
                <div class="col-start-1 flex items-center justify-end">
                  <div class="flex flex-col items-center gap-1">
                    <div class="flex items-center gap-1">
                      <span class="text-sm">←</span>
                      <span class="text-xs text-gray-500">Left</span>
                    </div>
                    <div class="flex items-center gap-1">
                      <button
                        type="button"
                        @mousedown="startHoldIncrement(() => marginLeft = Math.max(0, marginLeft - 10))"
                        @mouseup="stopHoldIncrement"
                        @mouseleave="stopHoldIncrement"
                        class="flex h-5 w-5 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                        :disabled="marginLeft <= 0"
                        :class="{ 'opacity-50 cursor-not-allowed': marginLeft <= 0 }"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        v-model.number="marginLeft"
                        min="0"
                        class="w-10 rounded border border-gray-300 px-1 py-0.5 text-center text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        @mousedown="startHoldIncrement(() => marginLeft = marginLeft + 10)"
                        @mouseup="stopHoldIncrement"
                        @mouseleave="stopHoldIncrement"
                        class="flex h-5 w-5 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div class="col-start-3 flex items-center justify-start">
                  <div class="flex flex-col items-center gap-1">
                    <div class="flex items-center gap-1">
                      <span class="text-xs text-gray-500">Right</span>
                      <span class="text-sm">→</span>
                    </div>
                    <div class="flex items-center gap-1">
                      <button
                        type="button"
                        @mousedown="startHoldIncrement(() => marginRight = Math.max(0, marginRight - 10))"
                        @mouseup="stopHoldIncrement"
                        @mouseleave="stopHoldIncrement"
                        class="flex h-5 w-5 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                        :disabled="marginRight <= 0"
                        :class="{ 'opacity-50 cursor-not-allowed': marginRight <= 0 }"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        v-model.number="marginRight"
                        min="0"
                        class="w-10 rounded border border-gray-300 px-1 py-0.5 text-center text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        @mousedown="startHoldIncrement(() => marginRight = marginRight + 10)"
                        @mouseup="stopHoldIncrement"
                        @mouseleave="stopHoldIncrement"
                        class="flex h-5 w-5 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Bottom margin (centered in bottom row) -->
                <div class="col-start-2 flex flex-col items-center gap-1">
                  <div class="flex items-center gap-1">
                    <span class="text-sm">↓</span>
                    <span class="text-xs text-gray-500">Bottom</span>
                  </div>
                  <div class="flex items-center gap-1">
                    <button
                      type="button"
                      @mousedown="startHoldIncrement(() => marginBottom = Math.max(0, marginBottom - 10))"
                      @mouseup="stopHoldIncrement"
                      @mouseleave="stopHoldIncrement"
                      class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                      :disabled="marginBottom <= 0"
                      :class="{ 'opacity-50 cursor-not-allowed': marginBottom <= 0 }"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      v-model.number="marginBottom"
                      min="0"
                      class="w-12 rounded-md border border-gray-300 px-1 py-0.5 text-center text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      @mousedown="startHoldIncrement(() => marginBottom = marginBottom + 10)"
                      @mouseup="stopHoldIncrement"
                      @mouseleave="stopHoldIncrement"
                      class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Systems per Page -->
            <div class="flex items-center gap-2 pt-2 border-t border-gray-200">
              <span class="text-xs text-gray-600 w-1/3">Systems per page</span>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @click="systemsPerPage = Math.max(1, systemsPerPage - 1)"
                  class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="systemsPerPage <= 1"
                  :class="{ 'opacity-50 cursor-not-allowed': systemsPerPage <= 1 }"
                >
                  −
                </button>
                <span class="w-8 text-center text-xs font-medium">{{ systemsPerPage }}</span>
                <button
                  type="button"
                  @click="systemsPerPage = Math.min(10, systemsPerPage + 1)"
                  class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="systemsPerPage >= 10"
                  :class="{ 'opacity-50 cursor-not-allowed': systemsPerPage >= 10 }"
                >
                  +
                </button>
              </div>
            </div>

            <!-- Space between Systems (only shown when > 1 system) -->
            <div v-if="systemsPerPage > 1" class="flex items-center gap-2">
              <span class="text-xs text-gray-600 w-1/3">System spacing</span>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => systemSpacing = Math.max(0, systemSpacing - 10))"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="systemSpacing <= 0"
                  :class="{ 'opacity-50 cursor-not-allowed': systemSpacing <= 0 }"
                >
                  −
                </button>
                <input
                  type="number"
                  v-model.number="systemSpacing"
                  min="0"
                  class="w-12 rounded-md border border-gray-300 px-1 py-0.5 text-center text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => systemSpacing = systemSpacing + 10)"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                >
                  +
                </button>
                <span class="text-xs text-gray-500">px</span>
              </div>
            </div>
          </div>
        </div>

        <!-- STAVES Accordion -->
        <div>
          <!-- Accordion Header -->
          <button
            type="button"
            @click="stavesAccordionOpen = !stavesAccordionOpen"
            class="w-full flex items-center justify-between text-left py-2 px-3 bg-gray-100 rounded"
          >
            <span class="text-sm font-medium text-gray-700">Staves</span>
            <svg
              :class="['w-4 h-4 transition-transform', stavesAccordionOpen ? 'rotate-180' : '']"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <!-- Accordion Content -->
          <div v-show="stavesAccordionOpen" class="mt-3 flex flex-col gap-3 px-1">
            <!-- Staves per page -->
            <div class="flex flex-col gap-1">
              <div class="flex items-center gap-2">
                <span class="text-xs text-gray-600 w-1/3">Staves per page</span>
                <select
                  id="staff-count"
                  v-model="selectedStaffOption"
                  @change="handlePresetChange"
                  class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option v-for="preset in staffPresetOptions" :key="preset" :value="String(preset)">
                    {{ preset }} staves
                  </option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div v-if="selectedStaffOption === 'custom'" class="flex items-center gap-2">
                <span class="text-xs text-gray-600 w-1/3"></span>
                <input
                  v-model="customStaffCountInput"
                  type="number"
                  min="1"
                  max="200"
                  placeholder="Enter staves"
                  class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
              </div>
              <p v-if="selectedStaffOption === 'custom' && !hasValidStaffCount" class="text-xs text-red-600">
                Enter a value between 1 and 200.
              </p>
            </div>

            <!-- Staff line spacing -->
            <div class="flex items-center justify-between">
              <span class="text-xs text-gray-600">Staff line spacing</span>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => spatiumValue = Math.max(4, spatiumValue - 1))"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="spatiumValue <= 4"
                  :class="{ 'opacity-50 cursor-not-allowed': spatiumValue <= 4 }"
                >
                  −
                </button>
                <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">{{ spatiumValue }}px</div>
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => spatiumValue = Math.min(20, spatiumValue + 1))"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="spatiumValue >= 20"
                  :class="{ 'opacity-50 cursor-not-allowed': spatiumValue >= 20 }"
                >
                  +
                </button>
              </div>
            </div>

            <!-- Space above staff -->
            <div class="flex items-center justify-between">
              <div>
                <span class="text-xs text-gray-600">Space above staff</span>
                <p class="text-xs text-gray-400">Ledger lines, stems</p>
              </div>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => spaceAboveStaffLn = Math.max(0, spaceAboveStaffLn - 1))"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="spaceAboveStaffLn <= 0"
                  :class="{ 'opacity-50 cursor-not-allowed': spaceAboveStaffLn <= 0 }"
                >
                  −
                </button>
                <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">{{ spaceAboveStaffLn }} ln</div>
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => spaceAboveStaffLn = Math.min(8, spaceAboveStaffLn + 1))"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="spaceAboveStaffLn >= 8"
                  :class="{ 'opacity-50 cursor-not-allowed': spaceAboveStaffLn >= 8 }"
                >
                  +
                </button>
              </div>
            </div>

            <!-- Space below staff -->
            <div class="flex items-center justify-between">
              <div>
                <span class="text-xs text-gray-600">Space below staff</span>
                <p class="text-xs text-gray-400">Lyrics, annotations</p>
              </div>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => spaceBelowStaffLn = Math.max(0, spaceBelowStaffLn - 1))"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="spaceBelowStaffLn <= 0"
                  :class="{ 'opacity-50 cursor-not-allowed': spaceBelowStaffLn <= 0 }"
                >
                  −
                </button>
                <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">{{ spaceBelowStaffLn }} ln</div>
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => spaceBelowStaffLn = Math.min(8, spaceBelowStaffLn + 1))"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="spaceBelowStaffLn >= 8"
                  :class="{ 'opacity-50 cursor-not-allowed': spaceBelowStaffLn >= 8 }"
                >
                  +
                </button>
              </div>
            </div>

            <!-- Space between staves -->
            <div class="flex flex-col gap-1">
              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-600">Space between staves</span>
                <div class="flex items-center gap-1">
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => interStaveSpacing = Math.max(0, interStaveSpacing - 5))"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                    :disabled="interStaveSpacing < 0 || interStaveSpacing <= 0"
                    :class="{ 'opacity-50 cursor-not-allowed': interStaveSpacing < 0 || interStaveSpacing <= 0 }"
                  >
                    −
                  </button>
                  <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">{{ interStaveSpacing < 0 ? 'auto' : interStaveSpacing + 'px' }}</div>
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => { if (interStaveSpacing < 0) interStaveSpacing = 0; interStaveSpacing = Math.min(200, interStaveSpacing + 5) })"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                    :disabled="interStaveSpacing >= 200"
                    :class="{ 'opacity-50 cursor-not-allowed': interStaveSpacing >= 200 }"
                  >
                    +
                  </button>
                </div>
              </div>
              <!-- Set to auto link - always shown -->
              <div class="flex justify-end">
                <button
                  type="button"
                  @click="interStaveSpacing = -1"
                  :class="[
                    'text-xs hover:underline',
                    interStaveSpacing < 0 ? 'text-gray-400 cursor-default' : 'text-blue-600 hover:text-blue-800'
                  ]"
                  :disabled="interStaveSpacing < 0"
                >
                  Set to auto
                </button>
              </div>
            </div>

            <!-- Vertical alignment -->
            <div class="flex items-start justify-between">
              <div>
                <span class="text-xs text-gray-600">Spread staves evenly</span>
                <p class="text-xs text-gray-400 italic leading-tight">This will set 'Space between staves' to 'auto'!</p>
              </div>
              <button
                type="button"
                @click="() => { if (verticalAlignment === 'spread') { verticalAlignment = 'top' } else { verticalAlignment = 'spread'; interStaveSpacing = -1 } }"
                :class="[
                  'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                  verticalAlignment === 'spread' ? 'bg-blue-600' : 'bg-gray-300'
                ]"
              >
                <span
                  :class="[
                    'inline-block h-3 w-3 transform rounded-full bg-white transition-transform',
                    verticalAlignment === 'spread' ? 'translate-x-5' : 'translate-x-1'
                  ]"
                ></span>
              </button>
            </div>

            <!-- Barlines -->
            <div class="flex items-center justify-between">
              <span class="text-xs text-gray-600">Barlines</span>
              <button
                type="button"
                @click="showBarlines = !showBarlines"
                :class="[
                  'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                  showBarlines ? 'bg-blue-600' : 'bg-gray-300'
                ]"
              >
                <span
                  :class="[
                    'inline-block h-3 w-3 transform rounded-full bg-white transition-transform',
                    showBarlines ? 'translate-x-5' : 'translate-x-1'
                  ]"
                ></span>
              </button>
            </div>
          </div>
        </div>

        <!-- Instrument Names Accordion -->
        <div>
          <!-- Accordion Header (grey bg, no border above) -->
          <button
            type="button"
            @click="instrumentNamesAccordionOpen = !instrumentNamesAccordionOpen"
            class="w-full flex items-center justify-between text-left py-2 px-3 bg-gray-100 rounded"
          >
            <span class="text-sm font-medium text-gray-700">Instrument Names</span>
            <svg
              :class="['w-4 h-4 transition-transform', instrumentNamesAccordionOpen ? 'rotate-180' : '']"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <!-- Accordion Content -->
          <div v-show="instrumentNamesAccordionOpen" class="mt-3 flex flex-col gap-3 px-1">
            <!-- Enable/Disable Toggle -->
            <div class="flex items-center justify-between">
              <span class="text-xs text-gray-600 w-1/3">Show names</span>
              <div class="w-2/3 flex justify-end">
                <button
                  type="button"
                  @click="showInstrumentNames = !showInstrumentNames"
                  :class="[
                    'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                    showInstrumentNames ? 'bg-blue-600' : 'bg-gray-300'
                  ]"
                >
                  <span
                    :class="[
                      'inline-block h-3 w-3 transform rounded-full bg-white transition-transform',
                      showInstrumentNames ? 'translate-x-5' : 'translate-x-1'
                    ]"
                  ></span>
                </button>
              </div>
            </div>

            <!-- Settings (only shown when enabled) -->
            <div v-if="showInstrumentNames" class="flex flex-col gap-2">
              <!-- Horizontal divider after Show names -->
              <div class="border-t border-gray-200 my-1"></div>

              <!-- FORMATTING Nested Accordion -->
              <div>
                <button
                  type="button"
                  @click="formattingAccordionOpen = !formattingAccordionOpen"
                  class="w-full flex items-center justify-between text-left py-1.5 px-2 bg-gray-50 rounded border border-gray-200"
                >
                  <span class="text-xs font-medium text-gray-600">Formatting</span>
                  <svg
                    :class="['w-3 h-3 transition-transform', formattingAccordionOpen ? 'rotate-180' : '']"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <div v-show="formattingAccordionOpen" class="mt-2 flex flex-col gap-2 pl-2">
                  <!-- Display Mode (1/3 - 2/3 layout) -->
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-gray-600 w-1/3">Display</span>
                    <select
                      v-model="nameDisplayMode"
                      class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="full">Full names</option>
                      <option value="abbreviated">Abbreviated</option>
                    </select>
                  </div>

                  <!-- Auto-indent (1/3 - 2/3) -->
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-gray-600 w-1/3">Auto-indent</span>
                    <div class="w-2/3 flex">
                      <button
                        type="button"
                        @click="autoIndentForNames = !autoIndentForNames"
                        :class="[
                          'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                          autoIndentForNames ? 'bg-blue-600' : 'bg-gray-300'
                        ]"
                      >
                        <span
                          :class="[
                            'inline-block h-3 w-3 transform rounded-full bg-white transition-transform',
                            autoIndentForNames ? 'translate-x-5' : 'translate-x-1'
                          ]"
                        ></span>
                      </button>
                    </div>
                  </div>

                  <!-- Distance (1/3 - 2/3) -->
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-gray-600 w-1/3">Distance (sp)</span>
                    <input
                      type="number"
                      v-model.number="nameDistanceSpatium"
                      min="1"
                      max="10"
                      step="0.5"
                      class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <!-- FIRST LINE Group (bordered) -->
                  <div class="border border-gray-300 rounded p-2 mt-1">
                    <p class="text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">First Line</p>
                    
                    <!-- Font (2/3) + Size + px in one row -->
                    <div class="flex items-center gap-1 mb-1">
                      <select
                        v-model="nameFontFamily"
                        class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option v-for="opt in fontFamilyOptions" :key="opt.value" :value="opt.value">
                          {{ opt.label }}
                        </option>
                      </select>
                      <span class="text-xs text-gray-500">Size</span>
                      <input
                        type="number"
                        v-model.number="nameFontSize"
                        min="8"
                        max="32"
                        class="w-12 rounded border border-gray-300 px-1 py-0.5 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <span class="text-xs text-gray-400">px</span>
                    </div>

                    <!-- Styles row -->
                    <div class="flex items-center gap-1">
                      <span class="text-xs text-gray-500 w-10">Style</span>
                      <select
                        v-model="nameFontWeight"
                        class="flex-1 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="normal">Normal</option>
                        <option value="bold">Bold</option>
                      </select>
                      <select
                        v-model="nameFontStyle"
                        class="flex-1 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="normal">Normal</option>
                        <option value="italic">Italic</option>
                      </select>
                    </div>
                  </div>

                  <!-- SECOND LINE Group (bordered) -->
                  <div class="border border-gray-300 rounded p-2">
                    <p class="text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">Second Line</p>
                    
                    <!-- Font (2/3) + Size + px in one row -->
                    <div class="flex items-center gap-1 mb-1">
                      <select
                        v-model="secondLineFontFamily"
                        class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option v-for="opt in fontFamilyOptions" :key="opt.value" :value="opt.value">
                          {{ opt.label }}
                        </option>
                      </select>
                      <span class="text-xs text-gray-500">Size</span>
                      <input
                        type="number"
                        v-model.number="secondLineFontSize"
                        min="8"
                        max="24"
                        class="w-12 rounded border border-gray-300 px-1 py-0.5 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <span class="text-xs text-gray-400">px</span>
                    </div>

                    <!-- Styles row -->
                    <div class="flex items-center gap-1 mb-2">
                      <span class="text-xs text-gray-500 w-10">Style</span>
                      <select
                        v-model="secondLineFontWeight"
                        class="flex-1 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="normal">Normal</option>
                        <option value="bold">Bold</option>
                      </select>
                      <select
                        v-model="secondLineFontStyle"
                        class="flex-1 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="normal">Normal</option>
                        <option value="italic">Italic</option>
                      </select>
                    </div>

                    <!-- Info text (italic) -->
                    <p class="text-xs text-gray-500 italic mb-1">In abbreviated mode:</p>

                    <!-- Checkboxes row -->
                    <div class="flex items-center gap-3">
                      <label class="flex items-center gap-1 text-xs text-gray-600">
                        <input
                          type="checkbox"
                          v-model="useSecondLineInAbbr"
                          class="w-3 h-3"
                        />
                        show/hide
                      </label>
                      <label class="flex items-center gap-1 text-xs text-gray-600">
                        <input
                          type="checkbox"
                          v-model="moveSecondLineToFirst"
                          class="w-3 h-3"
                        />
                        move to first line
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <!-- ASSIGN INSTRUMENTS TO STAVES Nested Accordion -->
              <div>
                <button
                  type="button"
                  @click="assignInstrumentsAccordionOpen = !assignInstrumentsAccordionOpen"
                  class="w-full flex items-center justify-between text-left py-1.5 px-2 bg-gray-50 rounded border border-gray-200"
                >
                  <span class="text-xs font-medium text-gray-600">Assign instruments to staves</span>
                  <svg
                    :class="['w-3 h-3 transition-transform', assignInstrumentsAccordionOpen ? 'rotate-180' : '']"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <div v-show="assignInstrumentsAccordionOpen" class="mt-2 flex flex-col gap-3 pl-2">
                  <!-- Staff Names List (no fixed height, no scrollbar) -->
                  <div
                    v-for="(staff, index) in staves"
                    :key="staff.id"
                    class="p-2 bg-gray-50 rounded"
                  >
                    <!-- Staff label - left aligned with "Staff" word -->
                    <div class="text-xs text-gray-500 mb-1 font-medium">Staff {{ index + 1 }}</div>
                    
                    <!-- Preset dropdown -->
                    <select
                      @change="(e) => { applyPresetToStaff(index, e.target.value); e.target.value = ''; }"
                      class="w-full rounded border border-gray-300 px-1 py-0.5 text-xs text-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 mb-1"
                    >
                      <option value="" disabled selected>Choose preset...</option>
                      <option v-for="preset in INSTRUMENT_PRESETS.slice(1)" :key="preset.fullName" :value="preset.fullName">
                        {{ preset.fullName }}
                      </option>
                    </select>
                    
                    <!-- Line 1: Full name (2/3) + Abbreviation (1/3) side by side -->
                    <div class="flex gap-1 mb-1">
                      <input
                        type="text"
                        v-model="staff.fullName"
                        @blur="updateAbbreviationFromFullName(index)"
                        placeholder="Full name"
                        class="w-2/3 rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        v-model="staff.abbreviation"
                        placeholder="Abbr."
                        class="w-1/3 rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    
                    <!-- Line 2: Second line (2/3) + Second line Abbr (1/3) -->
                    <div class="flex gap-1">
                      <input
                        type="text"
                        v-model="staff.secondLine"
                        placeholder="2nd line (e.g., 'in Bb')"
                        class="w-2/3 rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        v-model="staff.secondLineAbbr"
                        placeholder="Abbr."
                        class="w-1/3 rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        </div>
      </div>
    </BaseSidebar>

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
            'flex h-10 w-10 items-center justify-center rounded-md shadow-lg transition-colors focus:outline-none focus:ring-2',
            showDebugOverlay ? 'bg-orange-500 text-white focus:ring-orange-400' : 'bg-white text-gray-700 border border-gray-300 focus:ring-gray-400'
          ]"
          aria-label="Toggle debug overlay"
        >
          <!-- Bug Icon -->
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19V5m0 14c-3.866 0-7-1.343-7-3V8c0-1.657 3.134-3 7-3s7 1.343 7 3v8c0 1.657-3.134 3-7 3zM5 8h14M5 12h14M5 16h14M9 5V3m6 2V3" />
          </svg>
        </button>
        <!-- Print Button -->
        <button
          @click="printPage"
          class="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-600 text-white shadow-lg transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          aria-label="Print"
        >
          <!-- Printer Icon -->
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
        </button>
        <!-- Drawer Toggle -->
        <button
          @click="drawerOpen = !drawerOpen"
          class="flex h-10 w-10 items-center justify-center rounded-md bg-blue-600 text-white shadow-lg transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          :aria-label="drawerOpen ? 'Close configuration' : 'Open configuration'"
        >
          <!-- Close Icon (X) -->
          <svg v-if="drawerOpen" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
          <!-- Hamburger Icon -->
          <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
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
import { Renderer, Stave, Barline, StaveModifier, StaveConnector } from 'vexflow'
import { PAPER_SIZES, calculatePaperDimensions, calculateStaffConfig } from './js/paperUtils.js'
import { useAppMode } from './composables/useAppMode.js'
import { useHitDetection, ELEMENT_TYPES, clearRegistry, registerElement } from './composables/useHitDetection.js'
import { useCanvasEvents } from './composables/useCanvasEvents.js'
import BaseSidebar from './components/BaseSidebar.vue'
import BracketsSidebar from './components/BracketsSidebar.vue'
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
const interStaveSpacing = ref(0) // 0 = default, -1 = auto (calculated based on vertical alignment), 1+ = manual spacing in pixels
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

// ============================================================================
// INSTRUMENT NAMES FEATURE
// ============================================================================

// Common instrument presets with full names and abbreviations
const INSTRUMENT_PRESETS = Object.freeze([
  { fullName: '', abbreviation: '' }, // Empty option
  // Strings
  { fullName: 'Violin I', abbreviation: 'Vl. I' },
  { fullName: 'Violin II', abbreviation: 'Vl. II' },
  { fullName: 'Viola', abbreviation: 'Vla.' },
  { fullName: 'Violoncello', abbreviation: 'Vc.' },
  { fullName: 'Contrabass', abbreviation: 'Cb.' },
  { fullName: 'Double Bass', abbreviation: 'D.B.' },
  // Woodwinds
  { fullName: 'Flute', abbreviation: 'Fl.' },
  { fullName: 'Piccolo', abbreviation: 'Picc.' },
  { fullName: 'Oboe', abbreviation: 'Ob.' },
  { fullName: 'English Horn', abbreviation: 'E.H.' },
  { fullName: 'Clarinet in Bb', abbreviation: 'Cl.' },
  { fullName: 'Clarinet in A', abbreviation: 'Cl. (A)' },
  { fullName: 'Bass Clarinet', abbreviation: 'B. Cl.' },
  { fullName: 'Bassoon', abbreviation: 'Bsn.' },
  { fullName: 'Contrabassoon', abbreviation: 'C. Bsn.' },
  // Brass
  { fullName: 'Horn in F', abbreviation: 'Hn.' },
  { fullName: 'Trumpet in Bb', abbreviation: 'Tpt.' },
  { fullName: 'Trumpet in C', abbreviation: 'Tpt. (C)' },
  { fullName: 'Trombone', abbreviation: 'Tbn.' },
  { fullName: 'Bass Trombone', abbreviation: 'B. Tbn.' },
  { fullName: 'Tuba', abbreviation: 'Tba.' },
  // Percussion
  { fullName: 'Timpani', abbreviation: 'Timp.' },
  { fullName: 'Percussion', abbreviation: 'Perc.' },
  { fullName: 'Snare Drum', abbreviation: 'S.D.' },
  { fullName: 'Bass Drum', abbreviation: 'B.D.' },
  { fullName: 'Cymbals', abbreviation: 'Cym.' },
  { fullName: 'Triangle', abbreviation: 'Tri.' },
  { fullName: 'Glockenspiel', abbreviation: 'Glock.' },
  { fullName: 'Xylophone', abbreviation: 'Xyl.' },
  { fullName: 'Vibraphone', abbreviation: 'Vib.' },
  { fullName: 'Marimba', abbreviation: 'Mar.' },
  // Keyboard
  { fullName: 'Piano', abbreviation: 'Pno.' },
  { fullName: 'Celesta', abbreviation: 'Cel.' },
  { fullName: 'Harpsichord', abbreviation: 'Hpsd.' },
  { fullName: 'Organ', abbreviation: 'Org.' },
  { fullName: 'Harp', abbreviation: 'Hp.' },
  // Voice
  { fullName: 'Soprano', abbreviation: 'S.' },
  { fullName: 'Alto', abbreviation: 'A.' },
  { fullName: 'Tenor', abbreviation: 'T.' },
  { fullName: 'Baritone', abbreviation: 'Bar.' },
  { fullName: 'Bass', abbreviation: 'B.' },
  { fullName: 'Choir', abbreviation: 'Ch.' },
  // Guitar/Other
  { fullName: 'Guitar', abbreviation: 'Gtr.' },
  { fullName: 'Electric Guitar', abbreviation: 'E. Gtr.' },
  { fullName: 'Bass Guitar', abbreviation: 'B. Gtr.' },
  { fullName: 'Accordion', abbreviation: 'Acc.' },
  { fullName: 'Recorder', abbreviation: 'Rec.' },
])

/**
 * Auto-generate abbreviation from full instrument name
 * Uses common abbreviation patterns from orchestral scores
 */
const generateAbbreviation = (fullName) => {
  if (!fullName || fullName.trim() === '') return ''
  
  // Check if there's a preset match first
  const preset = INSTRUMENT_PRESETS.find(p => 
    p.fullName.toLowerCase() === fullName.toLowerCase()
  )
  if (preset) return preset.abbreviation
  
  // Otherwise, generate abbreviation using common patterns
  const name = fullName.trim()
  
  // Handle numbered instruments (e.g., "Violin I" -> "Vl. I")
  const numberMatch = name.match(/^(.+?)\s+(I{1,3}|IV|V|VI{0,3}|[1-9])$/i)
  if (numberMatch) {
    const baseName = numberMatch[1]
    const number = numberMatch[2]
    const baseAbbrev = generateAbbreviation(baseName).replace(/\.$/, '')
    return `${baseAbbrev}. ${number}`
  }
  
  // Handle "in X" transposition (e.g., "Clarinet in Bb" -> "Cl.")
  const transpositionMatch = name.match(/^(.+?)\s+in\s+\w+$/i)
  if (transpositionMatch) {
    return generateAbbreviation(transpositionMatch[1])
  }
  
  // Handle compound names (e.g., "Bass Clarinet" -> "B. Cl.")
  const words = name.split(/\s+/)
  if (words.length >= 2) {
    return words.map(w => w.charAt(0).toUpperCase() + '.').join(' ')
  }
  
  // Single word: take first 2-3 letters + period
  if (name.length <= 4) {
    return name + '.'
  }
  return name.substring(0, 3) + '.'
}

// Staff definitions array (reactive)
const staves = ref([])

// Instrument names display settings
const showInstrumentNames = ref(false)
const nameDisplayMode = ref('full') // 'full' | 'abbreviated' | 'auto'
const autoIndentForNames = ref(true)
const instrumentNamesAccordionOpen = ref(false) // Accordion state
const formattingAccordionOpen = ref(false) // Nested accordion: Formatting
const assignInstrumentsAccordionOpen = ref(false) // Nested accordion: Assign instruments to staves
const pageSettingsAccordionOpen = ref(false) // Page Settings accordion - closed by default
const stavesAccordionOpen = ref(false) // Staves accordion - closed by default
const nameDistanceSpatium = ref(1.5) // Distance between name and staff in spatium units (min 1)

// ============================================================================
// STAFF GROUPING FEATURE
// ============================================================================

// Initialize the app mode composable (XState integration)
const {
  isConfigMode,
  isBracketsMode,
  isSelectingEnd,
  isBracketSelected,
  isDraggingHandle,
  selectedBracketType,
  selectedElement,
  hoveredElement,
  hoveredBracket,
  bracketPreview,
  dragCurrent,
  activeHandle,
  snapshot,
  send,
  enterBracketsMode,
  exitToConfigMode,
  setBracketType
} = useAppMode()

// Handle bracket resize on drag end
const handleDragEnd = (handle, position) => {
  const bracketId = handle.bracketId
  const group = groups.value.find(g => g.id === bracketId)
  
  if (!group) return
  
  // Calculate nearest stave to drag position
  const staffCount = staves.value.length
  const config = calculateStaffConfig(
    paperDimensions.value,
    staffCount,
    spatiumValue.value,
    {
      top: marginTop.value,
      right: marginRight.value,
      bottom: marginBottom.value,
      left: marginLeft.value
    },
    verticalAlignment.value,
    spaceAboveStaffLn.value,
    spaceBelowStaffLn.value,
    interStaveSpacing.value
  )
  
  // Find nearest stave to the drag Y position
  let nearestIndex = 0
  let minDistance = Infinity
  
  for (let i = 0; i < staffCount; i++) {
    const staveY = config.marginTop + config.topSpacing + i * (config.fullStaffHeight + config.staffGap)
    const staveCenter = staveY + config.spaceAbovePx + config.staffHeight / 2
    const distance = Math.abs(position.y - staveCenter)
    
    if (distance < minDistance) {
      minDistance = distance
      nearestIndex = i
    }
  }
  
  // Update bracket based on which handle was dragged
  if (handle.handleType === 'TOP') {
    // Don't allow top to go past bottom
    if (nearestIndex < group.endStaffIndex) {
      group.startStaffIndex = nearestIndex
    }
  } else if (handle.handleType === 'BOTTOM') {
    // Don't allow bottom to go above top
    if (nearestIndex > group.startStaffIndex) {
      group.endStaffIndex = nearestIndex
    }
  } else if (handle.handleType === 'HORIZONTAL') {
    // Calculate X offset from drag position relative to current handle position
    // The handle's center.x represents the current bracket X position
    // Moving left (smaller x) = larger offset
    const currentOffset = group.xOffset || 0
    const dragDelta = handle.center.x - position.x  // Positive = dragged left
    const newOffset = currentOffset + dragDelta
    
    console.log('[HORIZONTAL DRAG END] Debug info:')
    console.log('  handle.center.x:', handle.center.x)
    console.log('  position.x (mouse release):', position.x)
    console.log('  currentOffset:', currentOffset)
    console.log('  dragDelta:', dragDelta)
    console.log('  newOffset (before clamp):', newOffset)
    
    // Limit offset to reasonable range (0 to 50 pixels left)
    group.xOffset = Math.max(0, Math.min(50, newOffset))
    
    console.log('  group.xOffset (after clamp):', group.xOffset)
    console.log('  group.id:', group.id)
    
    // Force Vue reactivity by creating new array reference on the systems array
    const currentGroups = systems.value[selectedSystemIndex.value]?.groups
    if (currentGroups) {
      systems.value[selectedSystemIndex.value].groups = [...currentGroups]
    }
    console.log('  Forced re-render with spread operator')
  }
}

// Initialize canvas event handling (only active in brackets mode)
useCanvasEvents(canvasRef, send, isBracketsMode, selectedBracketType, { onDragEnd: handleDragEnd })

// ============================================================================
// MULTI-SYSTEM LAYOUT
// ============================================================================

// Number of systems (rows of staves) per page
const systemsPerPage = ref(1)
const systemSpacing = ref(50) // Gap between systems in pixels
const selectedSystemIndex = ref(0) // Which system is selected for editing in sidebar

// Systems array - each system contains its own bracket groups
// Future-ready: measureRange field for note content
const systems = ref([
  {
    id: 'system-0',
    measureRange: null, // Future: { start: 1, end: 4 }
    groups: []
  }
])

// Watch for systemsPerPage changes to add/remove systems
watch(systemsPerPage, (newCount, oldCount) => {
  if (newCount > oldCount) {
    // Add new systems, copying groups from system 0
    for (let i = oldCount; i < newCount; i++) {
      systems.value.push({
        id: `system-${Date.now()}-${i}`,
        measureRange: null,
        groups: structuredClone(systems.value[0]?.groups || [])
      })
    }
  } else if (newCount < oldCount) {
    // Remove excess systems
    systems.value = systems.value.slice(0, newCount)
    // Ensure selected system index is valid
    if (selectedSystemIndex.value >= newCount) {
      selectedSystemIndex.value = newCount - 1
    }
  }
})

// Computed: groups for the currently selected system (for sidebar binding)
const groups = computed(() => systems.value[selectedSystemIndex.value]?.groups || [])

// Current bracket type for UI binding
const currentBracketType = ref(null)

// Handle bracket type changes from sidebar
const handleBracketTypeChange = (type) => {
  currentBracketType.value = type
  setBracketType(type)
}

// Delete a group by ID from the currently selected system
const deleteGroup = (groupId) => {
  const currentGroups = systems.value[selectedSystemIndex.value]?.groups
  if (currentGroups) {
    systems.value[selectedSystemIndex.value].groups = currentGroups.filter(g => g.id !== groupId)
  }
}

// Track which group is being hovered in the sidebar (for highlighting in score)
const hoveredGroupFromSidebar = ref(null)

// Handle hover events from sidebar
const handleHoverGroupFromSidebar = (groupId) => {
  hoveredGroupFromSidebar.value = groupId
  // Trigger redraw to update highlight
  drawStaves()
}

// Handle group updates from sidebar (name change, checkbox toggle)
const handleUpdateGroup = (updatedGroup) => {
  const currentGroups = systems.value[selectedSystemIndex.value]?.groups
  if (currentGroups) {
    const index = currentGroups.findIndex(g => g.id === updatedGroup.id)
    if (index !== -1) {
      currentGroups[index] = { ...updatedGroup }
      // Trigger reactive update
      systems.value[selectedSystemIndex.value].groups = [...currentGroups]
    }
  }
}

// Create a new bracket group from the preview data for the currently selected system
const createBracketGroup = (startIndex, endIndex, connectorType) => {
  const group = {
    id: `group-${Date.now()}`,
    startStaffIndex: Math.min(startIndex, endIndex),
    endStaffIndex: Math.max(startIndex, endIndex),
    connectorType: connectorType || currentBracketType.value,
    name: '',
    showGroupName: false,
    xOffset: 0  // Horizontal offset in pixels (0 = default position)
  }
  const currentGroups = systems.value[selectedSystemIndex.value]?.groups
  if (currentGroups) {
    currentGroups.push(group)
  }
  console.log('[Brackets] Created group for system', selectedSystemIndex.value, ':', group)
}

// Track previous state to detect transitions
let previouslySelectingEnd = false

// Watch snapshot for bracket creation when transitioning from selectingEnd to idle
watch(snapshot, (newSnapshot) => {
  const currentlySelectingEnd = newSnapshot?.matches?.('bracketsMode.selectingEnd') ?? false
  const currentlyIdle = newSnapshot?.matches?.('bracketsMode.idle') ?? false
  
  // If we were selecting end and now idle, a bracket was completed
  if (previouslySelectingEnd && currentlyIdle) {
    const preview = bracketPreview.value
    if (preview && preview.startIndex !== undefined && preview.endIndex !== undefined) {
      createBracketGroup(preview.startIndex, preview.endIndex)
    }
  }
  
  previouslySelectingEnd = currentlySelectingEnd
})

// Sidebar mode switching (for BaseSidebar ribbon)
const sidebarModes = [
  { id: 'config', label: 'Configuration' },
  { id: 'brackets', label: 'Brackets' }
]

// Map internal mode to sidebar mode ID
const sidebarMode = computed(() => {
  return isBracketsMode.value ? 'brackets' : 'config'
})

// Handle mode change from ribbon
const handleSidebarModeChange = (modeId) => {
  if (modeId === 'brackets') {
    enterBracketsMode()
  } else {
    exitToConfigMode()
  }
}

// Global font settings for instrument names - FIRST LINE
const nameFontFamily = ref('serif') // Shared by both lines
const nameFontSize = ref(16) // First line font size (px)
const nameFontWeight = ref('normal') // 'normal' | 'bold'
const nameFontStyle = ref('normal') // 'normal' | 'italic'

// Global font settings for instrument names - SECOND LINE
const secondLineFontFamily = ref('serif') // Second line font family
const secondLineFontSize = ref(12) // Second line font size (px)
const secondLineFontWeight = ref('normal') // 'normal' | 'bold'
const secondLineFontStyle = ref('italic') // 'normal' | 'italic' - often italic for "in Bb"
const useSecondLineInAbbr = ref(false) // Global: show second line in abbreviated mode
const moveSecondLineToFirst = ref(false) // Global: append second line to first line in abbreviated mode

// Font family options
const fontFamilyOptions = Object.freeze([
  { value: 'serif', label: 'Serif' },
  { value: 'sans-serif', label: 'Sans-serif' },
  { value: 'Times New Roman, serif', label: 'Times New Roman' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: 'Arial, sans-serif', label: 'Arial' },
  { value: 'Helvetica, sans-serif', label: 'Helvetica' },
])

/**
 * Create a new empty staff definition
 * secondLine for long instrument names (e.g., "in Bb")
 * Font settings are now global, not per-staff
 */
const createStaffDefinition = (index) => ({
  id: `staff-${index + 1}-${Date.now()}`,
  fullName: '',
  secondLine: '', // For long names like "Bassclarinet\nin Bb" - this holds "in Bb"
  abbreviation: '',
  secondLineAbbr: '', // Abbreviated version of second line (e.g., "Bb")
  showName: true,
})

/**
 * Apply a preset instrument to a staff
 */
const applyPresetToStaff = (staffIndex, presetFullName) => {
  const preset = INSTRUMENT_PRESETS.find(p => p.fullName === presetFullName)
  if (preset && staves.value[staffIndex]) {
    staves.value[staffIndex].fullName = preset.fullName
    staves.value[staffIndex].abbreviation = preset.abbreviation
  }
}

/**
 * Update abbreviation when full name changes (auto-abbreviation)
 */
const updateAbbreviationFromFullName = (staffIndex) => {
  const staff = staves.value[staffIndex]
  if (staff) {
    staff.abbreviation = generateAbbreviation(staff.fullName)
  }
}

/**
 * Calculate the width needed for the longest instrument name
 * Returns pixels needed for left margin when auto-indent is enabled
 */
const calculateNameIndent = (ctx, displayMode) => {
  if (!showInstrumentNames.value || !autoIndentForNames.value) return 0
  if (!ctx) return 0
  
  // Set font for measurement
  const fontString = `${nameFontStyle.value} ${nameFontWeight.value} ${nameFontSize.value}px ${nameFontFamily.value}`
  ctx.font = fontString
  
  let maxWidth = 0
  for (const staff of staves.value) {
    const displayName = displayMode === 'abbreviated' 
      ? staff.abbreviation 
      : staff.fullName
    if (displayName) {
      const width = ctx.measureText(displayName).width
      maxWidth = Math.max(maxWidth, width)
    }
  }
  
  // Add padding (10px between text and staff)
  return maxWidth > 0 ? maxWidth + 15 : 0
}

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
  
  // Debug logs commented out for drag testing
  // console.log(`%c[calculateContainerSize] Called by: ${caller}`, 'color: blue; font-weight: bold')
  // console.log('  Window:', { innerWidth: window.innerWidth, innerHeight: window.innerHeight })
  // console.log('  Drawer:', { open: drawerOpen.value, width: drawerWidth })
  // console.log('  Available:', { width: availableWidth, height: availableHeight })
  // console.log('  Paper dimensions:', { width: dimensions.width, height: dimensions.height })
  // console.log('  Scale factors:', { byWidth: scaleByWidth.toFixed(4), byHeight: scaleByHeight.toFixed(4), chosen: scale.toFixed(4) })
  // console.log('  Previous display:', { width: canvasDisplayWidth.value, height: canvasDisplayHeight.value })
  // console.log('  New display:', { width: newDisplayWidth.toFixed(2), height: newDisplayHeight.toFixed(2) })
  
  canvasDisplayWidth.value = newDisplayWidth
  canvasDisplayHeight.value = newDisplayHeight
  
  // Check if canvas element exists and log its current state
  const canvas = canvasRef.value
  // if (canvas) {
  //   console.log('  Canvas element state:', {
  //     'canvas.width (buffer)': canvas.width,
  //     'canvas.height (buffer)': canvas.height,
  //     'style.width': canvas.style.width,
  //     'style.height': canvas.style.height
  //   })
  // } else {
  //   console.warn('  Canvas element not yet available')
  // }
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
  
  // Clear hit detection registry (will be rebuilt during render)
  clearRegistry()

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

  // Store staff Y positions and stave instances PER SYSTEM (2D arrays)
  const allStaffPositions = []  // allStaffPositions[systemIndex][staveIndex]
  const allStaveInstances = []  // allStaveInstances[systemIndex][staveIndex]
  
  // Calculate name indent if instrument names are enabled
  const displayMode = nameDisplayMode.value
  const nameIndent = calculateNameIndent(twoDContext, displayMode)
  const effectiveMarginLeft = config.marginLeft + nameIndent
  const effectiveStaffWidth = config.staffWidth - nameIndent
  
  // Calculate height of one complete system (all staves + gaps, but not the top spacing)
  const singleSystemHeight = config.fullStaffHeight * config.staffCount + 
                             config.staffGap * (config.staffCount - 1)
  
  // Render each system
  for (let systemIndex = 0; systemIndex < systemsPerPage.value; systemIndex++) {
    const systemYOffset = systemIndex * (singleSystemHeight + systemSpacing.value)
    
    // Initialize arrays for this system
    const staffPositions = []
    const staveInstances = []

  for (let index = 0; index < config.staffCount; index += 1) {
    // Position staves using the FULL bounding box height (includes above/below padding)
    const y = config.marginTop + config.topSpacing + systemYOffset + index * (config.fullStaffHeight + config.staffGap)
    staffPositions.push({ y, staveTop: y + config.spaceAbovePx, staveBottom: y + config.spaceAbovePx + config.staffHeight })

    const stave = new Stave(effectiveMarginLeft, y, effectiveStaffWidth, {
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
    staveInstances.push(stave)
    
    // Register stave for hit detection
    // Calculate the actual staff line area for hit detection
    const staveTop = y + config.spaceAbovePx
    const staveBottom = staveTop + config.staffHeight
    const staveCenterY = (staveTop + staveBottom) / 2
    
    registerElement({
      type: ELEMENT_TYPES.STAVE,
      index,
      bounds: {
        x: effectiveMarginLeft,
        y: staveTop,
        width: effectiveStaffWidth,
        height: config.staffHeight
      },
      centerY: staveCenterY
    })
    
    // Draw instrument name to the left of the staff
    if (showInstrumentNames.value && staves.value[index]) {
      const staffDef = staves.value[index]
      const displayName = displayMode === 'abbreviated' 
        ? staffDef.abbreviation 
        : staffDef.fullName
      const hasSecondLine = staffDef.secondLine && staffDef.secondLine.trim() !== ''
      
      if (displayName && displayName.trim() !== '') {
        // Calculate staff center Y (center of the 5 lines)
        const staffCenterY = y + config.spaceAbovePx + (config.staffHeight / 2)
        
        // Calculate distance in pixels from spatium setting (min 1 spatium)
        const distancePx = Math.max(1, nameDistanceSpatium.value) * spatiumValue.value
        
        // Position text to the left of the staff with spatium-based distance
        const textX = effectiveMarginLeft - distancePx
        
        // Set font strings for both lines
        const mainFontString = `${nameFontStyle.value} ${nameFontWeight.value} ${nameFontSize.value}px ${nameFontFamily.value}`
        const secondFontString = `${secondLineFontStyle.value} ${secondLineFontWeight.value} ${secondLineFontSize.value}px ${secondLineFontFamily.value}`
        twoDContext.fillStyle = '#000000'
        twoDContext.textAlign = 'right'
        
        if (hasSecondLine && displayMode === 'full') {
          // Two lines in full mode: center both around the staff center
          const mainLineHeight = nameFontSize.value * 1.2
          const secLineHeight = secondLineFontSize.value * 1.2
          const totalHeight = mainLineHeight + secLineHeight
          const topLineY = staffCenterY - (totalHeight / 2) + (mainLineHeight / 2)
          const bottomLineY = topLineY + (mainLineHeight / 2) + (secLineHeight / 2)
          
          // Draw first line with main font
          twoDContext.font = mainFontString
          twoDContext.textBaseline = 'middle'
          twoDContext.fillText(displayName, textX, topLineY)
          
          // Draw second line with global second line font settings
          twoDContext.font = secondFontString
          twoDContext.fillText(staffDef.secondLine, textX, bottomLineY)
        } else if (displayMode === 'abbreviated' && hasSecondLine && useSecondLineInAbbr.value) {
          // Abbreviated mode with second line visible
          const secondLineText = staffDef.secondLineAbbr || staffDef.secondLine
          
          if (moveSecondLineToFirst.value) {
            // Append second line text to first line (e.g., "Bcl. Bb")
            const combinedName = `${displayName} ${secondLineText}`
            twoDContext.font = mainFontString
            twoDContext.textBaseline = 'middle'
            twoDContext.fillText(combinedName, textX, staffCenterY)
          } else {
            // Show on separate lines
            const mainLineHeight = nameFontSize.value * 1.2
            const secLineHeight = secondLineFontSize.value * 1.2
            const totalHeight = mainLineHeight + secLineHeight
            const topLineY = staffCenterY - (totalHeight / 2) + (mainLineHeight / 2)
            const bottomLineY = topLineY + (mainLineHeight / 2) + (secLineHeight / 2)
            
            // Draw first line (abbreviation)
            twoDContext.font = mainFontString
            twoDContext.textBaseline = 'middle'
            twoDContext.fillText(displayName, textX, topLineY)
            
            // Draw second line with global second line font settings
            twoDContext.font = secondFontString
            twoDContext.fillText(secondLineText, textX, bottomLineY)
          }
        } else {
          // Single line: center on staff
          twoDContext.font = mainFontString
          twoDContext.textBaseline = 'middle'
          twoDContext.fillText(displayName, textX, staffCenterY)
        }
      }
    }
  }
    
    // Store this system's stave data to the aggregate arrays
    allStaffPositions.push(staffPositions)
    allStaveInstances.push(staveInstances)
  } // End of outer system loop for stave rendering

  // STEP 5.5: Draw hover highlight (brackets mode only)
  if (isBracketsMode.value && hoveredElement.value) {
    const hovered = hoveredElement.value
    if (hovered.bounds) {
      twoDContext.fillStyle = 'rgba(59, 130, 246, 0.15)' // blue-500 with 15% opacity
      twoDContext.fillRect(
        hovered.bounds.x,
        hovered.bounds.y,
        hovered.bounds.width,
        hovered.bounds.height
      )
      // Draw border for emphasis
      twoDContext.strokeStyle = 'rgba(59, 130, 246, 0.5)'
      twoDContext.lineWidth = 2
      twoDContext.strokeRect(
        hovered.bounds.x,
        hovered.bounds.y,
        hovered.bounds.width,
        hovered.bounds.height
      )
    }
  }

  // STEP 5.6: Draw bracket preview (while selecting end stave)
  const previewStaffPositions = allStaffPositions[selectedSystemIndex.value] || []
  if (isSelectingEnd.value && bracketPreview.value && previewStaffPositions.length > 0) {
    const preview = bracketPreview.value
    const startPos = previewStaffPositions[preview.startIndex]
    const endPos = previewStaffPositions[preview.endIndex] || startPos
    
    if (startPos && endPos) {
      const previewX = effectiveMarginLeft - 20
      const topY = Math.min(startPos.staveTop, endPos.staveTop)
      const bottomY = Math.max(startPos.staveBottom, endPos.staveBottom)
      
      // Draw dashed preview line
      twoDContext.strokeStyle = 'rgba(59, 130, 246, 0.7)'
      twoDContext.lineWidth = 3
      twoDContext.setLineDash([8, 4])
      
      // Vertical line
      twoDContext.beginPath()
      twoDContext.moveTo(previewX, topY)
      twoDContext.lineTo(previewX, bottomY)
      twoDContext.stroke()
      
      // Top bracket hook
      twoDContext.beginPath()
      twoDContext.moveTo(previewX, topY)
      twoDContext.lineTo(previewX + 10, topY)
      twoDContext.stroke()
      
      // Bottom bracket hook
      twoDContext.beginPath()
      twoDContext.moveTo(previewX, bottomY)
      twoDContext.lineTo(previewX + 10, bottomY)
      twoDContext.stroke()
      
      twoDContext.setLineDash([]) // Reset
    }
  }

  // STEP 5.7: Draw existing bracket groups using VexFlow StaveConnector
  // Iterate over all systems and render each system's bracket groups
  const BRACKET_X_OFFSET = 15 // How far left of the stave the bracket is drawn
  const HANDLE_RADIUS = 8
  
  for (let sysIdx = 0; sysIdx < systems.value.length; sysIdx++) {
    const systemGroups = systems.value[sysIdx]?.groups || []
    const staveInstances = allStaveInstances[sysIdx] || []
    const staffPositions = allStaffPositions[sysIdx] || []
    
    if (systemGroups.length === 0 || staveInstances.length === 0) continue
    
    systemGroups.forEach(group => {
      const { startStaffIndex, endStaffIndex, connectorType, id } = group
      
      if (startStaffIndex < staveInstances.length && endStaffIndex < staveInstances.length) {
        const topStave = staveInstances[startStaffIndex]
        const bottomStave = staveInstances[endStaffIndex]
        const topPos = staffPositions[startStaffIndex]
        const bottomPos = staffPositions[endStaffIndex]
        
        // Map our connector types to VexFlow types (ALL available types)
        const connectorTypeMap = {
          'BRACKET': StaveConnector.type.BRACKET,
          'BRACE': StaveConnector.type.BRACE,
          'SINGLE': StaveConnector.type.SINGLE_LEFT,
          'SINGLE_RIGHT': StaveConnector.type.SINGLE_RIGHT,
          'DOUBLE': StaveConnector.type.DOUBLE,
          'BOLD_DOUBLE_LEFT': StaveConnector.type.BOLD_DOUBLE_LEFT,
          'BOLD_DOUBLE_RIGHT': StaveConnector.type.BOLD_DOUBLE_RIGHT,
          'THIN_DOUBLE': StaveConnector.type.THIN_DOUBLE,
          'NONE': StaveConnector.type.NONE
        }
        
        // Use VexFlow's connector - xShift only works for BRACE type
        const xOffset = group.xOffset || 0
        const connector = new StaveConnector(topStave, bottomStave)
        connector.setType(connectorTypeMap[connectorType] || StaveConnector.type.BRACKET)
        
        // Apply xShift only for BRACE (the only type that supports it)
        if (connectorType === 'BRACE') {
          connector.xShift = -xOffset
        }
        connector.setContext(context).draw()
        
        // Calculate bracket line position for hit detection (xOffset already defined above)
        const bracketX = effectiveMarginLeft - BRACKET_X_OFFSET - xOffset
        const topY = topPos.staveTop
        const bottomY = bottomPos.staveBottom
        
        // Register bracket for hit detection
        registerElement({
          type: ELEMENT_TYPES.BRACKET,
          id,
          group,
          bounds: {
            lineX: bracketX,
            lineTop: topY,
            lineBottom: bottomY
          }
        })
        
        // Draw hit-area border if this bracket is hovered
        const isHovered = hoveredBracket.value && hoveredBracket.value.id === id
        if (isHovered) {
          const HIT_AREA_PADDING = 15
          twoDContext.strokeStyle = 'rgba(80, 80, 80, 0.8)'  // Darker gray
          twoDContext.lineWidth = 2
          twoDContext.setLineDash([4, 4])
          twoDContext.beginPath()
          twoDContext.rect(
            bracketX - HIT_AREA_PADDING,
            topY - 5,
            HIT_AREA_PADDING * 2,
            bottomY - topY + 10
          )
          twoDContext.stroke()
          twoDContext.setLineDash([])
        }
        
        // Draw selection handles if this bracket is selected
        const isSelected = isBracketSelected.value && 
                          selectedElement.value && 
                          selectedElement.value.id === id
        
        if (isSelected) {
          // Top handle
          twoDContext.fillStyle = '#3b82f6' // blue-500
          twoDContext.beginPath()
          twoDContext.arc(bracketX, topY, HANDLE_RADIUS, 0, Math.PI * 2)
          twoDContext.fill()
          
          // Register top handle for hit detection
          registerElement({
            type: ELEMENT_TYPES.HANDLE,
            handleType: 'TOP',
            bracketId: id,
            center: { x: bracketX, y: topY },
            radius: HANDLE_RADIUS
          })
          
          // Bottom handle
          twoDContext.beginPath()
          twoDContext.arc(bracketX, bottomY, HANDLE_RADIUS, 0, Math.PI * 2)
          twoDContext.fill()
          
          // Register bottom handle for hit detection
          registerElement({
            type: ELEMENT_TYPES.HANDLE,
            handleType: 'BOTTOM',
            bracketId: id,
            center: { x: bracketX, y: bottomY },
            radius: HANDLE_RADIUS
          })
          
          // Draw selection highlight on bracket line
          twoDContext.strokeStyle = '#3b82f6'
          twoDContext.lineWidth = 3
          twoDContext.beginPath()
          twoDContext.moveTo(bracketX, topY)
          twoDContext.lineTo(bracketX, bottomY)
          twoDContext.stroke()
          
          // Orange horizontal handle ONLY for BRACE type (VexFlow xShift only works for BRACE)
          if (connectorType === 'BRACE') {
            const centerY = (topY + bottomY) / 2
            const HORIZ_HANDLE_SIZE = 14  // Size of square handle (larger than blue circles)
            twoDContext.fillStyle = '#f97316'  // orange-500
            twoDContext.fillRect(
              bracketX - HORIZ_HANDLE_SIZE / 2,
              centerY - HORIZ_HANDLE_SIZE / 2,
              HORIZ_HANDLE_SIZE,
              HORIZ_HANDLE_SIZE
            )
            
            // Register horizontal handle for hit detection (larger hit area)
            registerElement({
              type: ELEMENT_TYPES.HANDLE,
              handleType: 'HORIZONTAL',
              bracketId: id,
              center: { x: bracketX, y: centerY },
              radius: HORIZ_HANDLE_SIZE  // Full size for easy clicking
            })
          }
        }
        
        // Draw sidebar hover highlight (when hovering group in sidebar list)
        const isHoveredFromSidebar = hoveredGroupFromSidebar.value === id
        if (isHoveredFromSidebar) {
          const HIT_AREA_PADDING = 18
          twoDContext.strokeStyle = 'rgba(34, 197, 94, 0.9)'  // green-500
          twoDContext.lineWidth = 3
          twoDContext.setLineDash([6, 3])
          twoDContext.beginPath()
          twoDContext.rect(
            bracketX - HIT_AREA_PADDING,
            topY - 8,
            HIT_AREA_PADDING * 2,
            bottomY - topY + 16
          )
          twoDContext.stroke()
          twoDContext.setLineDash([])
        }
        
        // Draw group name if showGroupName is true and name exists
        if (group.showGroupName && group.name && group.name.trim()) {
          const centerY = (topY + bottomY) / 2
          const textX = bracketX - 12  // Position to the left of the bracket
          
          twoDContext.font = '16px serif'
          twoDContext.textAlign = 'right'
          twoDContext.textBaseline = 'middle'
          twoDContext.fillStyle = '#000000'
          
          // Draw text horizontally, vertically centered to the bracket
          twoDContext.fillText(group.name, textX, centerY)
        }
      }
    })
  }

  // STEP 5.8: Draw drag preview (while dragging handle to resize)
  if (isDraggingHandle.value && dragCurrent.value && selectedElement.value && activeHandle.value) {
    const selected = selectedElement.value
    const group = groups.value.find(g => g.id === selected.id)
    const handleType = activeHandle.value.handleType
    const staffPositions = allStaffPositions[selectedSystemIndex.value] || []
    
    if (group && staffPositions.length > 0) {
      // Handle HORIZONTAL (X-offset) drag differently from vertical (TOP/BOTTOM) drag
      if (handleType === 'HORIZONTAL') {
        // HORIZONTAL DRAG: Show preview of bracket at new X position
        const startPos = staffPositions[group.startStaffIndex]
        const endPos = staffPositions[group.endStaffIndex]
        
        if (startPos && endPos) {
          const topY = startPos.staveTop
          const bottomY = endPos.staveBottom
          const dragX = dragCurrent.value.x
          
          // Draw dashed preview line at new X position
          twoDContext.strokeStyle = 'rgba(249, 115, 22, 0.7)'  // orange
          twoDContext.lineWidth = 3
          twoDContext.setLineDash([6, 4])
          
          twoDContext.beginPath()
          twoDContext.moveTo(dragX, topY)
          twoDContext.lineTo(dragX, bottomY)
          twoDContext.stroke()
          
          // Draw square at drag position (matching orange handle style)
          twoDContext.fillStyle = 'rgba(249, 115, 22, 0.8)'
          const centerY = (topY + bottomY) / 2
          twoDContext.fillRect(dragX - 7, centerY - 7, 14, 14)
          
          twoDContext.setLineDash([])
        }
      } else {
        // VERTICAL DRAG (TOP or BOTTOM): Show preview of stave snap
        const anchorIndex = handleType === 'TOP' 
          ? group.endStaffIndex 
          : group.startStaffIndex
        const anchorPos = staffPositions[anchorIndex]
        
        if (anchorPos) {
          const bracketX = effectiveMarginLeft - 15 - (group.xOffset || 0)
          const anchorY = handleType === 'TOP' ? anchorPos.staveBottom : anchorPos.staveTop
          const dragY = dragCurrent.value.y
          
          // Find and highlight the nearest stave to drag position
          let nearestIndex = 0
          let minDistance = Infinity
          for (let i = 0; i < staffPositions.length; i++) {
            const pos = staffPositions[i]
            const staveCenter = pos.staveTop + (pos.staveBottom - pos.staveTop) / 2
            const distance = Math.abs(dragY - staveCenter)
            if (distance < minDistance) {
              minDistance = distance
              nearestIndex = i
            }
          }
          
          // Draw highlight on nearest stave
          if (staffPositions[nearestIndex]) {
            const hoverPos = staffPositions[nearestIndex]
            twoDContext.fillStyle = 'rgba(59, 130, 246, 0.15)'
            twoDContext.fillRect(
              effectiveMarginLeft,
              hoverPos.staveTop,
              config.staffWidth,
              hoverPos.staveBottom - hoverPos.staveTop
            )
          }
          
          // Draw dashed preview line from anchor to drag position
          twoDContext.strokeStyle = 'rgba(59, 130, 246, 0.7)'
          twoDContext.lineWidth = 3
          twoDContext.setLineDash([6, 4])
          
          twoDContext.beginPath()
          twoDContext.moveTo(bracketX, anchorY)
          twoDContext.lineTo(bracketX, dragY)
          twoDContext.stroke()
          
          // Draw circle at drag position
          twoDContext.fillStyle = 'rgba(59, 130, 246, 0.8)'
          twoDContext.beginPath()
          twoDContext.arc(bracketX, dragY, 10, 0, Math.PI * 2)
          twoDContext.fill()
          
          twoDContext.setLineDash([])
        }
      }
    }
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

    // Draw staff bounding boxes and numbers for ALL systems
    for (let sysIdx = 0; sysIdx < allStaffPositions.length; sysIdx++) {
      const systemStaffPositions = allStaffPositions[sysIdx] || []
      for (let index = 0; index < systemStaffPositions.length; index += 1) {
        const y = systemStaffPositions[index].y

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
      // Show system number and staff number (e.g., "1.3" for system 1, staff 3)
      const staffLabel = allStaffPositions.length > 1 
        ? `${sysIdx + 1}.${index + 1}` 
        : String(index + 1)
      twoDContext.fillText(
        staffLabel,
        config.marginLeft - leftOffset,
        y + config.spaceAbovePx  // Text sits on the actual top line, not the bounding box top
      )
      }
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
    // console.log('%c[drawStaves] Applied display size fix:', 'color: red; font-weight: bold', {
    //   width: canvasDisplayWidth.value,
    //   height: canvasDisplayHeight.value
    // })
  }
}

const renderStaffPaper = async () => {
  // console.log('%c[renderStaffPaper] START', 'color: green; font-weight: bold')
  // console.log('  Waiting for nextTick...')
  await nextTick()
  // console.log('  nextTick resolved, calling drawStaves...')
  drawStaves()
  // console.log('  drawStaves complete')
  
  // Check canvas state after drawStaves
  // const canvas = canvasRef.value
  // if (canvas) {
  //   console.log('  Canvas after drawStaves:', {
  //     'canvas.width': canvas.width,
  //     'canvas.height': canvas.height,
  //     'style.width': canvas.style.width,
  //     'style.height': canvas.style.height
  //   })
  // }
  
  // Recalculate display size after canvas buffer is set up
  // This ensures CSS dimensions are applied after direct canvas manipulation
  calculateContainerSize('renderStaffPaper-after-draw')
  
  // Force Vue to flush the style updates to the DOM
  // console.log('  Waiting for second nextTick...')
  await nextTick()
  
  // Check final canvas state
  // if (canvas) {
  //   console.log('  Canvas FINAL state:', {
  //     'canvas.width': canvas.width,
  //     'canvas.height': canvas.height,
  //     'style.width': canvas.style.width,
  //     'style.height': canvas.style.height
  //   })
  // }
  // console.log('%c[renderStaffPaper] END', 'color: green; font-weight: bold')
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
    showDebugOverlay,
    // Instrument names settings - first line
    showInstrumentNames,
    nameDisplayMode,
    autoIndentForNames,
    nameDistanceSpatium,
    nameFontFamily,
    nameFontSize,
    nameFontWeight,
    nameFontStyle,
    // Instrument names settings - second line (global)
    secondLineFontFamily,
    secondLineFontSize,
    secondLineFontWeight,
    secondLineFontStyle,
    useSecondLineInAbbr,
    moveSecondLineToFirst,
    staves  // Deep watch on staves array for name changes
  ],
  async () => {
    // Recalculate container sizing first (may change with paper/orientation)
    calculateContainerSize()
    // Then perform full re-render
    await renderStaffPaper()
  },
  { deep: true }  // Enable deep watching for staves array changes
)

// Watch hoveredElement to trigger re-render for hover highlighting
watch(hoveredElement, async () => {
  if (isBracketsMode.value) {
    await renderStaffPaper()
  }
})

// Watch hoveredBracket to trigger re-render for hit-area border
watch(hoveredBracket, async () => {
  if (isBracketsMode.value) {
    await renderStaffPaper()
  }
})

// Watch bracketPreview to update preview during bracket creation
watch(bracketPreview, async () => {
  if (isSelectingEnd.value) {
    await renderStaffPaper()
  }
}, { deep: true })

// Watch groups to re-render when brackets are added/removed
watch(groups, async () => {
  await renderStaffPaper()
}, { deep: true })

// Watch selectedElement to re-render for selection handles
watch(selectedElement, async () => {
  if (isBracketsMode.value) {
    await renderStaffPaper()
  }
})

// Watch dragCurrent to update preview during handle drag
watch(dragCurrent, async () => {
  if (isDraggingHandle.value) {
    await renderStaffPaper()
  }
}, { deep: true })

// Watch for DELETE_BRACKET action (XState v5 doesn't expose event on snapshot, but DELETE isn't time-critical)
// For DRAG_END, we use the callback approach in useCanvasEvents instead
watch(snapshot, () => {
  // NOTE: XState v5 doesn't expose the event on snapshot, so we can't detect DELETE_BRACKET here
  // Deletion is handled via keyboard event listener instead
})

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

// Sync staves array with staffCount changes
watch(staffCount, (newCount, oldCount) => {
  if (newCount === null || newCount === undefined) return
  
  const currentLength = staves.value.length
  
  if (newCount > currentLength) {
    // Add new staff definitions
    for (let i = currentLength; i < newCount; i++) {
      staves.value.push(createStaffDefinition(i))
    }
    console.log(`[staves sync] Added ${newCount - currentLength} staff definitions`)
  } else if (newCount < currentLength) {
    // Remove excess staff definitions (from end)
    staves.value = staves.value.slice(0, newCount)
    console.log(`[staves sync] Removed ${currentLength - newCount} staff definitions`)
  }
}, { immediate: true })  // Run immediately to initialize staves array

// Close nested accordions when parent Instrument Names accordion closes
watch(instrumentNamesAccordionOpen, (isOpen) => {
  if (!isOpen) {
    formattingAccordionOpen.value = false
    assignInstrumentsAccordionOpen.value = false
  }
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


