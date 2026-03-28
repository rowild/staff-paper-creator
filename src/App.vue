<template>
  <div class="flex h-screen max-h-screen overflow-hidden bg-gray-50">
    <!-- Side Drawer with Button Ribbon -->
    <BaseSidebar
      :is-open="drawerOpen"
      :current-mode="sidebarMode"
      :modes="sidebarModes"
      @mode-change="handleSidebarModeChange"
    >
      <div v-if="sidebarMode === 'config'" class="p-6">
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

            <!-- Number of Systems -->
            <div class="flex items-center gap-2 pt-2 border-t border-gray-200">
              <span class="text-xs text-gray-600 w-1/3">Number of Systems</span>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => systemsPerPage = Math.max(1, systemsPerPage - 1))"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="systemsPerPage <= 1"
                  :class="{ 'opacity-50 cursor-not-allowed': systemsPerPage <= 1 }"
                >
                  −
                </button>
                <input
                  type="number"
                  v-model.number="systemsPerPage"
                  min="1"
                  max="999"
                  class="w-12 rounded-md border border-gray-300 px-1 py-0.5 text-center text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="button"
                  @mousedown="startHoldIncrement(() => systemsPerPage = Math.min(999, systemsPerPage + 1))"
                  @mouseup="stopHoldIncrement"
                  @mouseleave="stopHoldIncrement"
                  class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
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

            <div class="flex items-center gap-2">
              <span class="text-xs text-gray-600 w-1/3">System indentations</span>
              <div class="flex items-center gap-1">
                <template v-if="groups.length === 0">
                  <span class="text-xs text-gray-500">Add a bracket first</span>
                </template>
                <template v-else>
                  <span class="text-xs text-gray-400">configured below</span>
                </template>
              </div>
            </div>

            <div v-if="groups.length > 0" class="ml-4 flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-600">Auto-indent</span>
                <div class="flex items-center gap-1">
                  <div class="w-14 rounded border border-transparent px-1 py-0.5 text-center text-xs font-medium text-transparent select-none">00</div>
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

              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-600">1st system</span>
                <div class="flex items-center gap-1">
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => nameDistanceSpatium = Math.max(1, nameDistanceSpatium - 0.5))"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                    :disabled="nameDistanceSpatium <= 1"
                    :class="{ 'opacity-50 cursor-not-allowed': nameDistanceSpatium <= 1 }"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    v-model.number="nameDistanceSpatium"
                    min="1"
                    max="10"
                    step="0.5"
                    class="w-12 rounded-md border border-gray-300 px-1 py-0.5 text-center text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => nameDistanceSpatium = Math.min(10, nameDistanceSpatium + 0.5))"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                    :disabled="nameDistanceSpatium >= 10"
                    :class="{ 'opacity-50 cursor-not-allowed': nameDistanceSpatium >= 10 }"
                  >
                    +
                  </button>
                  <span class="text-xs text-gray-500">sp</span>
                </div>
              </div>

              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-600">Other systems</span>
                <div class="flex items-center gap-1">
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => repeatedNameDistanceSpatium = Math.max(0.5, repeatedNameDistanceSpatium - 0.5))"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                    :disabled="repeatedNameDistanceSpatium <= 0.5"
                    :class="{ 'opacity-50 cursor-not-allowed': repeatedNameDistanceSpatium <= 0.5 }"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    v-model.number="repeatedNameDistanceSpatium"
                    min="0.5"
                    max="10"
                    step="0.5"
                    class="w-12 rounded-md border border-gray-300 px-1 py-0.5 text-center text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => repeatedNameDistanceSpatium = Math.min(10, repeatedNameDistanceSpatium + 0.5))"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                    :disabled="repeatedNameDistanceSpatium >= 10"
                    :class="{ 'opacity-50 cursor-not-allowed': repeatedNameDistanceSpatium >= 10 }"
                  >
                    +
                  </button>
                  <span class="text-xs text-gray-500">sp</span>
                </div>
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

            <!-- Spatium / Staff line spacing -->
            <div class="flex items-center justify-between">
              <div>
                <span class="text-xs text-gray-600">Spatium</span>
                <p class="text-xs text-gray-400">Distance between the staff lines</p>
              </div>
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
                <p class="text-xs text-gray-500 italic leading-tight">Explicit “Space after staff/group” values are preserved and the remaining space is distributed automatically.</p>
              </div>
              <button
                type="button"
                @click="setSpreadSpacingEnabled(verticalAlignment !== 'spread')"
                :class="[
                  'relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors',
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
            <div class="flex justify-end">
              <button
                type="button"
                @click="resetAllCustomSpacing"
                class="text-xs text-blue-600 hover:text-blue-800 hover:underline"
              >
                Reset all “Space after staff/group” values to 0
              </button>
            </div>

            <!-- Barlines -->
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-600">Left barline</span>
                <button
                  type="button"
                  @click="showLeftBarline = !showLeftBarline"
                  :class="[
                    'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                    showLeftBarline ? 'bg-blue-600' : 'bg-gray-300'
                  ]"
                >
                  <span
                    :class="[
                      'inline-block h-3 w-3 transform rounded-full bg-white transition-transform',
                      showLeftBarline ? 'translate-x-5' : 'translate-x-1'
                    ]"
                  ></span>
                </button>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-600">Right barline</span>
                <button
                  type="button"
                  @click="showRightBarline = !showRightBarline"
                  :class="[
                    'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                    showRightBarline ? 'bg-blue-600' : 'bg-gray-300'
                  ]"
                >
                  <span
                    :class="[
                      'inline-block h-3 w-3 transform rounded-full bg-white transition-transform',
                      showRightBarline ? 'translate-x-5' : 'translate-x-1'
                    ]"
                  ></span>
                </button>
              </div>
              <div v-if="showRightBarline" class="flex items-center gap-2">
                <span class="text-xs text-gray-600 w-1/3">Right barline span</span>
                <select
                  v-model="rightBarlineSpanMode"
                  class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option :value="RIGHT_BARLINE_SPAN_MODES.GROUPS_ONLY">Groups only</option>
                  <option :value="RIGHT_BARLINE_SPAN_MODES.FULL_SCORE">Full score</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- BRACKETS Accordion -->
        <div>
          <button
            type="button"
            @click="bracketsAccordionOpen = !bracketsAccordionOpen"
            class="w-full flex items-center justify-between text-left py-2 px-3 bg-gray-100 rounded"
          >
            <span class="text-sm font-medium text-gray-700">Brackets</span>
            <svg
              :class="['w-4 h-4 transition-transform', bracketsAccordionOpen ? 'rotate-180' : '']"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <div v-show="bracketsAccordionOpen" class="mt-3 px-1">
            <BracketsSidebar
              :groups="groups"
              :staff-count="staffCount || 0"
              :is-selecting-end="isSelectingEnd"
              :current-bracket-type="currentBracketType"
              :embedded="true"
              @delete-group="deleteGroup"
              @update:current-bracket-type="handleBracketTypeChange"
              @hover-group="handleHoverGroupFromSidebar"
              @update-group="handleUpdateGroup"
              @update-group-space-after="handleUpdateGroupSpaceAfter"
            />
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
              <!-- TEXT FORMATS Nested Accordion -->
              <div>
                <button
                  type="button"
                  @click="formattingAccordionOpen = !formattingAccordionOpen"
                  class="w-full flex items-center justify-between text-left py-1.5 px-2 bg-gray-50 rounded border border-gray-200"
                >
                  <span class="text-xs font-medium text-gray-600">Text Formats</span>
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
                  <p class="text-xs text-gray-400 leading-tight">
                    Only the first system may use full names. All following systems use abbreviations automatically.
                  </p>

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
                      <TextStyleToggleGroup v-model="nameTextStyleModel" />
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
                      <TextStyleToggleGroup v-model="secondLineTextStyleModel" />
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
                    class="rounded border border-gray-200 bg-gray-50 transition-colors"
                    :class="hoveredStaffFromSidebar === staff.id ? 'border-blue-300 bg-blue-50/50' : ''"
                    @mouseenter="handleHoverStaffFromSidebar(staff.id)"
                    @mouseleave="handleHoverStaffFromSidebar(null)"
                  >
                    <button
                      type="button"
                      class="flex w-full items-center justify-between px-2 py-2 text-left"
                      @click="toggleStaffCardCollapse(staff.id)"
                    >
                      <span class="text-xs font-medium text-gray-600">Staff {{ index + 1 }}</span>
                      <svg
                        :class="['h-3.5 w-3.5 text-gray-400 transition-transform', isStaffCardCollapsed(staff.id) ? '' : 'rotate-180']"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    <div v-show="!isStaffCardCollapsed(staff.id)" class="px-2 pb-2">
                    <div class="relative mb-1">
                      <div class="flex items-center justify-between gap-3">
                        <label :for="`preset-search-${staff.id}`" class="text-[11px] font-medium text-gray-500">
                          Preset
                        </label>
                        <span
                          v-if="activePresetSearchStaffId === staff.id"
                          class="text-[11px] text-gray-400"
                        >
                          {{ getFilteredInstrumentPresets(staff.id).length }} match{{ getFilteredInstrumentPresets(staff.id).length === 1 ? '' : 'es' }}
                        </span>
                      </div>
                      <input
                        :id="`preset-search-${staff.id}`"
                        v-model="instrumentPresetQueries[staff.id]"
                        type="text"
                        placeholder="Choose preset..."
                        class="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        @focus="openPresetSearch(staff.id)"
                        @input="openPresetSearch(staff.id)"
                        @blur="closePresetSearchSoon(staff.id)"
                      />

                      <div
                        v-if="activePresetSearchStaffId === staff.id"
                        class="absolute left-0 right-0 top-full z-20 mt-1 max-h-40 overflow-y-auto rounded border border-gray-200 bg-white shadow-lg"
                      >
                        <button
                          v-for="preset in getFilteredInstrumentPresets(staff.id)"
                          :key="preset.fullName"
                          type="button"
                          class="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs text-gray-700 hover:bg-blue-50"
                          @mousedown.prevent="selectPresetForStaff(index, staff.id, preset)"
                        >
                          <span>{{ preset.fullName }}</span>
                          <span class="text-gray-400">{{ preset.abbreviation }}</span>
                        </button>
                        <p
                          v-if="getFilteredInstrumentPresets(staff.id).length === 0"
                          class="px-3 py-2 text-[11px] text-gray-500"
                        >
                          No preset matches. Use the Full name field below for a custom instrument.
                        </p>
                      </div>
                    </div>

                    <div class="mb-1 text-[11px] font-medium uppercase tracking-wide text-gray-500">
                      ...or choose custom name
                    </div>

                    <datalist :id="getInstrumentAutocompleteId(staff.id)">
                      <option
                        v-for="preset in getFilteredInstrumentPresets(staff.id)"
                        :key="preset.fullName"
                        :value="preset.fullName"
                      >
                        {{ preset.abbreviation }}
                      </option>
                    </datalist>
                    
                    <!-- Line 1: Full name (2/3) + Abbreviation (1/3) side by side -->
                    <div class="flex gap-1 mb-1">
                      <input
                        type="text"
                        v-model="staff.fullName"
                        :ref="(el) => setStaffTextInputRef(staff.id, 'fullName', el)"
                        :list="getInstrumentAutocompleteId(staff.id)"
                        @input="handleFullNameInput(index)"
                        @blur="updateAbbreviationFromFullName(index)"
                        placeholder="Full name"
                        class="w-2/3 rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        v-model="staff.abbreviation"
                        :ref="(el) => setStaffTextInputRef(staff.id, 'abbreviation', el)"
                        placeholder="Abbr."
                        class="w-1/3 rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div class="mb-2 flex gap-1">
                      <div class="flex w-2/3 flex-wrap gap-1">
                        <button
                          v-for="symbol in NAME_SYMBOL_OPTIONS"
                          :key="`staff-full-${staff.id}-${symbol.value}`"
                          type="button"
                          :title="symbol.title"
                          class="rounded border border-gray-300 bg-white px-1.5 py-0.5 text-[11px] text-gray-600 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                          @mousedown.prevent="insertStaffNameSymbol(index, staff, 'fullName', symbol.value)"
                        >
                          {{ symbol.label }}
                        </button>
                      </div>
                      <div class="flex w-1/3 flex-wrap gap-1">
                        <button
                          v-for="symbol in NAME_SYMBOL_OPTIONS"
                          :key="`staff-abbr-${staff.id}-${symbol.value}`"
                          type="button"
                          :title="symbol.title"
                          class="rounded border border-gray-300 bg-white px-1.5 py-0.5 text-[11px] text-gray-600 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                          @mousedown.prevent="insertStaffNameSymbol(index, staff, 'abbreviation', symbol.value)"
                        >
                          {{ symbol.label }}
                        </button>
                      </div>
                    </div>
                    
                    <!-- Line 2: Second line (2/3) + Second line Abbr (1/3) -->
                    <div class="flex gap-1">
                      <input
                        type="text"
                        v-model="staff.secondLine"
                        :ref="(el) => setStaffTextInputRef(staff.id, 'secondLine', el)"
                        placeholder="2nd line (e.g., 'in Bb')"
                        class="w-2/3 rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        v-model="staff.secondLineAbbr"
                        :ref="(el) => setStaffTextInputRef(staff.id, 'secondLineAbbr', el)"
                        placeholder="Abbr."
                        class="w-1/3 rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div class="mt-1 flex gap-1">
                      <div class="flex w-2/3 flex-wrap gap-1">
                        <button
                          v-for="symbol in NAME_SYMBOL_OPTIONS"
                          :key="`staff-second-${staff.id}-${symbol.value}`"
                          type="button"
                          :title="symbol.title"
                          class="rounded border border-gray-300 bg-white px-1.5 py-0.5 text-[11px] text-gray-600 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                          @mousedown.prevent="insertStaffNameSymbol(index, staff, 'secondLine', symbol.value)"
                        >
                          {{ symbol.label }}
                        </button>
                      </div>
                      <div class="flex w-1/3 flex-wrap gap-1">
                        <button
                          v-for="symbol in NAME_SYMBOL_OPTIONS"
                          :key="`staff-second-abbr-${staff.id}-${symbol.value}`"
                          type="button"
                          :title="symbol.title"
                          class="rounded border border-gray-300 bg-white px-1.5 py-0.5 text-[11px] text-gray-600 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                          @mousedown.prevent="insertStaffNameSymbol(index, staff, 'secondLineAbbr', symbol.value)"
                        >
                          {{ symbol.label }}
                        </button>
                      </div>
                    </div>

                    <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                      <label class="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          v-model="staff.showFullName"
                          class="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        Show Full Name
                      </label>
                      <label class="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          v-model="staff.showAbbreviatedName"
                          class="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        Show Abbreviated Name
                      </label>
                    </div>

                    <div class="mt-2 flex items-center gap-2">
                      <span class="w-20 text-xs text-gray-600">Name offset</span>
                      <div class="flex items-center gap-1">
                        <span class="text-[11px] text-gray-400">X</span>
                        <input
                          type="number"
                          v-model.number="staff.nameOffsetX"
                          step="1"
                          class="w-16 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <div class="flex items-center gap-1">
                        <span class="text-[11px] text-gray-400">Y</span>
                        <input
                          type="number"
                          v-model.number="staff.nameOffsetY"
                          step="1"
                          class="w-16 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <span class="text-xs text-gray-400">px</span>
                    </div>

                    <div class="mt-2 rounded border border-gray-200 bg-white p-2">
                      <div class="mb-2 text-[11px] font-medium uppercase tracking-wide text-gray-500">Staff Symbols</div>
                      <div class="flex items-center gap-2 mb-2">
                        <span class="text-xs text-gray-600 w-1/3">Clef</span>
                        <select
                          v-model="staff.clef"
                          class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                          <option v-for="opt in CLEF_OPTIONS" :key="opt.value || 'none'" :value="opt.value">
                            {{ opt.label }}
                          </option>
                        </select>
                      </div>
                      <div class="flex items-center gap-2 mb-2">
                        <span class="text-xs text-gray-600 w-1/3">Clef mark</span>
                        <select
                          v-model="staff.clefAnnotation"
                          :disabled="!staff.clef || staff.clef === 'percussion'"
                          :class="[
                            'w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500',
                            (!staff.clef || staff.clef === 'percussion') ? 'bg-gray-100 text-gray-400' : ''
                          ]"
                        >
                          <option v-for="opt in CLEF_ANNOTATION_OPTIONS" :key="opt.value || 'none'" :value="opt.value">
                            {{ opt.label }}
                          </option>
                        </select>
                      </div>
                      <div class="mb-2 flex items-center gap-2">
                        <span class="w-1/3 text-xs text-gray-600">Clef offset</span>
                        <div class="flex w-2/3 items-center gap-1">
                          <span class="text-[11px] text-gray-400">X</span>
                          <input
                            type="number"
                            v-model.number="staff.clefOffsetX"
                            step="1"
                            class="w-16 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                          <span class="text-[11px] text-gray-400">Y</span>
                          <input
                            type="number"
                            v-model.number="staff.clefOffsetY"
                            step="1"
                            class="w-16 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                          <span class="text-xs text-gray-400">px</span>
                        </div>
                      </div>
                      <div class="mb-2 flex items-center gap-2">
                        <span class="text-xs text-gray-600 w-1/3">Clef scale</span>
                        <div class="flex w-2/3 items-center gap-2">
                          <input
                            type="number"
                            v-model.number="staff.clefScale"
                            min="0.1"
                            step="0.05"
                            class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                          <span class="text-[11px] text-gray-400">1 = auto-sized from spatium</span>
                        </div>
                      </div>
                      <div class="mb-2 flex items-center gap-2">
                        <span class="text-xs text-gray-600 w-1/3">Staff spatium</span>
                        <div class="flex w-2/3 items-center gap-2">
                          <input
                            type="number"
                            v-model.number="staff.spatiumOverride"
                            min="0"
                            step="0.5"
                            class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                          <span class="text-[11px] text-gray-400">0 = use global</span>
                        </div>
                      </div>
                      <div class="flex items-center gap-2">
                        <span class="text-xs text-gray-600 w-1/3">Time signature</span>
                        <input
                          type="text"
                          v-model="staff.timeSignature"
                          placeholder="4/4, 6/8, C, C|"
                          class="w-2/3 rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <p class="mt-2 text-[11px] leading-tight text-gray-400">
                        Clefs and time signatures are drawn at the start of every system for this staff. Leave a field empty to hide it.
                      </p>
                    </div>

                    <div class="mt-2 flex items-center justify-between gap-3">
                      <div>
                        <p class="text-xs text-gray-600">Space after staff</p>
                        <p class="text-xs text-gray-400">
                          {{ hasFollowingStaff(index) ? `Between staff ${index + 1} and ${index + 2}` : 'No following staff in this system' }}
                        </p>
                      </div>
                      <div class="flex items-center gap-1">
                        <button
                          type="button"
                          @mousedown="startHoldIncrement(() => adjustStaffGapOverride(index, -5))"
                          @mouseup="stopHoldIncrement"
                          @mouseleave="stopHoldIncrement"
                          class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                          :disabled="!hasFollowingStaff(index) || getStaffGapOverride(index) <= 0"
                          :class="{ 'opacity-50 cursor-not-allowed': !hasFollowingStaff(index) || getStaffGapOverride(index) <= 0 }"
                        >
                          −
                        </button>
                        <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">
                          {{ hasFollowingStaff(index) ? `${getStaffGapOverride(index)}px` : 'n/a' }}
                        </div>
                        <button
                          type="button"
                          @mousedown="startHoldIncrement(() => adjustStaffGapOverride(index, 5))"
                          @mouseup="stopHoldIncrement"
                          @mouseleave="stopHoldIncrement"
                          class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                          :disabled="!hasFollowingStaff(index) || getStaffGapOverride(index) >= 200"
                          :class="{ 'opacity-50 cursor-not-allowed': !hasFollowingStaff(index) || getStaffGapOverride(index) >= 200 }"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        </div>
      </div>
      <div v-else-if="sidebarMode === 'marginalia'" class="p-6">
        <div class="flex flex-col gap-4">
          <div>
            <h2 class="text-xl font-bold text-gray-800">Marginalia</h2>
            <p class="mt-1 text-xs text-gray-500">
              Empty fields stay hidden. Marginalia is rendered only on the first page and pushes the first systems down.
            </p>
          </div>

          <div class="rounded border border-gray-200 bg-white p-3">
            <button
              type="button"
              @click="showMarginalia = !showMarginalia"
              class="flex w-full items-center justify-between"
            >
              <span class="text-xs text-gray-600">Show / hide</span>
              <span
                :class="[
                  'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                  showMarginalia ? 'bg-blue-600' : 'bg-gray-300'
                ]"
              >
                <span
                  :class="[
                    'inline-block h-3 w-3 transform rounded-full bg-white transition-transform',
                    showMarginalia ? 'translate-x-5' : 'translate-x-1'
                  ]"
                ></span>
              </span>
            </button>
          </div>

          <div
            v-for="field in marginaliaFieldOptions"
            :key="field.key"
            class="rounded border border-gray-200 bg-white p-3"
          >
            <div class="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">{{ field.label }}</div>
            <input
              v-model="marginalia[field.key].content"
              type="text"
              :placeholder="field.placeholder"
              class="w-full rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
            <div class="mt-3 flex flex-col gap-2">
              <div class="flex items-center gap-2">
                <span class="text-xs text-gray-600 w-1/3">Font family</span>
                <select
                  v-model="marginalia[field.key].fontFamily"
                  class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option v-for="opt in fontFamilyOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-xs text-gray-600 w-1/3">Text style</span>
                <div class="w-2/3">
                  <TextStyleToggleGroup v-model="marginalia[field.key].textStyles" />
                </div>
              </div>
              <div v-if="MARGINALIA_FIELD_SPECS[field.key].prefix" class="rounded border border-dashed border-gray-200 p-2">
                <div class="mb-2 text-[11px] font-medium uppercase tracking-wide text-gray-500">Prefix</div>
                <input
                  v-model="marginalia[field.key].prefixText"
                  type="text"
                  :placeholder="`${MARGINALIA_FIELD_SPECS[field.key].prefix}:`"
                  class="w-full rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                <div class="mt-2 flex flex-col gap-2">
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-gray-600 w-1/3">Font family</span>
                    <select
                      v-model="marginalia[field.key].prefixFontFamily"
                      class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option v-for="opt in fontFamilyOptions" :key="opt.value" :value="opt.value">
                        {{ opt.label }}
                      </option>
                    </select>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-gray-600 w-1/3">Text style</span>
                    <div class="w-2/3">
                      <TextStyleToggleGroup v-model="marginalia[field.key].prefixTextStyles" />
                    </div>
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs text-gray-600">Text size</span>
                    <div class="flex items-center gap-1">
                      <button
                        type="button"
                        @mousedown="startHoldIncrement(() => adjustMarginaliaPrefixFontSize(field.key, -1))"
                        @mouseup="stopHoldIncrement"
                        @mouseleave="stopHoldIncrement"
                        class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                        :disabled="marginalia[field.key].prefixFontSize <= 10"
                        :class="{ 'opacity-50 cursor-not-allowed': marginalia[field.key].prefixFontSize <= 10 }"
                      >
                        −
                      </button>
                      <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">
                        {{ marginalia[field.key].prefixFontSize }}px
                      </div>
                      <button
                        type="button"
                        @mousedown="startHoldIncrement(() => adjustMarginaliaPrefixFontSize(field.key, 1))"
                        @mouseup="stopHoldIncrement"
                        @mouseleave="stopHoldIncrement"
                        class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                        :disabled="marginalia[field.key].prefixFontSize >= 72"
                        :class="{ 'opacity-50 cursor-not-allowed': marginalia[field.key].prefixFontSize >= 72 }"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs text-gray-600">Move left/right</span>
                    <div class="flex items-center gap-1">
                      <button
                        type="button"
                        @mousedown="startHoldIncrement(() => adjustMarginaliaOffset(field.key, 'prefixX', -5))"
                        @mouseup="stopHoldIncrement"
                        @mouseleave="stopHoldIncrement"
                        class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                      >
                        −
                      </button>
                      <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">
                        {{ formatMarginaliaOffset(marginalia[field.key].prefixX) }}
                      </div>
                      <button
                        type="button"
                        @mousedown="startHoldIncrement(() => adjustMarginaliaOffset(field.key, 'prefixX', 5))"
                        @mouseup="stopHoldIncrement"
                        @mouseleave="stopHoldIncrement"
                        class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs text-gray-600">Move up/down</span>
                    <div class="flex items-center gap-1">
                      <button
                        type="button"
                        @mousedown="startHoldIncrement(() => adjustMarginaliaOffset(field.key, 'prefixY', -5))"
                        @mouseup="stopHoldIncrement"
                        @mouseleave="stopHoldIncrement"
                        class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                      >
                        −
                      </button>
                      <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">
                        {{ formatMarginaliaOffset(marginalia[field.key].prefixY) }}
                      </div>
                      <button
                        type="button"
                        @mousedown="startHoldIncrement(() => adjustMarginaliaOffset(field.key, 'prefixY', 5))"
                        @mouseup="stopHoldIncrement"
                        @mouseleave="stopHoldIncrement"
                        class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs text-gray-600">Text size</span>
                <div class="flex items-center gap-1">
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => adjustMarginaliaFontSize(field.key, -1))"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                    :disabled="marginalia[field.key].fontSize <= 10"
                    :class="{ 'opacity-50 cursor-not-allowed': marginalia[field.key].fontSize <= 10 }"
                  >
                    −
                  </button>
                  <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">
                    {{ marginalia[field.key].fontSize }}px
                  </div>
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => adjustMarginaliaFontSize(field.key, 1))"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                    :disabled="marginalia[field.key].fontSize >= 72"
                    :class="{ 'opacity-50 cursor-not-allowed': marginalia[field.key].fontSize >= 72 }"
                  >
                    +
                  </button>
                </div>
              </div>
              <div v-if="field.key === 'title' || field.key === 'subtitle'" class="flex items-center gap-2">
                <span class="text-xs text-gray-600 w-1/3">Alignment</span>
                <select
                  v-model="marginalia[field.key].align"
                  class="w-2/3 rounded border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option
                    v-for="option in MARGINALIA_ALIGNMENT_OPTIONS"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </option>
                </select>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs text-gray-600">Move left/right</span>
                <div class="flex items-center gap-1">
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => adjustMarginaliaOffset(field.key, 'x', -5))"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  >
                    −
                  </button>
                  <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">
                    {{ formatMarginaliaOffset(marginalia[field.key].x) }}
                  </div>
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => adjustMarginaliaOffset(field.key, 'x', 5))"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  >
                    +
                  </button>
                </div>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs text-gray-600">Move up/down</span>
                <div class="flex items-center gap-1">
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => adjustMarginaliaOffset(field.key, 'y', -5))"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  >
                    −
                  </button>
                  <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">
                    {{ formatMarginaliaOffset(marginalia[field.key].y) }}
                  </div>
                  <button
                    type="button"
                    @mousedown="startHoldIncrement(() => adjustMarginaliaOffset(field.key, 'y', 5))"
                    @mouseup="stopHoldIncrement"
                    @mouseleave="stopHoldIncrement"
                    class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="rounded border border-gray-200 bg-white p-3 flex flex-col gap-2">
            <button
              type="button"
              @click="showMarginaliaFrameBorder = !showMarginaliaFrameBorder"
              class="flex items-center justify-between"
            >
              <span class="text-xs text-gray-600">Show marginalia frame border</span>
              <span
                :class="[
                  'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                  showMarginaliaFrameBorder ? 'bg-blue-600' : 'bg-gray-300'
                ]"
              >
                <span
                  :class="[
                    'inline-block h-3 w-3 transform rounded-full bg-white transition-transform',
                    showMarginaliaFrameBorder ? 'translate-x-5' : 'translate-x-1'
                  ]"
                ></span>
              </span>
            </button>

            <button
              type="button"
              @click="showSystemFrameBorders = !showSystemFrameBorders"
              class="flex items-center justify-between"
            >
              <span class="text-xs text-gray-600">Show system borders</span>
              <span
                :class="[
                  'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                  showSystemFrameBorders ? 'bg-blue-600' : 'bg-gray-300'
                ]"
              >
                <span
                  :class="[
                    'inline-block h-3 w-3 transform rounded-full bg-white transition-transform',
                    showSystemFrameBorders ? 'translate-x-5' : 'translate-x-1'
                  ]"
                ></span>
              </span>
            </button>
          </div>
        </div>
      </div>
      <div v-else-if="sidebarMode === 'presets'" class="p-6">
        <div class="flex flex-col gap-4">
          <div>
            <h2 class="text-xl font-bold text-gray-800">Presets</h2>
            <p class="mt-1 text-xs text-gray-500">Built-in templates and your saved presets.</p>
          </div>

          <p v-if="presetsError" class="text-xs text-red-600">{{ presetsError }}</p>
          <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-2">
              <div
                v-for="folder in presetFolders"
                :key="folder.id"
                class="rounded-lg border border-gray-200 bg-gray-50"
              >
                <button
                  type="button"
                  class="flex w-full items-center justify-between gap-3 px-3 py-2 text-left"
                  @click="togglePresetFolder(folder.id)"
                >
                  <span class="flex items-center gap-2 min-w-0">
                    <svg class="h-4 w-4 flex-shrink-0 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 7.5A2.5 2.5 0 015.5 5H10l2 2h6.5A2.5 2.5 0 0121 9.5v7A2.5 2.5 0 0118.5 19h-13A2.5 2.5 0 013 16.5v-9z" />
                    </svg>
                    <span class="truncate text-sm font-medium text-gray-700">{{ folder.label }}</span>
                  </span>
                  <span class="flex items-center gap-2 flex-shrink-0">
                    <span class="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-gray-500">
                      {{ folder.items.length }}
                    </span>
                    <svg
                      :class="['h-3.5 w-3.5 text-gray-400 transition-transform', openPresetFolderId === folder.id ? 'rotate-180' : '']"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </button>

                <div v-show="openPresetFolderId === folder.id" class="border-t border-gray-200 px-3 pb-3 pt-2">
                  <p v-if="folder.isLoading" class="text-xs text-gray-500">Loading presets…</p>
                  <p v-else-if="folder.items.length === 0" class="text-xs text-gray-500">
                    {{ folder.emptyMessage }}
                  </p>
                  <div v-else class="flex flex-col gap-2">
                    <button
                      v-for="preset in folder.items"
                      :key="preset.id"
                      type="button"
                      @click="activatePreset(preset)"
                      :class="[
                        'rounded border px-3 py-2 text-left transition-colors',
                        activePresetId === preset.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/40'
                      ]"
                    >
                      <div class="text-sm font-medium text-gray-800">{{ preset.name }}</div>
                      <div class="mt-1 text-xs text-gray-500">
                        {{ folder.metaLabel(preset) }}
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </BaseSidebar>

    <!-- Main Content Area -->
    <main class="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden transition-all duration-300" :style="{ paddingRight: drawerOpen ? '400px' : '0' }">
      <!-- Toggle Buttons (Top Right) - positioned relative to drawer -->
      <div
        class="fixed top-3 z-30 flex items-center gap-1.5 print-hidden transition-all duration-300"
        :style="{ right: drawerOpen ? '412px' : '12px' }"
      >
        <!-- Debug Toggle -->
        <button
          type="button"
          @click="showDebugOverlay = !showDebugOverlay"
          v-tooltip="showDebugOverlay ? 'Hide debug overlay' : 'Show debug overlay'"
          :class="[
            'flex h-9 w-9 items-center justify-center rounded-md shadow-lg transition-colors focus:outline-none focus:ring-2',
            showDebugOverlay ? 'bg-orange-500 text-white focus:ring-orange-400' : 'bg-white text-gray-700 border border-gray-300 focus:ring-gray-400'
          ]"
          aria-label="Toggle debug overlay"
        >
          <!-- Bug Icon -->
          <svg class="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19V5m0 14c-3.866 0-7-1.343-7-3V8c0-1.657 3.134-3 7-3s7 1.343 7 3v8c0 1.657-3.134 3-7 3zM5 8h14M5 12h14M5 16h14M9 5V3m6 2V3" />
          </svg>
        </button>
        <!-- Save Button -->
        <button
          type="button"
          @click="openSavePresetDialog"
          v-tooltip="'Save this staff paper as a preset'"
          class="flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 shadow-lg transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Save staff paper"
        >
          <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V7l-4-4z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 3v6h8V3" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 17h8" />
          </svg>
        </button>
        <!-- Print Button -->
        <button
          @click="printPage"
          v-tooltip="'Print the current staff paper'"
          class="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-600 text-white shadow-lg transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          aria-label="Print"
        >
          <!-- Printer Icon -->
          <svg class="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
        </button>
        <button
          @click="drawerOpen = !drawerOpen"
          v-tooltip="drawerOpen ? 'Hide sidebar panels' : 'Show sidebar panels'"
          class="flex h-9 w-9 items-center justify-center rounded-md bg-blue-600 text-white shadow-lg transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          :aria-label="drawerOpen ? 'Close configuration' : 'Open configuration'"
        >
          <svg v-if="drawerOpen" class="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
          <svg v-else class="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      <!-- Header -->
      <header class="mb-1 pl-3 pr-6 pt-3 pb-4 print-hidden">
        <h1 class="text-[1.55rem] font-bold leading-none text-gray-800">
          Staff paper creator
          <span class="ml-2 text-xs font-normal leading-none text-gray-500">v{{ version }}</span>
        </h1>
      </header>

      <!-- Canvas Section -->
      <section class="flex min-h-0 min-w-0 flex-1 flex-col px-3 pr-4">
      <div class="mb-3 -mt-1 flex flex-wrap items-start justify-between gap-3 text-sm text-gray-600 print-hidden">
        <div class="flex flex-col gap-0.5 leading-tight">
          <span>Format: {{ selectedPaperSize }} {{ selectedOrientation }} ({{ displayPaperSize }})</span>
          <span>Staves: {{ staffCountText }}</span>
        </div>
        <div class="ml-auto flex items-center gap-1.5">
          <div class="flex items-center gap-1 rounded-xl border border-gray-200 bg-white/90 p-1 shadow-sm backdrop-blur">
            <button
              v-for="option in renderModeOptions"
              :key="option.value"
              type="button"
              @click="renderMode = option.value"
              :aria-label="`Use ${option.label} rendering`"
              :class="[
                'inline-flex h-8 min-w-18 items-center justify-center rounded-lg px-3 text-[11px] font-semibold tracking-wide transition-all focus:outline-none focus:ring-2 focus:ring-blue-500',
                renderMode === option.value
                  ? 'bg-gradient-to-r from-slate-800 to-slate-700 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              ]"
            >
              {{ option.label }}
            </button>
          </div>
          <div class="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 shadow-sm">
            <input
              v-model.number="zoomPercent"
              type="range"
              min="10"
              max="1000"
              step="10"
              aria-label="Render zoom"
              class="h-2 w-28 cursor-pointer accent-blue-600"
            />
            <span class="w-11 text-right text-[11px] font-semibold text-gray-700">{{ zoomPercent }}%</span>
          </div>
          <button
            v-for="option in zoomOptions"
            :key="option"
            type="button"
            @click="setCanvasZoom(option)"
            v-tooltip="`Set zoom to ${option}%`"
            :aria-label="`Set zoom to ${option}%`"
            :class="[
              'flex h-7 items-center justify-center rounded-md border px-2 text-[10px] font-semibold shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500',
              zoomPercent === option
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50'
            ]"
          >
            {{ option }}%
          </button>
        </div>
      </div>
      <div
        ref="staffContainerRef"
        id="staff-container"
        :class="[
          'flex min-h-0 flex-1 min-w-0 w-full items-stretch justify-center overflow-auto',
          isViewportPanning ? 'cursor-grabbing select-none' : 'cursor-grab'
        ]"
        @wheel.prevent="handleCanvasWheel"
        @pointerdown="handleViewportPointerDown"
        @pointermove="handleViewportPointerMove"
        @pointerup="handleViewportPointerUp"
        @pointercancel="handleViewportPointerUp"
        @lostpointercapture="handleViewportPointerUp"
      >
        <div class="flex min-h-0 min-w-0 w-full max-w-full flex-1 self-stretch">
            <div
              ref="containerRef"
              id="canvas-container"
              :class="[
                'flex h-full min-h-0 min-w-0 flex-1 p-4 box-border',
                isCanvasOverflowingHorizontally ? 'justify-start' : 'justify-center'
              ]"
            :style="{
              width: canvasViewportWidth + 'px',
              maxWidth: '100%',
              height: '100%',
            }"
          >
            <div
              :class="[
                'flex min-h-full min-w-fit gap-6 print:block',
                isCanvasOverflowingHorizontally ? 'justify-start' : 'justify-center'
              ]"
            >
              <div
                v-for="page in pageRenderPlans"
                :key="page.pageIndex"
                class="staff-page-wrapper flex flex-col items-center gap-2"
              >
                <div
                  v-if="pageRenderPlans.length > 1"
                  class="print-hidden text-xs font-medium uppercase tracking-wide text-gray-500"
                >
                  Page {{ page.pageIndex + 1 }}
                </div>
                <div
                  class="staff-page-frame bg-white shadow-lg"
                  :style="{
                    width: canvasDisplayWidth + 'px',
                    height: canvasDisplayHeight + 'px'
                  }"
                >
                  <component
                    :is="renderMode === RENDER_MODES.CANVAS ? 'canvas' : 'div'"
                    :ref="(element) => setSurfaceRef(element, page.pageIndex)"
                    class="staff-page-surface"
                    :data-render-width="paperDimensions.width"
                    :data-render-height="paperDimensions.height"
                    :style="{
                      width: paperDimensions.width + 'px',
                      height: paperDimensions.height + 'px',
                      transformOrigin: 'top left',
                      transform: `scale(${renderDisplayScale})`
                    }"
                  ></component>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </main>

    <SavePresetDialog
      :is-open="isSavePresetDialogOpen"
      :is-saving="isSavingPreset"
      :default-name="defaultPresetName"
      :error-message="savePresetError"
      @close="closeSavePresetDialog"
      @save="saveCurrentPreset"
    />
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, toRaw, watch } from 'vue'
import { Renderer, Stave, Barline } from 'vexflow'
import { PAPER_SIZES, calculatePaperDimensions } from './js/paperUtils.js'
import { useAppMode } from './composables/useAppMode.js'
import { useHitDetection, ELEMENT_TYPES, clearRegistry, registerElement } from './composables/useHitDetection.js'
import { useCanvasEvents } from './composables/useCanvasEvents.js'
import { BUILT_IN_PRESETS } from './utils/builtInPresets.js'
import { createConnectorRenderer, normalizeConnectorOptions, normalizeConnectorVariant } from './utils/connectors.js'
import { INSTRUMENT_PRESETS, findInstrumentPresetByName, getDefaultClefForInstrument, matchesInstrumentQuery } from './utils/instruments.js'
import { NAME_SYMBOL_OPTIONS, insertTextAtInputSelection } from './utils/nameSymbols.js'
import { listStaffPaperPresets, saveStaffPaperPreset } from './utils/presetStorage.js'
import {
  buildBaseGapOverrides,
  buildGroupGapExtras,
  buildZeroGapOverrides,
  createStaffGapSequence,
  fitGapSequenceToHeight,
  getNormalizedStaffGapAfter,
  normalizeGapOverrides,
  resolveSystemSpacing,
} from './utils/staffGapUtils.js'
import {
  buildStaffMetrics,
  calculateTotalStaffHeight,
  resolveStaffClefScale,
} from './utils/staffMetrics.js'
import { alignSystemStaveModifiers, applyStaffModifiersToStave } from './utils/staveModifiers.js'
import { buildCanvasFontString, getTextDecorations, normalizeTextStyles, resolveTextStyles } from './utils/textStyles.js'
import BaseSidebar from './components/BaseSidebar.vue'
import BracketsSidebar from './components/BracketsSidebar.vue'
import SavePresetDialog from './components/SavePresetDialog.vue'
import TextStyleToggleGroup from './components/TextStyleToggleGroup.vue'
import packageJson from '../package.json'

const version = packageJson.version
const DPI = 150
const MARGINALIA_FRAME_GAP = 24
const MARGINALIA_BORDER_COLOR = '#666666'
const MARGINALIA_FIELD_SPECS = Object.freeze({
  title: {
    label: 'Title',
    placeholder: 'Title',
    defaultAlign: 'left',
    defaultFontFamily: 'Georgia, serif',
    defaultFontSize: 28,
    fontWeight: '700',
    fontStyle: 'normal',
    gapAfter: 4,
  },
  subtitle: {
    label: 'Subtitle',
    placeholder: 'Subtitle',
    defaultAlign: 'left',
    defaultFontFamily: 'Georgia, serif',
    defaultFontSize: 16,
    fontWeight: 'normal',
    fontStyle: 'italic',
    gapAfter: 18,
  },
  lyricist: {
    label: 'Lyricist',
    placeholder: 'lyricist: name',
    defaultAlign: 'left',
    defaultFontFamily: 'Georgia, serif',
    defaultFontSize: 14,
    fontWeight: 'normal',
    fontStyle: 'normal',
    gapAfter: 0,
    prefix: 'lyricist',
  },
  composer: {
    label: 'Composer',
    placeholder: 'composer: name',
    defaultAlign: 'right',
    defaultFontFamily: 'Georgia, serif',
    defaultFontSize: 14,
    fontWeight: 'normal',
    fontStyle: 'normal',
    gapAfter: 8,
    prefix: 'composer',
  },
  arranger: {
    label: 'Arranger',
    placeholder: 'arranger: name',
    defaultAlign: 'right',
    defaultFontFamily: 'Georgia, serif',
    defaultFontSize: 14,
    fontWeight: 'normal',
    fontStyle: 'normal',
    gapAfter: 0,
    prefix: 'arranger',
  },
})
const MARGINALIA_RIGHT_ORDER = Object.freeze(['composer', 'arranger'])
const MARGINALIA_SIDEBAR_ORDER = Object.freeze(['title', 'subtitle', 'composer', 'lyricist', 'arranger'])
const marginaliaFieldOptions = Object.freeze(
  MARGINALIA_SIDEBAR_ORDER.map((key) => ({
    key,
    label: MARGINALIA_FIELD_SPECS[key].label,
    placeholder: MARGINALIA_FIELD_SPECS[key].placeholder,
  }))
)

const MARGINALIA_ALIGNMENT_OPTIONS = Object.freeze([
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
])

const createMarginaliaField = (fieldKey, content = '') => {
  const spec = MARGINALIA_FIELD_SPECS[fieldKey]
  const defaultTextStyles = resolveTextStyles({
    fontWeight: spec.fontWeight,
    fontStyle: spec.fontStyle,
  })

  return {
    content,
    x: 0,
    y: 0,
    fontFamily: spec.defaultFontFamily,
    fontSize: spec.defaultFontSize,
    textStyles: [...defaultTextStyles],
    align: spec.defaultAlign,
    prefixText: spec.prefix || '',
    prefixX: 0,
    prefixY: 0,
    prefixFontFamily: spec.defaultFontFamily,
    prefixFontSize: spec.defaultFontSize,
    prefixTextStyles: [...defaultTextStyles],
  }
}

const createMarginaliaState = (input = {}) => ({
  title: {
    ...createMarginaliaField('title'),
    ...(input.title || {}),
  },
  subtitle: {
    ...createMarginaliaField('subtitle'),
    ...(input.subtitle || {}),
  },
  lyricist: {
    ...createMarginaliaField('lyricist'),
    ...(input.lyricist || {}),
  },
  composer: {
    ...createMarginaliaField('composer'),
    ...(input.composer || {}),
  },
  arranger: {
    ...createMarginaliaField('arranger'),
    ...(input.arranger || {}),
  },
})

// Layout constants
const CANVAS_CONTAINER_HORIZONTAL_PADDING = 32
const CANVAS_CONTAINER_VERTICAL_PADDING = 32
const CANVAS_PAGE_GAP = 24
const BRACKET_STAFF_GAP_SPATIUM = 0.5
const BRACKET_EXTRA_LEFT_PX = 1
const NAME_TO_CONNECTOR_SPATIUM = 2
const HANDLE_RADIUS = 8
const STAFF_HIT_PADDING_LEFT = 32
const BRACKET_HIGHLIGHT_PADDING_X = 18
const BRACKET_HIGHLIGHT_PADDING_Y = 8
const RENDER_MODES = Object.freeze({
  CANVAS: 'canvas',
  SVG: 'svg',
})

const drawAlignedBracket = (ctx, x, topY, bottomY, options = {}) => {
  const {
    color = '#000000',
    lineWidth = 2.2,
    hookWidth = 8,
    hookDepth = 6,
    hookVerticalOffset = 2,
    hookStemLength = spatiumValue.value,
    dashed = false
  } = options

  const topHookY = topY - hookVerticalOffset
  const bottomHookY = bottomY + hookVerticalOffset

  ctx.save()
  setRenderContextStrokeStyle(ctx, color)
  setRenderContextLineWidth(ctx, lineWidth)

  if (typeof ctx?.setLineCap === 'function') {
    ctx.setLineCap('round')
  } else if (ctx && 'lineCap' in ctx) {
    ctx.lineCap = 'round'
  }

  if (ctx?.attributes) {
    ctx.attributes['stroke-linejoin'] = 'round'
  } else if (ctx && 'lineJoin' in ctx) {
    ctx.lineJoin = 'round'
  }

  if (dashed) {
    setRenderContextLineDash(ctx, [8, 4])
  }

  ctx.beginPath()
  ctx.moveTo(x, topY)
  ctx.lineTo(x, bottomY)
  ctx.stroke()

  if (hookWidth > 0 && hookDepth > 0) {
    if (hookStemLength > 0) {
      ctx.beginPath()
      ctx.moveTo(x, topHookY)
      ctx.lineTo(x, topHookY + hookStemLength)
      ctx.stroke()
    }

    ctx.beginPath()
    ctx.moveTo(x, topHookY)
    ctx.quadraticCurveTo(x + hookWidth * 0.35, topHookY, x + hookWidth, topHookY - hookDepth)
    ctx.stroke()

    if (hookStemLength > 0) {
      ctx.beginPath()
      ctx.moveTo(x, bottomHookY - hookStemLength)
      ctx.lineTo(x, bottomHookY)
      ctx.stroke()
    }

    ctx.beginPath()
    ctx.moveTo(x, bottomHookY)
    ctx.quadraticCurveTo(x + hookWidth * 0.35, bottomHookY, x + hookWidth, bottomHookY + hookDepth)
    ctx.stroke()
  }

  ctx.restore()
}

const ACCOLADE_CONNECTOR_TYPES = new Set(['BRACKET', 'BRACE'])

const drawContinuousGroupBarlines = (ctx, x, intervals) => {
  if (intervals.length === 0) return

  const sorted = [...intervals].sort((a, b) => a.top - b.top)
  const merged = []

  for (const interval of sorted) {
    const last = merged[merged.length - 1]
    if (!last || interval.top > last.bottom) {
      merged.push({ ...interval })
      continue
    }

    last.bottom = Math.max(last.bottom, interval.bottom)
  }

  ctx.save()
  setRenderContextStrokeStyle(ctx, '#000000')
  setRenderContextLineWidth(ctx, 1.5)

  if (typeof ctx?.setLineCap === 'function') {
    ctx.setLineCap('butt')
  } else if (ctx && 'lineCap' in ctx) {
    ctx.lineCap = 'butt'
  }

  for (const interval of merged) {
    ctx.beginPath()
    ctx.moveTo(x, interval.top)
    ctx.lineTo(x, interval.bottom)
    ctx.stroke()
  }

  ctx.restore()
}

const getFullScoreInterval = (staffPositions = []) => {
  const topPos = staffPositions[0]
  const bottomPos = staffPositions[staffPositions.length - 1]

  if (!topPos || !bottomPos) return null

  return {
    top: topPos.staveTop,
    bottom: bottomPos.staveBottom,
  }
}

const getAccoladeIntervals = (systemGroups = [], staffPositions = []) =>
  systemGroups
    .filter(group => ACCOLADE_CONNECTOR_TYPES.has(group.connectorType))
    .map(group => {
      const topPos = staffPositions[group.startStaffIndex]
      const bottomPos = staffPositions[group.endStaffIndex]

      if (!topPos || !bottomPos) return null

      return {
        top: topPos.staveTop,
        bottom: bottomPos.staveBottom,
      }
    })
    .filter(Boolean)

const getConnectorGapPx = () => spatiumValue.value * BRACKET_STAFF_GAP_SPATIUM

const getPrimaryNameGapPx = () => Math.max(1, nameDistanceSpatium.value) * spatiumValue.value

const getRepeatedSystemDisplayMode = () => 'abbreviated'

const getSystemNameDisplayMode = (systemIndex, primaryDisplayMode = nameDisplayMode.value) => {
  if (systemIndex > 0) return getRepeatedSystemDisplayMode()
  return primaryDisplayMode
}

const normalizeDeskListSpacing = (value = '') => value.replace(/\s*,\s*/g, ', ').trim()

const getStaffDisplayName = (staff, displayMode) => {
  if (!staff) return ''
  if (displayMode === 'abbreviated') {
    return normalizeDeskListSpacing(staff.abbreviation || generateAbbreviation(staff.fullName))
  }

  return normalizeDeskListSpacing(staff.fullName)
}

const isStaffNameVisibleForDisplayMode = (staff, displayMode) => {
  if (!staff) return false

  if (displayMode === 'abbreviated') {
    return staff.showAbbreviatedName !== false
  }

  return staff.showFullName !== false
}

const getGroupDisplayName = (group, displayMode) => {
  if (!group) return ''

  if (displayMode === 'abbreviated') {
    return normalizeDeskListSpacing(group.abbreviation || generateAbbreviation(group.name || ''))
  }

  return normalizeDeskListSpacing(group.name || '')
}

const isGroupNameVisibleForDisplayMode = (group, displayMode) => {
  if (!group) return false

  if (displayMode === 'abbreviated') {
    return group.showGroupAbbreviatedName !== false
  }

  return group.showGroupFullName !== false
}

const getSystemNameGapPx = (systemIndex, displayMode) => {
  if (systemIndex > 0 && displayMode === 'abbreviated') {
    return Math.max(0.5, repeatedNameDistanceSpatium.value) * spatiumValue.value
  }

  return getPrimaryNameGapPx()
}

const getConnectorLineX = (staffLeftX, xOffset = 0) => {
  return staffLeftX - getConnectorGapPx() - BRACKET_EXTRA_LEFT_PX - xOffset
}

const getContinuousLeftBarlineX = staffLeftX => {
  return staffLeftX
}

const getConnectorOffsetPx = (xOffset = 0) => getConnectorGapPx() + BRACKET_EXTRA_LEFT_PX + xOffset

const getVerticalConnectorOffsetPx = group => {
  const xOffset = Number.isFinite(Number(group?.xOffset)) ? Number(group.xOffset) : 0
  const optionXShift = Number.isFinite(Number(group?.connectorOptions?.xShift))
    ? Number(group.connectorOptions.xShift)
    : 0
  const staffOffset = Number.isFinite(Number(group?.connectorOptions?.staffOffset))
    ? Number(group.connectorOptions.staffOffset)
    : 6

  return Math.max(0, staffOffset + xOffset - optionXShift)
}

const getGroupConnectorOffsetPx = group => {
  if (!group || group.connectorType === 'NONE') return 0
  const connectorVariant = normalizeConnectorVariant(
    group.connectorVariant || getDefaultConnectorVariantForType(group.connectorType)
  )
  if (connectorVariant === 'custom-single-v1' || connectorVariant === 'custom-double-v1') {
    return getVerticalConnectorOffsetPx(group)
  }
  return getConnectorOffsetPx(group.xOffset || 0)
}

const getRenderedConnectorX = (group, topStave, fallbackStaffLeftX) => {
  const connectorVariant = normalizeConnectorVariant(
    group?.connectorVariant || getDefaultConnectorVariantForType(group?.connectorType)
  )
  const xOffset = Number.isFinite(Number(group?.xOffset)) ? Number(group.xOffset) : 0
  const optionXShift = Number.isFinite(Number(group?.connectorOptions?.xShift))
    ? Number(group.connectorOptions.xShift)
    : 0
  const staffLeftX = typeof topStave?.getX === 'function' ? topStave.getX() : fallbackStaffLeftX

  if (connectorVariant === 'custom-single-v1' || connectorVariant === 'custom-double-v1') {
    const staffOffset = Number.isFinite(Number(group?.connectorOptions?.staffOffset))
      ? Number(group.connectorOptions.staffOffset)
      : 6
    return staffLeftX - staffOffset - xOffset + optionXShift
  }

  return getConnectorLineX(staffLeftX, xOffset)
}

const getStaffLabelOffsetPx = (staffIndex, systemGroups = []) => {
  let maxOffset = 0

  for (const group of systemGroups) {
    if (group.connectorType === 'NONE') continue
    if (staffIndex < group.startStaffIndex || staffIndex > group.endStaffIndex) continue
    maxOffset = Math.max(maxOffset, getGroupConnectorOffsetPx(group))
  }

  return maxOffset
}

const getStaffLabelAnchorX = (staffLeftX, staffIndex, systemGroups = []) => {
  return staffLeftX - getStaffLabelOffsetPx(staffIndex, systemGroups)
}

const getRenderedNameGapPx = () => 6
const getRenderedGroupNameGapPx = () => getRenderedNameGapPx() + 6
const getConfiguredSystemIndentPx = (systemIndex, displayMode) => getSystemNameGapPx(systemIndex, displayMode)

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
const renderModeOptions = Object.freeze([
  { value: RENDER_MODES.CANVAS, label: 'Canvas' },
  { value: RENDER_MODES.SVG, label: 'SVG' },
])

const staffPresetOptions = Object.freeze([4, 7, 10, 13, 16, 19, 22, 24])

// UI state
const drawerOpen = ref(true) // Side drawer open by default

const selectedPaperSize = ref('A4')
const selectedOrientation = ref('portrait')
const selectedStaffOption = ref(String(staffPresetOptions[0]))
const customStaffCountInput = ref('')
const RIGHT_BARLINE_SPAN_MODES = Object.freeze({
  GROUPS_ONLY: 'groups-only',
  FULL_SCORE: 'full-score',
})
const showLeftBarline = ref(false)
const showRightBarline = ref(false)
const rightBarlineSpanMode = ref(RIGHT_BARLINE_SPAN_MODES.GROUPS_ONLY)
const verticalAlignment = ref('top') // 'spread' or 'top'
const interStaveSpacing = ref(0) // 0 = default, -1 = auto (calculated based on vertical alignment), 1+ = manual spacing in pixels
const legacyCustomStaffGaps = ref([])
const showDebugOverlay = ref(false) // Debug visualization toggle
const renderMode = ref(RENDER_MODES.SVG)
const spatiumValue = ref(10) // Default VexFlow spacing (Tables.STAVE_LINE_DISTANCE) - distance between lines within a staff
const spaceAboveStaffLn = ref(4) // VexFlow default: 4 line-units of "headroom" above the top staff line (for ledger lines, stems, etc.)
const spaceBelowStaffLn = ref(4) // VexFlow default: 4 line-units of space below the bottom staff line (for ledger lines, lyrics, etc.)
const marginTop = ref(80)
const marginRight = ref(80)
const marginBottom = ref(80)
const marginLeft = ref(80)

const surfaceRefs = ref([])
const containerRef = ref(null)
const staffContainerRef = ref(null)

// Container sizing state
const canvasDisplayWidth = ref(0)
const canvasDisplayHeight = ref(0)
const canvasViewportWidth = ref(0)
const renderSurfaceRef = computed(() => surfaceRefs.value[0] ?? null)
const renderDisplayScale = computed(() => {
  const naturalWidth = paperDimensions.value.width
  if (!naturalWidth) return 1
  return canvasDisplayWidth.value / naturalWidth
})
let staffContainerResizeObserver = null
const isViewportPanning = ref(false)
const viewportPanState = ref({
  pointerId: null,
  startX: 0,
  startY: 0,
  startScrollLeft: 0,
  startScrollTop: 0,
})

const getSurfaceRenderSize = (surface) => {
  if (!surface) {
    return { width: 0, height: 0 }
  }

  const datasetWidth = Number(surface.dataset?.renderWidth)
  const datasetHeight = Number(surface.dataset?.renderHeight)

  if (Number.isFinite(datasetWidth) && Number.isFinite(datasetHeight) && datasetWidth > 0 && datasetHeight > 0) {
    return { width: datasetWidth, height: datasetHeight }
  }

  if ('width' in surface && 'height' in surface) {
    return {
      width: Number(surface.width) || 0,
      height: Number(surface.height) || 0,
    }
  }

  return {
    width: paperDimensions.value.width,
    height: paperDimensions.value.height,
  }
}

const toSurfaceCoords = (event, surface) => {
  const rect = surface.getBoundingClientRect()
  const { width, height } = getSurfaceRenderSize(surface)
  const scaleX = width / rect.width
  const scaleY = height / rect.height

  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  }
}

const canPanViewport = (element) => {
  if (!element) return false
  return element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight
}

const isInteractiveCanvasTarget = (event) => {
  if (!isBracketsMode.value) return false

  const activeSurface = renderSurfaceRef.value
  if (!activeSurface) return false
  if (event.target !== activeSurface && !activeSurface.contains(event.target)) return false

  const coords = toSurfaceCoords(event, activeSurface)
  return Boolean(findElementAt(coords.x, coords.y))
}

const handleViewportPointerDown = (event) => {
  const viewport = staffContainerRef.value
  if (!viewport || event.button !== 0 || !canPanViewport(viewport) || isInteractiveCanvasTarget(event)) {
    return
  }

  viewportPanState.value = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    startScrollLeft: viewport.scrollLeft,
    startScrollTop: viewport.scrollTop,
  }

  isViewportPanning.value = true
  viewport.setPointerCapture?.(event.pointerId)
  event.preventDefault()
}

const handleViewportPointerMove = (event) => {
  const viewport = staffContainerRef.value
  const panState = viewportPanState.value

  if (!viewport || !isViewportPanning.value || panState.pointerId !== event.pointerId) {
    return
  }

  const deltaX = event.clientX - panState.startX
  const deltaY = event.clientY - panState.startY
  viewport.scrollLeft = panState.startScrollLeft - deltaX
  viewport.scrollTop = panState.startScrollTop - deltaY
  event.preventDefault()
}

const handleViewportPointerUp = (event) => {
  const viewport = staffContainerRef.value
  const panState = viewportPanState.value

  if (!isViewportPanning.value || panState.pointerId !== event.pointerId) {
    return
  }

  viewport?.releasePointerCapture?.(event.pointerId)
  isViewportPanning.value = false
  viewportPanState.value = {
    pointerId: null,
    startX: 0,
    startY: 0,
    startScrollLeft: 0,
    startScrollTop: 0,
  }
}

// ============================================================================
// INSTRUMENT NAMES FEATURE
// ============================================================================

/**
 * Auto-generate abbreviation from full instrument name
 * Uses common abbreviation patterns from orchestral scores
 */
const generateAbbreviation = (fullName) => {
  if (!fullName || fullName.trim() === '') return ''
  
  // Check if there's a preset match first
  const preset = findInstrumentPresetByName(fullName)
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
const instrumentPresetQueries = ref({})
const collapsedStaffCards = ref({})
const staffTextInputRefs = ref({})
const hoveredStaffFromSidebar = ref(null)
const instrumentNamesAccordionOpen = ref(false) // Accordion state
const formattingAccordionOpen = ref(false) // Nested accordion: Formatting
const assignInstrumentsAccordionOpen = ref(false) // Nested accordion: Assign instruments to staves
const pageSettingsAccordionOpen = ref(false) // Page Settings accordion - closed by default
const stavesAccordionOpen = ref(false) // Staves accordion - closed by default
const bracketsAccordionOpen = ref(false)
const nameDistanceSpatium = ref(1.5) // Distance between name and staff in spatium units (min 1)
const repeatedNameDistanceSpatium = ref(1)
const abbreviateAfterFirstSystem = ref(false)
const zoomPercent = ref(100)
const zoomOptions = Object.freeze([50, 100, 200, 400])
const marginalia = ref(createMarginaliaState())
const showMarginalia = ref(true)
const showMarginaliaFrameBorder = ref(false)
const showSystemFrameBorders = ref(false)

const isStaffCardCollapsed = (staffId) => collapsedStaffCards.value[staffId] !== false

const toggleStaffCardCollapse = (staffId) => {
  collapsedStaffCards.value = {
    ...collapsedStaffCards.value,
    [staffId]: !isStaffCardCollapsed(staffId),
  }
}

const handleHoverStaffFromSidebar = (staffId) => {
  hoveredStaffFromSidebar.value = staffId
}

const getStaffTextInputRefKey = (staffId, field) => `${staffId}:${field}`

const setStaffTextInputRef = (staffId, field, element) => {
  const key = getStaffTextInputRefKey(staffId, field)
  if (element) {
    staffTextInputRefs.value[key] = element
  } else {
    delete staffTextInputRefs.value[key]
  }
}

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
  const group = cloneValue(groups.value.find(g => g.id === bracketId))
  
  if (!group) return
  
  // Calculate nearest stave to drag position
  const staffCount = staves.value.length
  const pagePlan = pageRenderPlans.value[0]
  const config = pagePlan?.layout?.config
  const gapSequence = pagePlan?.layout?.gapSequence ?? []
  const staffMetrics = pagePlan?.layout?.staffMetrics ?? buildCurrentStaffMetrics(staffCount)

  if (!config) return
  
  // Find nearest stave to the drag Y position
  let nearestIndex = 0
  let minDistance = Infinity
  let currentY = config.marginTop + (pagePlan?.layout?.reservedTopHeight ?? 0) + config.topSpacing
  
  for (let i = 0; i < staffCount; i++) {
    const staveY = currentY
    const metrics = staffMetrics[i]
    const staveCenter = staveY + metrics.spaceAbovePx + metrics.staffHeight / 2
    const distance = Math.abs(position.y - staveCenter)
    
    if (distance < minDistance) {
      minDistance = distance
      nearestIndex = i
    }

    currentY += metrics.fullStaffHeight + (gapSequence[i] ?? 0)
  }
  
  // Update bracket based on which handle was dragged
  if (handle.handleType === 'TOP') {
    // Allow collapsing onto the same staff, but not past the bottom handle.
    if (nearestIndex <= group.endStaffIndex) {
      group.startStaffIndex = nearestIndex
    }
  } else if (handle.handleType === 'BOTTOM') {
    // Allow collapsing onto the same staff, but not above the top handle.
    if (nearestIndex >= group.startStaffIndex) {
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
    
  }

  syncGroupsAcrossSystems(
    groups.value.map(existingGroup =>
      existingGroup.id === bracketId ? group : existingGroup
    )
  )
}

// Initialize render-surface event handling (only active in brackets mode)
useCanvasEvents(renderSurfaceRef, send, isBracketsMode, selectedBracketType, {
  onDragEnd: handleDragEnd,
  getRenderSize: getSurfaceRenderSize,
})

// ============================================================================
// MULTI-SYSTEM LAYOUT
// ============================================================================

// Number of systems (rows of staves) per page
const systemsPerPage = ref(1)
const systemSpacing = ref(50) // Gap between systems in pixels
const selectedSystemIndex = ref(0) // Which system is selected for editing in sidebar

// Systems array. Group definitions are intentionally kept identical across
// all systems, while measure ranges remain available for future divergence.
const systems = ref([
  {
    id: 'system-0',
    measureRange: null, // Future: { start: 1, end: 4 }
    groups: []
  }
])

function getSystemGroupsForIndex(systemIndex = 0) {
  const primaryGroups = systems.value[0]?.groups
  if (Array.isArray(primaryGroups) && primaryGroups.length > 0) {
    return primaryGroups
  }

  const fallbackSystem = systems.value.find(system => Array.isArray(system?.groups) && system.groups.length > 0)
  return Array.isArray(fallbackSystem?.groups) ? fallbackSystem.groups : []
}

function syncGroupsAcrossSystems(sourceGroups = []) {
  const normalizedGroups = Array.from(sourceGroups || []).map(group =>
    normalizeGroupDefinition(toRaw(group))
  )

  systems.value = systems.value.map(system => ({
    ...system,
    groups: cloneValue(normalizedGroups),
  }))
}

// Watch for systemsPerPage changes to add/remove systems
watch(systemsPerPage, (newCount, oldCount) => {
  if (newCount > oldCount) {
    // Add new systems, copying the shared group set.
    for (let i = oldCount; i < newCount; i++) {
      systems.value.push({
        id: `system-${Date.now()}-${i}`,
        measureRange: null,
        groups: cloneValue(toRaw(getSystemGroupsForIndex(0))),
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

// Group definitions are global across all rendered systems.
const groups = computed(() => getSystemGroupsForIndex(selectedSystemIndex.value))

// Current bracket type for UI binding
const currentBracketType = ref(null)

// Handle bracket type changes from sidebar
const handleBracketTypeChange = (type) => {
  currentBracketType.value = type

  if (type && !isBracketsMode.value) {
    enterBracketsMode()
  } else if (!type && isBracketsMode.value) {
    exitToConfigMode()
  }

  setBracketType(type)
}

const deleteGroup = (groupId) => {
  syncGroupsAcrossSystems(
    getSystemGroupsForIndex(selectedSystemIndex.value).filter(group => group.id !== groupId)
  )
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
  syncGroupsAcrossSystems(
    getSystemGroupsForIndex(selectedSystemIndex.value).map(group =>
      group.id === updatedGroup.id ? { ...updatedGroup } : group
    )
  )
}

const handleUpdateGroupSpaceAfter = ({ groupId, value }) => {
  setGroupSpaceAfter(groupId, value)
}

const getDefaultConnectorVariantForType = (connectorType) => {
  if (connectorType === 'BRACKET') return 'custom-bracket-v1'
  if (connectorType === 'SINGLE') return 'custom-single-v1'
  if (connectorType === 'DOUBLE') return 'custom-double-v1'
  return 'native'
}

// Create a new bracket group and apply it to all rendered systems.
const createBracketGroup = (startIndex, endIndex, connectorType) => {
  const resolvedConnectorType = connectorType || currentBracketType.value
  const group = {
    id: `group-${Date.now()}`,
    startStaffIndex: Math.min(startIndex, endIndex),
    endStaffIndex: Math.max(startIndex, endIndex),
    connectorType: resolvedConnectorType,
    connectorVariant: getDefaultConnectorVariantForType(resolvedConnectorType),
    connectorOptions: {},
    name: '',
    abbreviation: '',
    showGroupName: false,
    showGroupFullName: false,
    showGroupAbbreviatedName: false,
    invisible: false,
    fontSize: 24,
    textStyles: [],
    nameOffsetX: 0,
    nameOffsetY: 0,
    xOffset: 0,  // Horizontal offset in pixels (0 = default position)
    spaceAfter: 0,
  }
  syncGroupsAcrossSystems([
    ...getSystemGroupsForIndex(selectedSystemIndex.value),
    group,
  ])
  console.log('[Brackets] Created group across all systems:', group)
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
      send({ type: 'RESET_CREATION_STATE' })
    }
  }
  
  previouslySelectingEnd = currentlySelectingEnd
})

const sidebarModes = Object.freeze([
  { id: 'config', label: 'Configuration', tooltip: 'Open page and staff layout controls' },
  { id: 'marginalia', label: 'Marginalia', tooltip: 'Edit title, subtitle, and credits' },
  { id: 'presets', label: 'Presets', tooltip: 'Browse built-in and saved presets' },
])
const sidebarMode = ref('config')
const handleSidebarModeChange = (modeId) => {
  if (!sidebarModes.some(mode => mode.id === modeId)) return
  sidebarMode.value = modeId
}

// Global font settings for instrument names - FIRST LINE
const nameFontFamily = ref('serif') // Shared by both lines
const nameFontSize = ref(24) // First line font size (px)
const nameFontWeight = ref('normal') // 'normal' | 'bold'
const nameFontStyle = ref('normal') // 'normal' | 'italic'
const nameTextDecorations = ref([])

// Global font settings for instrument names - SECOND LINE
const secondLineFontFamily = ref('serif') // Second line font family
const secondLineFontSize = ref(12) // Second line font size (px)
const secondLineFontWeight = ref('normal') // 'normal' | 'bold'
const secondLineFontStyle = ref('normal') // 'normal' | 'italic'
const secondLineTextDecorations = ref([])
const useSecondLineInAbbr = ref(false) // Global: show second line in abbreviated mode
const moveSecondLineToFirst = ref(false) // Global: append second line to first line in abbreviated mode
const builtInPresets = BUILT_IN_PRESETS
const savedPresets = ref([])
const presetsLoading = ref(false)
const presetsError = ref('')
const activePresetId = ref(null)
const openPresetFolderId = ref(null)
const activePresetSearchStaffId = ref(null)
let presetSearchCloseTimeoutId = null

const PRESET_FOLDER_DEFINITIONS = Object.freeze([
  {
    id: 'my-presets',
    label: 'My Presets',
    presetIds: null,
    emptyMessage: 'No templates saved yet.',
    isSaved: true,
  },
  {
    id: 'empty-staves',
    label: 'Empty staves',
    presetIds: [
      'example-8-line',
      'example-9-line',
      'example-10-line',
      'example-12-line',
      'example-14-line',
      'example-16-line',
    ],
    emptyMessage: 'No built-in templates in this folder.',
    isSaved: false,
  },
  {
    id: 'solo-chamber',
    label: 'Solo & Chamber',
    presetIds: [
      'template-piano-solo',
      'template-two-pianos',
      'template-voice-and-piano',
      'template-string-quartet',
      'template-string-quintet',
      'template-woodwind-quintet',
    ],
    emptyMessage: 'No built-in templates in this folder.',
    isSaved: false,
  },
  {
    id: 'orchestra',
    label: 'Orchestra',
    presetIds: [
      'template-string-orchestra',
      'template-classical-orchestra',
      'template-regular-orchestra',
      'template-large-orchestra',
    ],
    emptyMessage: 'No built-in templates in this folder.',
    isSaved: false,
  },
])

const builtInPresetMap = new Map(builtInPresets.map((preset) => [preset.id, preset]))

const presetFolders = computed(() =>
  PRESET_FOLDER_DEFINITIONS.map((folder) => ({
    ...folder,
    items: folder.isSaved
      ? savedPresets.value
      : (folder.presetIds || []).map((id) => builtInPresetMap.get(id)).filter(Boolean),
    isLoading: folder.isSaved ? presetsLoading.value : false,
    metaLabel: folder.isSaved
      ? (preset) => `Saved ${formatPresetTimestamp(preset.updatedAt)}`
      : () => 'Built-in template',
  }))
)

const togglePresetFolder = (folderId) => {
  openPresetFolderId.value = openPresetFolderId.value === folderId ? null : folderId
}

// Font family options
const fontFamilyOptions = Object.freeze([
  { value: 'serif', label: 'Serif' },
  { value: 'sans-serif', label: 'Sans-serif' },
  { value: 'Times New Roman, serif', label: 'Times New Roman' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: 'Arial, sans-serif', label: 'Arial' },
  { value: 'Helvetica, sans-serif', label: 'Helvetica' },
])

const createTextStyleModel = (fontWeightRef, fontStyleRef, decorationRef) => computed({
  get: () => resolveTextStyles({
    fontWeight: fontWeightRef.value,
    fontStyle: fontStyleRef.value,
    decorations: decorationRef.value,
  }),
  set: (styles) => {
    const normalized = normalizeTextStyles(styles)
    fontWeightRef.value = normalized.includes('bold') ? 'bold' : 'normal'
    fontStyleRef.value = normalized.includes('italic') ? 'italic' : 'normal'
    decorationRef.value = getTextDecorations(normalized)
  },
})

const nameTextStyleModel = createTextStyleModel(nameFontWeight, nameFontStyle, nameTextDecorations)
const secondLineTextStyleModel = createTextStyleModel(secondLineFontWeight, secondLineFontStyle, secondLineTextDecorations)

const CLEF_OPTIONS = Object.freeze([
  { value: '', label: 'None' },
  { value: 'treble', label: 'Treble' },
  { value: 'bass', label: 'Bass' },
  { value: 'alto', label: 'Alto' },
  { value: 'tenor', label: 'Tenor' },
  { value: 'percussion', label: 'Percussion' },
  { value: 'soprano', label: 'Soprano' },
  { value: 'mezzo-soprano', label: 'Mezzo-soprano' },
  { value: 'baritone-c', label: 'Baritone C' },
  { value: 'baritone-f', label: 'Baritone F' },
  { value: 'subbass', label: 'Subbass' },
  { value: 'french', label: 'French violin' },
])

const CLEF_ANNOTATION_OPTIONS = Object.freeze([
  { value: '', label: 'None' },
  { value: '8va', label: '8va' },
  { value: '8vb', label: '8vb' },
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
  nameOffsetX: -2,
  nameOffsetY: 0,
  spatiumOverride: 0,
  clefScale: 1,
  clefOffsetX: 0,
  clefOffsetY: 0,
  clef: '',
  clefAnnotation: '',
  timeSignature: '',
  showName: true,
  showFullName: true,
  showAbbreviatedName: true,
  gapAfter: 0,
})

const normalizeClef = (value = '') =>
  CLEF_OPTIONS.some(option => option.value === value) ? value : ''

const normalizeClefAnnotation = (value = '') =>
  CLEF_ANNOTATION_OPTIONS.some(option => option.value === value) ? value : ''

const normalizeTimeSignatureSpec = (value = '') => {
  const raw = typeof value === 'string' ? value.trim() : ''
  if (!raw) return ''

  if (/^\d+\s*\/\s*\d+$/.test(raw)) {
    return raw.replace(/\s+/g, '')
  }

  if (/^c$/i.test(raw) || /^common$/i.test(raw)) {
    return 'C'
  }

  if (/^c\|$/i.test(raw) || /^cut$/i.test(raw) || /^cuttime$/i.test(raw) || /^allabreve$/i.test(raw)) {
    return 'C|'
  }

  return ''
}

const normalizeStaffDefinition = (staff = {}, index = 0) => {
  const base = createStaffDefinition(index)
  const gapAfter = Number(staff?.gapAfter ?? 0)
  const legacyShowName = staff?.showName ?? base.showName
  const nameOffsetX = Number(staff?.nameOffsetX ?? base.nameOffsetX)
  const nameOffsetY = Number(staff?.nameOffsetY ?? base.nameOffsetY)
  const spatiumOverride = Number(staff?.spatiumOverride ?? base.spatiumOverride)
  const clefScale = Number(staff?.clefScale ?? base.clefScale)
  const clefOffsetX = Number(staff?.clefOffsetX ?? base.clefOffsetX)
  const clefOffsetY = Number(staff?.clefOffsetY ?? base.clefOffsetY)

  return {
    ...base,
    ...staff,
    clef: normalizeClef(staff?.clef),
    clefAnnotation: normalizeClefAnnotation(staff?.clefAnnotation),
    timeSignature: typeof staff?.timeSignature === 'string' ? staff.timeSignature : '',
    nameOffsetX: Number.isFinite(nameOffsetX) ? nameOffsetX : -2,
    nameOffsetY: Number.isFinite(nameOffsetY) ? nameOffsetY : 0,
    spatiumOverride: Number.isFinite(spatiumOverride) ? Math.max(0, spatiumOverride) : 0,
    clefScale: Number.isFinite(clefScale) && clefScale > 0 ? clefScale : 1,
    clefOffsetX: Number.isFinite(clefOffsetX) ? clefOffsetX : 0,
    clefOffsetY: Number.isFinite(clefOffsetY) ? clefOffsetY : 0,
    showFullName: staff?.showFullName ?? legacyShowName,
    showAbbreviatedName: staff?.showAbbreviatedName ?? legacyShowName,
    gapAfter: Number.isFinite(gapAfter) ? Math.max(0, gapAfter) : 0,
  }
}

const getFilteredInstrumentPresets = (staffId) => {
  const query = instrumentPresetQueries.value[staffId] || ''
  return INSTRUMENT_PRESETS.filter((preset) => matchesInstrumentQuery(preset, query))
}

const getInstrumentAutocompleteId = (staffId) => `instrument-preset-options-${staffId}`

const setSurfaceRef = (element, index) => {
  if (element) {
    surfaceRefs.value[index] = element
    return
  }

  if (index >= 0 && index < surfaceRefs.value.length) {
    surfaceRefs.value[index] = null
  }
}

const hasFollowingStaff = (staffIndex) => staffIndex < (staffCount.value ?? 0) - 1
const customStaffGaps = computed(() =>
  buildBaseGapOverrides(
    staffCount.value ?? 0,
    staves.value,
    legacyCustomStaffGaps.value
  )
)

const buildCurrentStaffMetrics = (count = staffCount.value ?? 0, staffDefinitions = staves.value) =>
  buildStaffMetrics(
    count,
    staffDefinitions,
    spatiumValue.value,
    spaceAboveStaffLn.value,
    spaceBelowStaffLn.value
  )

const groupGapExtras = computed(() =>
  buildGroupGapExtras(
    staffCount.value ?? 0,
    systems.value
  )
)

const calculateSystemRenderPlan = (dimensions, systemsOnPage, reservedTopHeight = 0) => {
  const margins = getCurrentMargins()
  const minimumSystemSpacing = Math.max(0, Number(systemSpacing.value) || 0)
  const totalSystemSpacing = Math.max(0, systemsOnPage - 1) * minimumSystemSpacing
  const availablePageHeight = Math.max(
    0,
    dimensions.height - margins.top - margins.bottom - reservedTopHeight
  )
  const slotUsableHeight = Math.max(
    0,
    availablePageHeight - totalSystemSpacing
  )
  const perSystemUsableHeight = systemsOnPage > 0 ? slotUsableHeight / systemsOnPage : 0
  const staffMetrics = buildCurrentStaffMetrics(staffCount.value ?? 0)
  const totalStaffHeight = calculateTotalStaffHeight(staffMetrics)
  const usableWidth = Math.max(0, dimensions.width - margins.left - margins.right)
  const config = {
    staffCount: staffCount.value ?? 0,
    staffWidth: usableWidth,
    marginTop: margins.top,
    marginRight: margins.right,
    marginBottom: margins.bottom,
    marginLeft: margins.left,
    topSpacing: 0,
    spaceAboveLn: spaceAboveStaffLn.value,
    spaceBelowLn: spaceBelowStaffLn.value,
  }
  let resolvedBaseGap = interStaveSpacing.value >= 0 ? interStaveSpacing.value : 0
  const explicitGapOverrides = customStaffGaps.value
  const extraGroupGaps = groupGapExtras.value

  if (interStaveSpacing.value < 0) {
    const gapCount = Math.max(0, config.staffCount - 1)
    const explicitSum = explicitGapOverrides.reduce((sum, gap) => sum + Math.max(0, Number(gap) || 0), 0)
    const extraSum = extraGroupGaps.reduce((sum, gap) => sum + Math.max(0, Number(gap) || 0), 0)
    const explicitCount = explicitGapOverrides.reduce(
      (count, gap) => count + ((Number(gap) || 0) > 0 ? 1 : 0),
      0
    )
    const unspecifiedCount = Math.max(0, gapCount - explicitCount)

    if (config.staffCount <= 1) {
      resolvedBaseGap = 0
    } else if (verticalAlignment.value === 'spread') {
      resolvedBaseGap = unspecifiedCount > 0
        ? Math.max(
            0,
            (
              perSystemUsableHeight
              - totalStaffHeight
              - explicitSum
              - extraSum
            ) / unspecifiedCount
          )
        : 0
    } else {
      const averageStaffHeight = config.staffCount > 0 ? totalStaffHeight / config.staffCount : 0
      const preferredGap = Math.max(20, averageStaffHeight * 0.5)
      const maxGapToFit = unspecifiedCount > 0
        ? (
            perSystemUsableHeight
            - totalStaffHeight
            - explicitSum
            - extraSum
          ) / unspecifiedCount
        : 0
      resolvedBaseGap = Math.min(preferredGap, Math.max(5, maxGapToFit))
    }
  }

  const gapSequence = createStaffGapSequence(
    config.staffCount,
    resolvedBaseGap,
    explicitGapOverrides,
    extraGroupGaps
  )
  const maxTotalGapHeight = Math.max(
    0,
    perSystemUsableHeight - totalStaffHeight
  )
  const fittedGapSequence = fitGapSequenceToHeight(gapSequence, maxTotalGapHeight)
  const systemHeight = totalStaffHeight + fittedGapSequence.reduce((sum, gap) => sum + gap, 0)
  const resolvedSystemSpacing = resolveSystemSpacing({
    systemsOnPage,
    minimumSpacing: minimumSystemSpacing,
    availableHeight: availablePageHeight,
    systemHeight,
    shouldSpread: verticalAlignment.value === 'spread',
  })

  return {
    config: {
      ...config,
      staffGap: resolvedBaseGap,
    },
    staffMetrics,
    gapSequence: fittedGapSequence,
    systemHeight,
    resolvedSystemSpacing,
    availableHeight: perSystemUsableHeight,
    reservedTopHeight,
    fits: systemHeight <= perSystemUsableHeight + 0.5,
  }
}

const buildPageRenderPlans = () => {
  const dimensions = paperDimensions.value
  const requestedSystems = Math.max(1, Number(systemsPerPage.value) || 1)
  const count = staffCount.value
  const margins = getCurrentMargins()

  if (!count || !dimensions?.width || !dimensions?.height) {
    return []
  }

  const plans = []
  let remainingSystems = requestedSystems
  let nextSystemIndex = 0

  while (remainingSystems > 0) {
    let systemsOnPage = remainingSystems
    const marginaliaLayout = plans.length === 0
      ? calculateMarginaliaLayout(dimensions, margins)
      : createEmptyMarginaliaLayout(dimensions, margins)
    let pageLayout = calculateSystemRenderPlan(
      dimensions,
      systemsOnPage,
      marginaliaLayout.reservedTopHeight
    )

    while (systemsOnPage > 1 && !pageLayout.fits) {
      systemsOnPage -= 1
      pageLayout = calculateSystemRenderPlan(
        dimensions,
        systemsOnPage,
        marginaliaLayout.reservedTopHeight
      )
    }

    plans.push({
      pageIndex: plans.length,
      startSystemIndex: nextSystemIndex,
      systemCount: systemsOnPage,
      layout: pageLayout,
      marginaliaLayout,
    })

    remainingSystems -= systemsOnPage
    nextSystemIndex += systemsOnPage
  }

  return plans
}

const pageRenderPlans = computed(() => buildPageRenderPlans())
const canvasContentWidth = computed(() => {
  const pageCount = pageRenderPlans.value.length
  if (pageCount <= 0) return 0

  return (pageCount * canvasDisplayWidth.value) + (Math.max(0, pageCount - 1) * CANVAS_PAGE_GAP)
})
const isCanvasOverflowingHorizontally = computed(() => {
  const availableContentWidth = Math.max(0, canvasViewportWidth.value - CANVAS_CONTAINER_HORIZONTAL_PADDING)
  return canvasContentWidth.value > availableContentWidth
})

const getStaffGapOverride = (staffIndex) => {
  return getNormalizedStaffGapAfter(staffIndex, staves.value)
}

const setStaffGapOverride = (staffIndex, nextValue) => {
  if (!hasFollowingStaff(staffIndex)) return

  const clampedValue = Math.max(0, Math.min(200, nextValue))
  const nextStaves = [...staves.value]
  nextStaves[staffIndex] = {
    ...normalizeStaffDefinition(nextStaves[staffIndex], staffIndex),
    gapAfter: clampedValue,
  }
  staves.value = nextStaves

  const nextLegacy = normalizeGapOverrides(staffCount.value ?? 0, legacyCustomStaffGaps.value)
  if (staffIndex < nextLegacy.length) nextLegacy[staffIndex] = 0
  legacyCustomStaffGaps.value = nextLegacy
}

const adjustStaffGapOverride = (staffIndex, delta) => {
  setStaffGapOverride(staffIndex, getStaffGapOverride(staffIndex) + delta)
}

const resetAllCustomSpacing = () => {
  staves.value = staves.value.map((staff, index) => ({
    ...normalizeStaffDefinition(staff, index),
    gapAfter: 0,
  }))

  systems.value = systems.value.map(system => ({
    ...system,
    groups: (system.groups || []).map(group => ({
      ...group,
      spaceAfter: 0,
    })),
  }))

  legacyCustomStaffGaps.value = buildZeroGapOverrides(staffCount.value ?? 0)
}

const setSpreadSpacingEnabled = (enabled) => {
  if (enabled) {
    verticalAlignment.value = 'spread'
    interStaveSpacing.value = -1
    return
  }

  verticalAlignment.value = 'top'
}

const setGroupSpaceAfter = (groupId, nextValue) => {
  const targetGroup = getSystemGroupsForIndex(selectedSystemIndex.value).find(group => group.id === groupId)
  const staffIndex = Number(targetGroup?.endStaffIndex)

  if (!targetGroup || !hasFollowingStaff(staffIndex)) return

  const clampedValue = Math.max(0, Math.min(200, nextValue))
  systems.value = systems.value.map(system => ({
    ...system,
    groups: (system.groups || []).map(group =>
      group.id === groupId
        ? { ...group, spaceAfter: clampedValue }
        : group
    ),
  }))

  const nextLegacy = normalizeGapOverrides(staffCount.value ?? 0, legacyCustomStaffGaps.value)
  if (staffIndex < nextLegacy.length) nextLegacy[staffIndex] = 0
  legacyCustomStaffGaps.value = nextLegacy
}

const openPresetSearch = (staffId) => {
  if (presetSearchCloseTimeoutId) {
    clearTimeout(presetSearchCloseTimeoutId)
    presetSearchCloseTimeoutId = null
  }
  activePresetSearchStaffId.value = staffId
}

const closePresetSearchSoon = (staffId) => {
  presetSearchCloseTimeoutId = setTimeout(() => {
    if (activePresetSearchStaffId.value === staffId) {
      activePresetSearchStaffId.value = null
    }
  }, 120)
}

/**
 * Apply a preset instrument to a staff
 */
const applyPresetToStaff = (staffIndex, presetFullName) => {
  const preset = findInstrumentPresetByName(presetFullName)
  if (preset && staves.value[staffIndex]) {
    staves.value[staffIndex].fullName = preset.fullName
    staves.value[staffIndex].abbreviation = preset.abbreviation
    staves.value[staffIndex].clef = getDefaultClefForInstrument(preset.fullName)
    staves.value[staffIndex].clefAnnotation = ''
  }
}

const selectPresetForStaff = (staffIndex, staffId, preset) => {
  applyPresetToStaff(staffIndex, preset.fullName)
  instrumentPresetQueries.value[staffId] = preset.fullName
  activePresetSearchStaffId.value = null
}

/**
 * Sync abbreviation live when an autocomplete match is selected.
 */
const handleFullNameInput = (staffIndex) => {
  const staff = staves.value[staffIndex]
  if (!staff) return

  const preset = findInstrumentPresetByName(staff.fullName)
  if (preset) {
    staff.abbreviation = preset.abbreviation
    if (!staff.clef) {
      staff.clef = getDefaultClefForInstrument(preset.fullName)
      staff.clefAnnotation = ''
    }
  }
}

/**
 * Update abbreviation when full name changes (auto-abbreviation)
 */
const updateAbbreviationFromFullName = (staffIndex) => {
  const staff = staves.value[staffIndex]
  if (staff) {
    const preset = findInstrumentPresetByName(staff.fullName)
    staff.abbreviation = preset ? preset.abbreviation : generateAbbreviation(staff.fullName)
    if (!staff.clef && staff.fullName.trim() !== '') {
      staff.clef = getDefaultClefForInstrument(staff.fullName)
      staff.clefAnnotation = ''
    }
  }
}

const insertStaffNameSymbol = (staffIndex, staff, field, symbol) => {
  if (!staff || typeof field !== 'string') return

  const inputElement = staffTextInputRefs.value[getStaffTextInputRefKey(staff.id, field)]
  insertTextAtInputSelection(
    inputElement,
    staff[field],
    symbol,
    (nextValue) => {
      staff[field] = nextValue
    }
  )

  if (field === 'fullName') {
    handleFullNameInput(staffIndex)
  }
}

/**
 * Calculate the width needed for the longest instrument name
 * Returns pixels needed for left margin when auto-indent is enabled
 */
const calculateNameIndent = (ctx, displayMode, systemIndex = 0, systemGroups = []) => {
  if (!autoIndentForNames.value) return 0
  if (!ctx) return 0
  
  let maxRequiredIndent = 0
  const mainFont = buildCanvasFontString({
    fontFamily: nameFontFamily.value,
    fontSize: nameFontSize.value,
    textStyles: nameTextStyleModel.value,
  })

  if (showInstrumentNames.value) {
    for (let staffIndex = 0; staffIndex < staves.value.length; staffIndex += 1) {
      const staff = staves.value[staffIndex]
      if (!isStaffNameVisibleForDisplayMode(staff, displayMode)) continue

      const displayName = getStaffDisplayName(staff, displayMode)
      if (displayName) {
        const width = measureTextWithFont(ctx, displayName, mainFont, nameFontSize.value).width
        const requiredIndent = width + getStaffLabelOffsetPx(staffIndex, systemGroups) + getSystemNameGapPx(systemIndex, displayMode) + 6
        maxRequiredIndent = Math.max(maxRequiredIndent, requiredIndent)
      }
    }
  }

  for (const group of systemGroups) {
    const connectorIndent = getGroupConnectorOffsetPx(group) + getConfiguredSystemIndentPx(systemIndex, displayMode)
    maxRequiredIndent = Math.max(maxRequiredIndent, connectorIndent)

    if (!isGroupNameVisibleForDisplayMode(group, displayMode)) continue

    const displayName = getGroupDisplayName(group, displayMode)
    if (!displayName) continue

    const groupFont = buildCanvasFontString({
      fontFamily: 'serif',
      fontSize: Number.isFinite(Number(group.fontSize)) ? Number(group.fontSize) : 16,
      textStyles: group.textStyles || [],
    })

    const resolvedFontSize = Number.isFinite(Number(group.fontSize)) ? Number(group.fontSize) : 16
    const width = measureTextWithFont(ctx, displayName, groupFont, resolvedFontSize).width
    const requiredIndent = width + getGroupConnectorOffsetPx(group) + getConfiguredSystemIndentPx(systemIndex, displayMode) + 6
    maxRequiredIndent = Math.max(maxRequiredIndent, requiredIndent)
  }

  return maxRequiredIndent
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
  return `${staffCount.value}`
})

const isSavePresetDialogOpen = ref(false)
const isSavingPreset = ref(false)
const savePresetError = ref('')

const defaultPresetName = computed(() => {
  return `${selectedPaperSize.value} ${selectedOrientation.value} - ${staffCount.value ?? 'custom'} staves`
})

const openSavePresetDialog = () => {
  savePresetError.value = ''
  isSavePresetDialogOpen.value = true
}

const closeSavePresetDialog = () => {
  if (isSavingPreset.value) return
  isSavePresetDialogOpen.value = false
  savePresetError.value = ''
}

const cloneValue = (value) => {
  const rawValue = toRaw(value)

  if (typeof structuredClone === 'function') {
    return structuredClone(rawValue)
  }

  return JSON.parse(JSON.stringify(rawValue))
}

const normalizeMarginaliaData = (input = {}) => {
  const source = input?.fields || input
  const normalized = createMarginaliaState(source)

  for (const fieldKey of Object.keys(normalized)) {
    const field = normalized[fieldKey]
    const spec = MARGINALIA_FIELD_SPECS[fieldKey]
    field.content = typeof field.content === 'string' ? field.content : ''
    field.x = Number.isFinite(Number(field.x)) ? Number(field.x) : 0
    field.y = Number.isFinite(Number(field.y)) ? Number(field.y) : 0
    field.fontSize = Number.isFinite(Number(field.fontSize))
      ? Math.max(10, Math.min(72, Number(field.fontSize)))
      : spec.defaultFontSize
    field.fontFamily = typeof field.fontFamily === 'string' && field.fontFamily.trim() !== ''
      ? field.fontFamily
      : spec.defaultFontFamily
    field.textStyles = resolveTextStyles({
      styles: field.textStyles,
      fontWeight: spec.fontWeight,
      fontStyle: spec.fontStyle,
    })
    field.align = MARGINALIA_ALIGNMENT_OPTIONS.some(option => option.value === field.align)
      ? field.align
      : spec.defaultAlign
    field.prefixText = typeof field.prefixText === 'string' ? field.prefixText : (spec.prefix || '')
    field.prefixX = Number.isFinite(Number(field.prefixX)) ? Number(field.prefixX) : 0
    field.prefixY = Number.isFinite(Number(field.prefixY)) ? Number(field.prefixY) : 0
    field.prefixFontSize = Number.isFinite(Number(field.prefixFontSize))
      ? Math.max(10, Math.min(72, Number(field.prefixFontSize)))
      : spec.defaultFontSize
    field.prefixFontFamily = typeof field.prefixFontFamily === 'string' && field.prefixFontFamily.trim() !== ''
      ? field.prefixFontFamily
      : spec.defaultFontFamily
    field.prefixTextStyles = resolveTextStyles({
      styles: field.prefixTextStyles,
      fontWeight: spec.fontWeight,
      fontStyle: spec.fontStyle,
    })
  }

  return normalized
}

const getMarginaliaContentText = (fieldState) => {
  const rawContent = fieldState?.content
  return typeof rawContent === 'string' ? rawContent.trim() : ''
}

const getMarginaliaPrefixText = (fieldState) => {
  const rawPrefix = fieldState?.prefixText
  return typeof rawPrefix === 'string' ? rawPrefix.trim() : ''
}

const formatMarginaliaOffset = (value) => {
  const safeValue = Number.isFinite(Number(value)) ? Number(value) : 0
  return `${safeValue > 0 ? '+' : ''}${safeValue}px`
}

const adjustMarginaliaOffset = (fieldKey, axis, delta) => {
  const field = marginalia.value[fieldKey]
  if (!field || !['x', 'y', 'prefixX', 'prefixY'].includes(axis)) return

  const currentValue = Number.isFinite(Number(field[axis])) ? Number(field[axis]) : 0
  field[axis] = Math.max(-300, Math.min(300, currentValue + delta))
}

const adjustMarginaliaFontSize = (fieldKey, delta) => {
  const field = marginalia.value[fieldKey]
  if (!field) return

  const currentValue = Number.isFinite(Number(field.fontSize)) ? Number(field.fontSize) : MARGINALIA_FIELD_SPECS[fieldKey].defaultFontSize
  field.fontSize = Math.max(10, Math.min(72, currentValue + delta))
}

const adjustMarginaliaPrefixFontSize = (fieldKey, delta) => {
  const field = marginalia.value[fieldKey]
  if (!field) return

  const currentValue = Number.isFinite(Number(field.prefixFontSize))
    ? Number(field.prefixFontSize)
    : MARGINALIA_FIELD_SPECS[fieldKey].defaultFontSize
  field.prefixFontSize = Math.max(10, Math.min(72, currentValue + delta))
}

const getMarginaliaFontString = (fieldKey, fieldState) => {
  const spec = MARGINALIA_FIELD_SPECS[fieldKey]
  const fontSize = Number.isFinite(Number(fieldState?.fontSize))
    ? Number(fieldState.fontSize)
    : spec.defaultFontSize
  const fontFamily = typeof fieldState?.fontFamily === 'string' && fieldState.fontFamily.trim() !== ''
    ? fieldState.fontFamily
    : spec.defaultFontFamily

  return buildCanvasFontString({
    fontFamily,
    fontSize,
    textStyles: resolveTextStyles({
      styles: fieldState?.textStyles,
      fontWeight: spec.fontWeight,
      fontStyle: spec.fontStyle,
    }),
  })
}

const getMarginaliaPrefixFontString = (fieldKey, fieldState) => {
  const spec = MARGINALIA_FIELD_SPECS[fieldKey]
  const fontSize = Number.isFinite(Number(fieldState?.prefixFontSize))
    ? Number(fieldState.prefixFontSize)
    : spec.defaultFontSize
  const fontFamily = typeof fieldState?.prefixFontFamily === 'string' && fieldState.prefixFontFamily.trim() !== ''
    ? fieldState.prefixFontFamily
    : spec.defaultFontFamily

  return buildCanvasFontString({
    fontFamily,
    fontSize,
    textStyles: resolveTextStyles({
      styles: fieldState?.prefixTextStyles,
      fontWeight: spec.fontWeight,
      fontStyle: spec.fontStyle,
    }),
  })
}

const getMarginaliaLineHeight = (fieldKey, fieldState) => {
  const spec = MARGINALIA_FIELD_SPECS[fieldKey]
  const fontSize = Number.isFinite(Number(fieldState?.fontSize))
    ? Number(fieldState.fontSize)
    : spec.defaultFontSize

  return Math.ceil(fontSize * 1.2)
}

const getMarginaliaPrefixLineHeight = (fieldKey, fieldState) => {
  const spec = MARGINALIA_FIELD_SPECS[fieldKey]
  const fontSize = Number.isFinite(Number(fieldState?.prefixFontSize))
    ? Number(fieldState.prefixFontSize)
    : spec.defaultFontSize

  return Math.ceil(fontSize * 1.2)
}

const getMarginaliaAnchorX = (dimensions, margins, fieldKey, fieldState) => {
  const fallbackAlign = MARGINALIA_FIELD_SPECS[fieldKey].defaultAlign
  const align = fieldKey === 'title' || fieldKey === 'subtitle'
    ? (fieldState?.align || fallbackAlign)
    : fallbackAlign

  if (align === 'center') return dimensions.width / 2 + (fieldState?.x || 0)
  if (align === 'right') return dimensions.width - margins.right + (fieldState?.x || 0)
  return margins.left + (fieldState?.x || 0)
}

const measureMarginaliaTextWidth = (font, text) => {
  if (!text) return 0

  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.font = font
      return ctx.measureText(text).width
    }
  }

  return text.length * 8
}

const getCurrentMargins = () => ({
  top: marginTop.value,
  right: marginRight.value,
  bottom: marginBottom.value,
  left: marginLeft.value,
})

const createEmptyMarginaliaLayout = (dimensions, margins) => ({
  hasVisibleContent: false,
  items: [],
  reservedTopHeight: 0,
  frameRect: {
    x: margins.left,
    y: margins.top,
    width: Math.max(0, dimensions.width - margins.left - margins.right),
    height: 0,
  },
})

const calculateMarginaliaLayout = (dimensions, margins) => {
  if (!showMarginalia.value) {
    return createEmptyMarginaliaLayout(dimensions, margins)
  }

  const titleItems = []
  let titleBlockY = margins.top

  for (const fieldKey of ['title', 'subtitle']) {
    const fieldState = marginalia.value[fieldKey]
    const text = getMarginaliaContentText(fieldState)
    if (!text) continue

    const spec = MARGINALIA_FIELD_SPECS[fieldKey]
    const lineHeight = getMarginaliaLineHeight(fieldKey, fieldState)
    titleItems.push({
      key: fieldKey,
      text,
      x: getMarginaliaAnchorX(dimensions, margins, fieldKey, fieldState),
      y: titleBlockY + fieldState.y,
      align: fieldState.align || spec.defaultAlign,
      font: getMarginaliaFontString(fieldKey, fieldState),
      fontSize: fieldState.fontSize,
      textStyles: fieldState.textStyles,
      lineHeight,
    })
    titleBlockY += lineHeight + spec.gapAfter
  }

  const hasCredits = ['lyricist', 'composer', 'arranger'].some((fieldKey) => {
    const fieldState = marginalia.value[fieldKey]
    return Boolean(getMarginaliaContentText(fieldState))
  })

  const titleBlockBottom = titleItems.reduce(
    (maxBottom, item) => Math.max(maxBottom, item.y + item.lineHeight),
    margins.top
  )
  const creditStartY = hasCredits
    ? titleBlockBottom + (titleItems.length > 0 ? 18 : 0)
    : titleBlockBottom

  const leftItems = []
  const lyricistState = marginalia.value.lyricist
  const lyricistText = getMarginaliaContentText(lyricistState)
  if (lyricistText) {
    const prefixText = getMarginaliaPrefixText(lyricistState)
    const prefixFont = getMarginaliaPrefixFontString('lyricist', lyricistState)
    const contentFont = getMarginaliaFontString('lyricist', lyricistState)
    const prefixWidth = prefixText ? measureMarginaliaTextWidth(prefixFont, `${prefixText}:`) : 0
    const spacing = prefixText ? 6 : 0
    const baseX = margins.left
    const prefixY = creditStartY + lyricistState.prefixY
    const contentY = creditStartY + lyricistState.y

    if (prefixText) {
      leftItems.push({
        key: 'lyricist-prefix',
        text: `${prefixText}:`,
        x: baseX + lyricistState.prefixX,
        y: prefixY,
        align: 'left',
        font: prefixFont,
        fontSize: lyricistState.prefixFontSize,
        textStyles: lyricistState.prefixTextStyles,
        lineHeight: getMarginaliaPrefixLineHeight('lyricist', lyricistState),
      })
    }
    leftItems.push({
      key: 'lyricist-content',
      text: lyricistText,
      x: baseX + prefixWidth + spacing + lyricistState.x,
      y: contentY,
      align: 'left',
      font: contentFont,
      fontSize: lyricistState.fontSize,
      textStyles: lyricistState.textStyles,
      lineHeight: getMarginaliaLineHeight('lyricist', lyricistState),
    })
  }

  const rightItems = []
  let rightY = creditStartY
  for (const fieldKey of MARGINALIA_RIGHT_ORDER) {
    const fieldState = marginalia.value[fieldKey]
    const text = getMarginaliaContentText(fieldState)
    if (!text) continue

    const spec = MARGINALIA_FIELD_SPECS[fieldKey]
    const lineHeight = getMarginaliaLineHeight(fieldKey, fieldState)
    const prefixText = getMarginaliaPrefixText(fieldState)
    const prefixFont = getMarginaliaPrefixFontString(fieldKey, fieldState)
    const contentFont = getMarginaliaFontString(fieldKey, fieldState)
    const contentWidth = measureMarginaliaTextWidth(contentFont, text)
    const prefixLabel = prefixText ? `${prefixText}:` : ''
    const prefixWidth = prefixLabel ? measureMarginaliaTextWidth(prefixFont, prefixLabel) : 0
    const spacing = prefixLabel ? 6 : 0
    const contentAnchorX = dimensions.width - margins.right + fieldState.x
    const contentY = rightY + fieldState.y
    const prefixAnchorX = contentAnchorX - contentWidth - spacing + fieldState.prefixX
    const prefixY = rightY + fieldState.prefixY

    rightItems.push({
      key: `${fieldKey}-content`,
      text,
      x: contentAnchorX,
      y: contentY,
      align: 'right',
      font: contentFont,
      fontSize: fieldState.fontSize,
      textStyles: fieldState.textStyles,
      lineHeight,
    })

    if (prefixLabel) {
      rightItems.push({
        key: `${fieldKey}-prefix`,
        text: prefixLabel,
        x: prefixAnchorX,
        y: prefixY,
        align: 'right',
        font: prefixFont,
        fontSize: fieldState.prefixFontSize,
        textStyles: fieldState.prefixTextStyles,
        lineHeight: getMarginaliaPrefixLineHeight(fieldKey, fieldState),
      })
    }
    rightY += Math.max(lineHeight, getMarginaliaPrefixLineHeight(fieldKey, fieldState)) + spec.gapAfter
  }

  const items = [...titleItems, ...leftItems, ...rightItems]
  if (items.length === 0) {
    return createEmptyMarginaliaLayout(dimensions, margins)
  }

  const frameBottom = items.reduce(
    (maxBottom, item) => Math.max(maxBottom, item.y + item.lineHeight),
    margins.top
  )

  return {
    hasVisibleContent: true,
    items,
    reservedTopHeight: Math.max(0, frameBottom - margins.top + MARGINALIA_FRAME_GAP),
    frameRect: {
      x: margins.left,
      y: margins.top,
      width: Math.max(0, dimensions.width - margins.left - margins.right),
      height: Math.max(0, frameBottom - margins.top),
    },
  }
}

const normalizeGroupDefinition = (group = {}) => {
  const startStaffIndex = Number.isFinite(Number(group.startStaffIndex))
    ? Number(group.startStaffIndex)
    : 0
  const endStaffIndex = Number.isFinite(Number(group.endStaffIndex))
    ? Number(group.endStaffIndex)
    : startStaffIndex
  const xOffset = Number.isFinite(Number(group.xOffset))
    ? Number(group.xOffset)
    : 0
  const spaceAfter = Number.isFinite(Number(group.spaceAfter))
    ? Math.max(0, Number(group.spaceAfter))
    : 0
  const fontSize = Number.isFinite(Number(group.fontSize))
    ? Math.max(1, Number(group.fontSize))
    : 16
  const nameOffsetX = Number(group.nameOffsetX ?? -2)
  const nameOffsetY = Number(group.nameOffsetY ?? 0)
  const legacyShowGroupName = group.showGroupName ?? false

  return {
    ...group,
    startStaffIndex: Math.min(startStaffIndex, endStaffIndex),
    endStaffIndex: Math.max(startStaffIndex, endStaffIndex),
    connectorType: group.connectorType || 'BRACKET',
    connectorVariant: normalizeConnectorVariant(group.connectorVariant),
    connectorOptions: normalizeConnectorOptions(group.connectorOptions),
    name: group.name || '',
    abbreviation: group.abbreviation || '',
    showGroupName: legacyShowGroupName,
    showGroupFullName: group.showGroupFullName ?? legacyShowGroupName,
    showGroupAbbreviatedName: group.showGroupAbbreviatedName ?? legacyShowGroupName,
    invisible: group.invisible === true,
    fontSize,
    textStyles: normalizeTextStyles(group.textStyles),
    nameOffsetX: Number.isFinite(nameOffsetX) ? nameOffsetX : -2,
    nameOffsetY: Number.isFinite(nameOffsetY) ? nameOffsetY : 0,
    xOffset,
    spaceAfter,
  }
}

const createDefaultSystemDefinition = (index = 0, groups = []) => ({
  id: `system-${index}`,
  measureRange: null,
  groups: cloneValue(groups).map(normalizeGroupDefinition),
})

const normalizeSystemsForCount = (inputSystems = [], targetCount = 1) => {
  const safeTargetCount = Math.max(1, targetCount || 1)
  const normalized = cloneValue(Array.isArray(inputSystems) ? inputSystems : []).map((system, index) => ({
    id: system?.id || `system-${index}`,
    measureRange: system?.measureRange ?? null,
    groups: Array.isArray(system?.groups) ? system.groups.map(normalizeGroupDefinition) : [],
  }))

  if (normalized.length === 0) {
    normalized.push(createDefaultSystemDefinition(0))
  }

  const fallbackGroups = normalized[0]?.groups || []

  normalized.forEach((system, index) => {
    if (index === 0) return
    if (system.groups.length > 0 || fallbackGroups.length === 0) return

    system.groups = cloneValue(fallbackGroups).map(normalizeGroupDefinition)
  })

  while (normalized.length < safeTargetCount) {
    normalized.push(
      createDefaultSystemDefinition(normalized.length, fallbackGroups)
    )
  }

  return normalized.slice(0, safeTargetCount)
}

const createPresetSnapshot = () => ({
  paper: {
    size: selectedPaperSize.value,
    orientation: selectedOrientation.value,
    margins: {
      top: marginTop.value,
      right: marginRight.value,
      bottom: marginBottom.value,
      left: marginLeft.value,
    },
  },
  layout: {
    renderMode: renderMode.value,
    systemsPerPage: systemsPerPage.value,
    systemSpacing: systemSpacing.value,
    autoIndentForNames: autoIndentForNames.value,
    nameDistanceSpatium: nameDistanceSpatium.value,
    repeatedNameDistanceSpatium: repeatedNameDistanceSpatium.value,
    verticalAlignment: verticalAlignment.value,
    interStaveSpacing: interStaveSpacing.value,
    customStaffGaps: legacyCustomStaffGaps.value,
    showLeftBarline: showLeftBarline.value,
    showRightBarline: showRightBarline.value,
    rightBarlineSpanMode: rightBarlineSpanMode.value,
    spatiumValue: spatiumValue.value,
    spaceAboveStaffLn: spaceAboveStaffLn.value,
    spaceBelowStaffLn: spaceBelowStaffLn.value,
    selectedStaffOption: selectedStaffOption.value,
    customStaffCountInput: customStaffCountInput.value,
  },
  instrumentNames: {
    showInstrumentNames: showInstrumentNames.value,
    nameDisplayMode: nameDisplayMode.value,
    abbreviateAfterFirstSystem: abbreviateAfterFirstSystem.value,
    nameFontFamily: nameFontFamily.value,
    nameFontSize: nameFontSize.value,
    nameFontWeight: nameFontWeight.value,
    nameFontStyle: nameFontStyle.value,
    nameTextDecorations: cloneValue(nameTextDecorations.value),
    secondLineFontFamily: secondLineFontFamily.value,
    secondLineFontSize: secondLineFontSize.value,
    secondLineFontWeight: secondLineFontWeight.value,
    secondLineFontStyle: secondLineFontStyle.value,
    secondLineTextDecorations: cloneValue(secondLineTextDecorations.value),
    useSecondLineInAbbr: useSecondLineInAbbr.value,
    moveSecondLineToFirst: moveSecondLineToFirst.value,
  },
  marginalia: {
    show: showMarginalia.value,
    fields: cloneValue(toRaw(marginalia.value)),
    showFrameBorder: showMarginaliaFrameBorder.value,
    showSystemBorders: showSystemFrameBorders.value,
  },
  staves: staves.value,
  systems: systems.value,
})

const formatPresetTimestamp = (timestamp) => {
  if (!timestamp) return 'unknown time'

  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return 'unknown time'

  return date.toLocaleString()
}

const loadSavedPresets = async () => {
  presetsLoading.value = true
  presetsError.value = ''

  try {
    savedPresets.value = await listStaffPaperPresets()
  } catch (error) {
    presetsError.value = error instanceof Error ? error.message : 'Failed to load presets.'
  } finally {
    presetsLoading.value = false
  }
}

const applyPresetData = (presetData) => {
  if (!presetData) return

  const paper = presetData.paper || {}
  const layout = presetData.layout || {}
  const instrumentNames = presetData.instrumentNames || {}
  const marginaliaData = presetData.marginalia || {}
  const nextStaves = Array.isArray(presetData.staves)
    ? cloneValue(presetData.staves).map((staff, index) => normalizeStaffDefinition(staff, index))
    : []
  const nextSystems = Array.isArray(presetData.systems) ? cloneValue(presetData.systems) : []

  selectedPaperSize.value = paper.size || selectedPaperSize.value
  selectedOrientation.value = paper.orientation || selectedOrientation.value
  marginTop.value = paper.margins?.top ?? marginTop.value
  marginRight.value = paper.margins?.right ?? marginRight.value
  marginBottom.value = paper.margins?.bottom ?? marginBottom.value
  marginLeft.value = paper.margins?.left ?? marginLeft.value

  selectedStaffOption.value = layout.selectedStaffOption || 'custom'
  customStaffCountInput.value = layout.customStaffCountInput ?? (nextStaves.length ? String(nextStaves.length) : '')
  const legacyBarlines = layout.showBarlines
  showLeftBarline.value = layout.showLeftBarline ?? legacyBarlines ?? showLeftBarline.value
  showRightBarline.value = layout.showRightBarline ?? legacyBarlines ?? showRightBarline.value
  rightBarlineSpanMode.value = Object.values(RIGHT_BARLINE_SPAN_MODES).includes(layout.rightBarlineSpanMode)
    ? layout.rightBarlineSpanMode
    : rightBarlineSpanMode.value
  const nextVerticalAlignment = layout.verticalAlignment || verticalAlignment.value
  verticalAlignment.value = nextVerticalAlignment
  interStaveSpacing.value = layout.interStaveSpacing
    ?? (nextVerticalAlignment === 'spread' ? -1 : interStaveSpacing.value)
  spatiumValue.value = layout.spatiumValue ?? spatiumValue.value
  spaceAboveStaffLn.value = layout.spaceAboveStaffLn ?? spaceAboveStaffLn.value
  spaceBelowStaffLn.value = layout.spaceBelowStaffLn ?? spaceBelowStaffLn.value
  const nextSystemsPerPage = layout.systemsPerPage ?? (nextSystems.length || systemsPerPage.value)
  renderMode.value = Object.values(RENDER_MODES).includes(layout.renderMode)
    ? layout.renderMode
    : RENDER_MODES.SVG
  const resolvedStaffCount = nextStaves.length
    ? nextStaves.length
    : (selectedStaffOption.value === 'custom'
        ? parseInt(customStaffCountInput.value, 10) || staves.value.length
        : parseInt(selectedStaffOption.value, 10) || staves.value.length)
  legacyCustomStaffGaps.value = normalizeGapOverrides(
    resolvedStaffCount,
    Array.isArray(layout.customStaffGaps) ? cloneValue(layout.customStaffGaps) : []
  )
  systemsPerPage.value = nextSystemsPerPage
  systemSpacing.value = layout.systemSpacing ?? systemSpacing.value
  autoIndentForNames.value = layout.autoIndentForNames ?? instrumentNames.autoIndentForNames ?? autoIndentForNames.value
  nameDistanceSpatium.value = layout.nameDistanceSpatium ?? instrumentNames.nameDistanceSpatium ?? nameDistanceSpatium.value
  repeatedNameDistanceSpatium.value = layout.repeatedNameDistanceSpatium ?? instrumentNames.repeatedNameDistanceSpatium ?? repeatedNameDistanceSpatium.value

  showInstrumentNames.value = instrumentNames.showInstrumentNames ?? showInstrumentNames.value
  nameDisplayMode.value = instrumentNames.nameDisplayMode || nameDisplayMode.value
  abbreviateAfterFirstSystem.value = instrumentNames.abbreviateAfterFirstSystem ?? abbreviateAfterFirstSystem.value
  nameFontFamily.value = instrumentNames.nameFontFamily || nameFontFamily.value
  nameFontSize.value = instrumentNames.nameFontSize ?? nameFontSize.value
  nameFontWeight.value = instrumentNames.nameFontWeight || nameFontWeight.value
  nameFontStyle.value = instrumentNames.nameFontStyle || nameFontStyle.value
  nameTextDecorations.value = getTextDecorations(
    resolveTextStyles({
      decorations: instrumentNames.nameTextDecorations,
    })
  )
  secondLineFontFamily.value = instrumentNames.secondLineFontFamily || secondLineFontFamily.value
  secondLineFontSize.value = instrumentNames.secondLineFontSize ?? secondLineFontSize.value
  secondLineFontWeight.value = instrumentNames.secondLineFontWeight || secondLineFontWeight.value
  secondLineFontStyle.value = instrumentNames.secondLineFontStyle || secondLineFontStyle.value
  secondLineTextDecorations.value = getTextDecorations(
    resolveTextStyles({
      decorations: instrumentNames.secondLineTextDecorations,
    })
  )
  useSecondLineInAbbr.value = instrumentNames.useSecondLineInAbbr ?? useSecondLineInAbbr.value
  moveSecondLineToFirst.value = instrumentNames.moveSecondLineToFirst ?? moveSecondLineToFirst.value
  marginalia.value = normalizeMarginaliaData(marginaliaData)
  showMarginalia.value = marginaliaData.show ?? true
  showMarginaliaFrameBorder.value = marginaliaData.showFrameBorder ?? false
  showSystemFrameBorders.value = marginaliaData.showSystemBorders ?? false

  staves.value = nextStaves.length ? nextStaves : staves.value.map((staff, index) => normalizeStaffDefinition(staff, index))
  systems.value = normalizeSystemsForCount(
    nextSystems.length ? nextSystems : [createDefaultSystemDefinition(0)],
    nextSystemsPerPage
  )
  selectedSystemIndex.value = 0
}

const activatePreset = (preset) => {
  if (!preset?.data) return
  activePresetId.value = preset.id
  applyPresetData(preset.data)
}

const saveCurrentPreset = async (presetName) => {
  if (!presetName || !presetName.trim()) {
    savePresetError.value = 'Please enter a preset name.'
    return
  }

  isSavingPreset.value = true
  savePresetError.value = ''

  try {
    const savedPreset = await saveStaffPaperPreset(presetName, createPresetSnapshot())
    isSavePresetDialogOpen.value = false
    await loadSavedPresets()
    openPresetFolderId.value = 'my-presets'
    activePresetId.value = savedPreset?.id || activePresetId.value
  } catch (error) {
    savePresetError.value = error instanceof Error ? error.message : 'Failed to save preset.'
  } finally {
    isSavingPreset.value = false
  }
}

/**
 * Completely reset render-surface and VexFlow state.
 */
const resetRenderSurfaceState = () => {
  // Destroy existing VexFlow renderer reference
  vexflowRenderer = null

  for (const surface of surfaceRefs.value) {
    if (!surface) continue

    if (surface instanceof HTMLCanvasElement) {
      const ctx = surface.getContext('2d')
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, surface.width, surface.height)
      }

      surface.width = 0
      surface.height = 0
      continue
    }

    surface.replaceChildren()
  }
}

/**
 * Calculate the display size for the canvas container
 * Canvas renders at full resolution but displays scaled to fit viewport
 * The canvas should always be fully visible (scaled down if necessary)
 */
const calculateContainerSize = (caller = 'unknown') => {
  const dimensions = paperDimensions.value
  const viewportElement = staffContainerRef.value
  const drawerWidth = drawerOpen.value ? 400 : 0
  const fallbackViewportWidth = Math.max(200, window.innerWidth - drawerWidth - 24)
  const fallbackViewportHeight = Math.max(200, window.innerHeight - 220)
  const viewportWidth = viewportElement?.clientWidth || fallbackViewportWidth
  const viewportHeight = viewportElement?.clientHeight || fallbackViewportHeight
  const availableWidth = Math.max(200, viewportWidth - CANVAS_CONTAINER_HORIZONTAL_PADDING)
  const availableHeight = Math.max(200, viewportHeight - CANVAS_CONTAINER_VERTICAL_PADDING)

  // Calculate scale factors to fit within available space
  const scaleByWidth = availableWidth / dimensions.width
  const scaleByHeight = availableHeight / dimensions.height

  // Use the smaller scale to ensure canvas fits in both dimensions
  const scale = Math.min(scaleByWidth, scaleByHeight) * (zoomPercent.value / 100)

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
  canvasViewportWidth.value = viewportWidth
  
  // Check if canvas element exists and log its current state
  const surface = renderSurfaceRef.value
  // if (surface) {
  //   console.log('  Canvas element state:', {
  //     'surface width': surface.style.width,
  //     'surface height': surface.style.height
  //   })
  // } else {
  //   console.warn('  Canvas element not yet available')
  // }
}

const setCanvasZoom = (percent) => {
  zoomPercent.value = percent
}

const handleCanvasWheel = (event) => {
  const delta = event.deltaY < 0 ? 10 : -10
  zoomPercent.value = Math.min(1000, Math.max(10, zoomPercent.value + delta))
}

const getTextDecorationBounds = (anchorX, width, align = 'left') => {
  if (align === 'center') {
    return { startX: anchorX - (width / 2), endX: anchorX + (width / 2) }
  }

  if (align === 'right' || align === 'end') {
    return { startX: anchorX - width, endX: anchorX }
  }

  return { startX: anchorX, endX: anchorX + width }
}

const getTextDecorationYPositions = ({ y, baseline = 'alphabetic', ascent, descent, fontSize }) => {
  const gap = Math.max(1, fontSize * 0.08)

  if (baseline === 'top') {
    const topY = y
    const bottomY = topY + ascent + descent
    return {
      underlineY: bottomY + gap,
      strikeY: topY + ((ascent + descent) / 2),
    }
  }

  if (baseline === 'middle') {
    const topY = y - ((ascent + descent) / 2)
    const bottomY = topY + ascent + descent
    return {
      underlineY: bottomY + gap,
      strikeY: topY + ((ascent + descent) / 2),
    }
  }

  return {
    underlineY: y + descent + gap,
    strikeY: y + ((descent - ascent) / 2),
  }
}

const sharedFontParser = typeof document !== 'undefined' ? document.createElement('span') : null

const parseFontString = (font) => {
  if (sharedFontParser) {
    sharedFontParser.style.font = font

    return {
      family: sharedFontParser.style.fontFamily || 'serif',
      size: sharedFontParser.style.fontSize || '16px',
      weight: sharedFontParser.style.fontWeight || 'normal',
      style: sharedFontParser.style.fontStyle || 'normal',
    }
  }

  return {
    family: 'serif',
    size: '16px',
    weight: 'normal',
    style: 'normal',
  }
}

const isCanvas2DContext = (ctx) =>
  Boolean(ctx && typeof ctx.fillText === 'function' && typeof ctx.strokeRect === 'function')

const setRenderContextFillStyle = (ctx, color) => {
  if (typeof ctx?.setFillStyle === 'function') {
    ctx.setFillStyle(color)
    return
  }

  if (ctx && 'fillStyle' in ctx) {
    ctx.fillStyle = color
  }
}

const setRenderContextStrokeStyle = (ctx, color) => {
  if (typeof ctx?.setStrokeStyle === 'function') {
    ctx.setStrokeStyle(color)
    return
  }

  if (ctx && 'strokeStyle' in ctx) {
    ctx.strokeStyle = color
  }
}

const setRenderContextLineWidth = (ctx, width) => {
  if (typeof ctx?.setLineWidth === 'function') {
    ctx.setLineWidth(width)
    return
  }

  if (ctx && 'lineWidth' in ctx) {
    ctx.lineWidth = width
  }
}

const setRenderContextLineDash = (ctx, dash = []) => {
  if (typeof ctx?.setLineDash === 'function') {
    ctx.setLineDash(dash)
  }

  if (ctx?.attributes) {
    if (dash.length > 0) {
      ctx.attributes['stroke-dasharray'] = dash.join(' ')
    } else {
      delete ctx.attributes['stroke-dasharray']
    }
    return
  }

  if (typeof ctx?.setLineDash === 'undefined' && typeof ctx?.context2D?.setLineDash === 'function') {
    ctx.context2D.setLineDash(dash)
  }
}

const setRenderContextFont = (ctx, font) => {
  if (isCanvas2DContext(ctx)) {
    ctx.font = font
    return
  }

  if (typeof ctx?.setFont === 'function') {
    const parsed = parseFontString(font)
    ctx.setFont(parsed.family, parsed.size, parsed.weight, parsed.style)
  }
}

const measureTextWithFont = (ctx, text, font, fontSize) => {
  setRenderContextFont(ctx, font)
  const metrics = ctx.measureText(text)

  if (isCanvas2DContext(ctx)) {
    const ascent = metrics.actualBoundingBoxAscent || metrics.fontBoundingBoxAscent || fontSize * 0.8
    const descent = metrics.actualBoundingBoxDescent || metrics.fontBoundingBoxDescent || fontSize * 0.2
    return {
      width: metrics.width,
      ascent,
      descent,
      height: ascent + descent,
    }
  }

  const ascent = Math.abs(Number(metrics?.y) || 0)
  const height = Number(metrics?.height) || fontSize
  const descent = Math.max(0, height - ascent)

  return {
    width: Number(metrics?.width) || 0,
    ascent,
    descent,
    height,
  }
}

const fillRectOnContext = (ctx, x, y, width, height) => {
  if (typeof ctx?.fillRect === 'function') {
    ctx.fillRect(x, y, width, height)
    return
  }

  ctx.beginPath()
  ctx.rect(x, y, width, height)
  ctx.fill()
}

const strokeRectOnContext = (ctx, x, y, width, height) => {
  if (isCanvas2DContext(ctx)) {
    ctx.strokeRect(x, y, width, height)
    return
  }

  ctx.beginPath()
  ctx.rect(x, y, width, height)
  ctx.stroke()
}

const syncRenderedSurfaceDisplaySize = (surface, isSvgMode) => {
  if (!surface) return

  if (!isSvgMode) return

  const svgElement = surface.querySelector('svg')
  if (!svgElement) return

  svgElement.style.width = '100%'
  svgElement.style.height = '100%'
  svgElement.style.display = 'block'
}

const drawStyledText = (ctx, {
  text,
  x,
  y,
  font,
  fontSize,
  textStyles = [],
  align = 'left',
  baseline = 'alphabetic',
  color = '#000000',
}) => {
  if (!text) return

  const normalizedStyles = normalizeTextStyles(textStyles)
  const metrics = measureTextWithFont(ctx, text, font, fontSize)
  const textWidth = metrics.width
  const ascent = metrics.ascent
  const descent = metrics.descent
  const drawX = align === 'center'
    ? x - (textWidth / 2)
    : (align === 'right' || align === 'end')
      ? x - textWidth
      : x
  const drawY = baseline === 'top'
    ? y + ascent
    : baseline === 'middle'
      ? y + ((ascent - descent) / 2)
      : y

  ctx.save()
  setRenderContextFont(ctx, font)
  setRenderContextFillStyle(ctx, color)

  if (isCanvas2DContext(ctx)) {
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
  }

  ctx.fillText(text, drawX, drawY)

  if (normalizedStyles.includes('underline') || normalizedStyles.includes('strikethrough')) {
    const { startX, endX } = getTextDecorationBounds(drawX, textWidth, 'left')
    const { underlineY, strikeY } = getTextDecorationYPositions({
      y: drawY,
      baseline: 'alphabetic',
      ascent,
      descent,
      fontSize,
    })

    ctx.beginPath()
    setRenderContextStrokeStyle(ctx, color)
    setRenderContextLineWidth(ctx, Math.max(1, Math.round(fontSize / 14)))

    if (normalizedStyles.includes('underline')) {
      ctx.moveTo(startX, underlineY)
      ctx.lineTo(endX, underlineY)
    }

    if (normalizedStyles.includes('strikethrough')) {
      ctx.moveTo(startX, strikeY)
      ctx.lineTo(endX, strikeY)
    }

    ctx.stroke()
  }

  ctx.restore()
}

const drawMarginaliaItems = (ctx, marginaliaLayout) => {
  for (const item of marginaliaLayout.items || []) {
    drawStyledText(ctx, {
      text: item.text,
      x: item.x,
      y: item.y,
      font: item.font,
      fontSize: item.fontSize || 16,
      textStyles: item.textStyles,
      align: item.align,
      baseline: 'top',
    })
  }
}

const drawFrameBorder = (ctx, rect) => {
  if (!rect || rect.width <= 0 || rect.height <= 0) return

  ctx.save()
  setRenderContextStrokeStyle(ctx, MARGINALIA_BORDER_COLOR)
  setRenderContextLineWidth(ctx, 1)
  strokeRectOnContext(ctx, rect.x, rect.y, rect.width, rect.height)
  ctx.restore()
}

const drawBracketHighlight = (ctx, bracketX, topY, bottomY, {
  color = 'rgba(34, 197, 94, 0.9)',
  lineWidth = 2,
  dash = [6, 4],
  paddingX = BRACKET_HIGHLIGHT_PADDING_X,
  paddingY = BRACKET_HIGHLIGHT_PADDING_Y,
} = {}) => {
  const left = bracketX - paddingX
  const right = bracketX + paddingX
  const top = topY - paddingY
  const bottom = bottomY + paddingY

  ctx.save()
  setRenderContextStrokeStyle(ctx, color)
  setRenderContextLineWidth(ctx, lineWidth)
  setRenderContextLineDash(ctx, dash)
  if (ctx?.attributes) {
    ctx.attributes.fill = 'none'
    ctx.attributes['stroke-linejoin'] = 'round'
  } else if ('lineJoin' in ctx) {
    ctx.lineJoin = 'round'
  }
  ctx.beginPath()
  ctx.moveTo(left, top)
  ctx.lineTo(right, top)
  ctx.lineTo(right, bottom)
  ctx.lineTo(left, bottom)
  ctx.lineTo(left, top)
  ctx.stroke()
  setRenderContextLineDash(ctx, [])
  ctx.restore()
}

const drawStaffHighlight = (ctx, bounds, {
  fill = 'rgba(59, 130, 246, 0.12)',
  stroke = 'rgba(59, 130, 246, 0.6)',
  lineWidth = 2,
  dash = [6, 4],
} = {}) => {
  if (!bounds || bounds.width <= 0 || bounds.height <= 0) return

  ctx.save()
  setRenderContextFillStyle(ctx, fill)
  fillRectOnContext(ctx, bounds.x, bounds.y, bounds.width, bounds.height)
  setRenderContextStrokeStyle(ctx, stroke)
  setRenderContextLineWidth(ctx, lineWidth)
  setRenderContextLineDash(ctx, dash)
  if (ctx?.attributes) {
    ctx.attributes.fill = 'none'
    ctx.attributes['stroke-linejoin'] = 'round'
  } else if ('lineJoin' in ctx) {
    ctx.lineJoin = 'round'
  }
  ctx.beginPath()
  ctx.moveTo(bounds.x, bounds.y)
  ctx.lineTo(bounds.x + bounds.width, bounds.y)
  ctx.lineTo(bounds.x + bounds.width, bounds.y + bounds.height)
  ctx.lineTo(bounds.x, bounds.y + bounds.height)
  ctx.lineTo(bounds.x, bounds.y)
  ctx.stroke()
  setRenderContextLineDash(ctx, [])
  ctx.restore()
}

const drawStaves = () => {
  const count = staffCount.value
  if (!count) {
    resetRenderSurfaceState()
    return
  }

  // STEP 1: Complete reset of previous state
  resetRenderSurfaceState()
  clearRegistry()
  const dimensions = paperDimensions.value
  const pagePlans = pageRenderPlans.value
  surfaceRefs.value = surfaceRefs.value.slice(0, pagePlans.length)

  if (pagePlans.length === 0) return

  const primaryDisplayMode = nameDisplayMode.value
  for (const pagePlan of pagePlans) {
    const surface = surfaceRefs.value[pagePlan.pageIndex]
    if (!surface) continue
    const isSvgMode = renderMode.value === RENDER_MODES.SVG

    const {
      config,
      gapSequence,
      staffMetrics,
      systemHeight,
      reservedTopHeight,
      resolvedSystemSpacing,
    } = pagePlan.layout

    let overlayContext = null
    if (surface instanceof HTMLCanvasElement) {
      surface.width = dimensions.width
      surface.height = dimensions.height
      overlayContext = surface.getContext('2d')
    } else {
      surface.replaceChildren()
    }

    vexflowRenderer = new Renderer(
      surface,
      isSvgMode ? Renderer.Backends.SVG : Renderer.Backends.CANVAS
    )
    vexflowRenderer.resize(dimensions.width, dimensions.height)
    const context = vexflowRenderer.getContext()
    if (!overlayContext) overlayContext = context

    overlayContext.save()
    setRenderContextFillStyle(overlayContext, '#ffffff')
    fillRectOnContext(overlayContext, 0, 0, dimensions.width, dimensions.height)
    if (!isSvgMode) {
      setRenderContextStrokeStyle(overlayContext, '#e5e7eb')
      setRenderContextLineWidth(overlayContext, 2)
      strokeRectOnContext(overlayContext, 0, 0, dimensions.width, dimensions.height)
    }
    overlayContext.restore()

    if (pagePlan.marginaliaLayout?.hasVisibleContent) {
      drawMarginaliaItems(overlayContext, pagePlan.marginaliaLayout)
    }

    const allStaffPositions = []
    const allStaveInstances = []
    const systemLayouts = []
    let accumulatedSystemYOffset = 0

    for (let localSystemIndex = 0; localSystemIndex < pagePlan.systemCount; localSystemIndex += 1) {
      const systemIndex = pagePlan.startSystemIndex + localSystemIndex
      const systemGroups = getSystemGroupsForIndex(systemIndex)
      const displayMode = getSystemNameDisplayMode(systemIndex, primaryDisplayMode)
      const nameIndent = calculateNameIndent(overlayContext, displayMode, systemIndex, systemGroups)
      const effectiveMarginLeft = config.marginLeft + nameIndent
      const effectiveStaffWidth = config.staffWidth - nameIndent

      systemLayouts.push({
        effectiveMarginLeft,
        effectiveStaffWidth,
        displayMode,
        gapSequence,
        staffMetrics,
        systemIndex,
        renderedStaffLeftX: effectiveMarginLeft,
      })

      const staffPositions = []
      const staveInstances = []
      let currentY = config.marginTop + reservedTopHeight + config.topSpacing + accumulatedSystemYOffset

      for (let index = 0; index < config.staffCount; index += 1) {
        const metrics = staffMetrics[index]
        const y = currentY
        staffPositions.push({
          y,
          metrics,
          staveTop: y + metrics.spaceAbovePx,
          staveBottom: y + metrics.spaceAbovePx + metrics.staffHeight
        })

        const stave = new Stave(effectiveMarginLeft, y, effectiveStaffWidth, {
          spacingBetweenLinesPx: metrics.spacingBetweenLinesPx,
          spaceAboveStaffLn: config.spaceAboveLn,
          spaceBelowStaffLn: config.spaceBelowLn
        })
        const staffDef = normalizeStaffDefinition(staves.value[index], index)

        const timeSignatureSpec = normalizeTimeSignatureSpec(staffDef.timeSignature)
        applyStaffModifiersToStave(stave, {
          clef: staffDef.clef,
          clefAnnotation: staffDef.clefAnnotation,
          clefScale: resolveStaffClefScale(staffDef),
          clefOffsetX: staffDef.clefOffsetX,
          clefOffsetY: staffDef.clefOffsetY,
          timeSignature: timeSignatureSpec,
        })

        stave.setBegBarType(Barline.type.NONE)
        if (!showRightBarline.value) {
          stave.setEndBarType(Barline.type.NONE)
        }

        staveInstances.push(stave)

        currentY += metrics.fullStaffHeight + (gapSequence[index] ?? 0)
      }

      alignSystemStaveModifiers(staveInstances)

      const renderedStaffLeftX = typeof staveInstances[0]?.getX === 'function'
        ? staveInstances[0].getX()
        : effectiveMarginLeft
      systemLayouts[localSystemIndex].renderedStaffLeftX = renderedStaffLeftX

      for (let index = 0; index < staveInstances.length; index += 1) {
        const stave = staveInstances[index]
        const position = staffPositions[index]
        const y = position?.y ?? 0
        const metrics = position?.metrics ?? staffMetrics[index]
        const staffDef = normalizeStaffDefinition(staves.value[index], index)

        stave.setContext(context).draw()

        const staveTop = y + metrics.spaceAbovePx
        const staveBottom = staveTop + metrics.staffHeight
        const staveCenterY = (staveTop + staveBottom) / 2

        if (pagePlan.pageIndex === 0) {
          registerElement({
            type: ELEMENT_TYPES.STAVE,
            index,
            bounds: {
              // Extend the interactive band slightly into the left gutter so
              // clicking near the staff start or preview connector still counts
              // as clicking that staff.
              x: renderedStaffLeftX - STAFF_HIT_PADDING_LEFT,
              y: staveTop,
              width: effectiveStaffWidth + STAFF_HIT_PADDING_LEFT,
              height: metrics.staffHeight
            },
            centerY: staveCenterY
          })
        }

        if (hoveredStaffFromSidebar.value === staffDef.id) {
          drawStaffHighlight(overlayContext, {
            x: renderedStaffLeftX - STAFF_HIT_PADDING_LEFT,
            y: staveTop,
            width: effectiveStaffWidth + STAFF_HIT_PADDING_LEFT,
            height: metrics.staffHeight,
          })
        }

        if (showInstrumentNames.value && staves.value[index] && isStaffNameVisibleForDisplayMode(staffDef, displayMode)) {
          const displayName = getStaffDisplayName(staffDef, displayMode)
          const hasSecondLine = staffDef.secondLine && staffDef.secondLine.trim() !== ''

          if (displayName && displayName.trim() !== '') {
            const staffCenterY = y + metrics.spaceAbovePx + (metrics.staffHeight / 2)
            const staffStartX = typeof stave.getX === 'function' ? stave.getX() : (systemLayouts[localSystemIndex]?.renderedStaffLeftX ?? effectiveMarginLeft)
            const labelAnchorX = getStaffLabelAnchorX(staffStartX, index, systemGroups)
            const staffNameOffsetX = Number.isFinite(Number(staffDef.nameOffsetX)) ? Number(staffDef.nameOffsetX) : 0
            const staffNameOffsetY = Number.isFinite(Number(staffDef.nameOffsetY)) ? Number(staffDef.nameOffsetY) : 0
            const textX = labelAnchorX - getRenderedNameGapPx() + staffNameOffsetX
            const mainFontString = buildCanvasFontString({
              fontFamily: nameFontFamily.value,
              fontSize: nameFontSize.value,
              textStyles: nameTextStyleModel.value,
            })
            const secondFontString = buildCanvasFontString({
              fontFamily: secondLineFontFamily.value,
              fontSize: secondLineFontSize.value,
              textStyles: secondLineTextStyleModel.value,
            })
            setRenderContextFillStyle(overlayContext, '#000000')

            if (hasSecondLine && displayMode === 'full') {
              const mainLineHeight = nameFontSize.value * 1.2
              const secLineHeight = secondLineFontSize.value * 1.2
              const totalHeight = mainLineHeight + secLineHeight
              const topLineY = staffCenterY - (totalHeight / 2) + (mainLineHeight / 2)
              const bottomLineY = topLineY + (mainLineHeight / 2) + (secLineHeight / 2)

              drawStyledText(overlayContext, {
                text: displayName,
                x: textX,
                y: topLineY + staffNameOffsetY,
                font: mainFontString,
                fontSize: nameFontSize.value,
                textStyles: nameTextStyleModel.value,
                align: 'right',
                baseline: 'middle',
              })

              drawStyledText(overlayContext, {
                text: staffDef.secondLine,
                x: textX,
                y: bottomLineY + staffNameOffsetY,
                font: secondFontString,
                fontSize: secondLineFontSize.value,
                textStyles: secondLineTextStyleModel.value,
                align: 'right',
                baseline: 'middle',
              })
            } else if (displayMode === 'abbreviated' && hasSecondLine && useSecondLineInAbbr.value) {
              const secondLineText = staffDef.secondLineAbbr || staffDef.secondLine

              if (moveSecondLineToFirst.value) {
                const combinedName = `${displayName} ${secondLineText}`
                drawStyledText(overlayContext, {
                  text: combinedName,
                  x: textX,
                  y: staffCenterY + staffNameOffsetY,
                  font: mainFontString,
                  fontSize: nameFontSize.value,
                  textStyles: nameTextStyleModel.value,
                  align: 'right',
                  baseline: 'middle',
                })
              } else {
                const mainLineHeight = nameFontSize.value * 1.2
                const secLineHeight = secondLineFontSize.value * 1.2
                const totalHeight = mainLineHeight + secLineHeight
                const topLineY = staffCenterY - (totalHeight / 2) + (mainLineHeight / 2)
                const bottomLineY = topLineY + (mainLineHeight / 2) + (secLineHeight / 2)

                drawStyledText(overlayContext, {
                  text: displayName,
                  x: textX,
                  y: topLineY + staffNameOffsetY,
                  font: mainFontString,
                  fontSize: nameFontSize.value,
                  textStyles: nameTextStyleModel.value,
                  align: 'right',
                  baseline: 'middle',
                })

                drawStyledText(overlayContext, {
                  text: secondLineText,
                  x: textX,
                  y: bottomLineY + staffNameOffsetY,
                  font: secondFontString,
                  fontSize: secondLineFontSize.value,
                  textStyles: secondLineTextStyleModel.value,
                  align: 'right',
                  baseline: 'middle',
                })
              }
            } else {
              drawStyledText(overlayContext, {
                text: displayName,
                x: textX,
                y: staffCenterY + staffNameOffsetY,
                font: mainFontString,
                fontSize: nameFontSize.value,
                textStyles: nameTextStyleModel.value,
                align: 'right',
                baseline: 'middle',
              })
            }
          }
        }
      }

      allStaffPositions.push(staffPositions)
      allStaveInstances.push(staveInstances)

      accumulatedSystemYOffset += systemHeight + resolvedSystemSpacing
    }

    if (showLeftBarline.value || showRightBarline.value) {
      for (let sysIdx = 0; sysIdx < allStaffPositions.length; sysIdx += 1) {
        const systemIndex = pagePlan.startSystemIndex + sysIdx
        const systemGroups = getSystemGroupsForIndex(systemIndex)
        const staffPositions = allStaffPositions[sysIdx] || []
        const systemLayout = systemLayouts[sysIdx]

        if (staffPositions.length === 0 || !systemLayout) continue

        const accoladeIntervals = getAccoladeIntervals(systemGroups, staffPositions)
        const fullScoreInterval = getFullScoreInterval(staffPositions)
        const leftBarlineIntervals =
          fullScoreInterval
            ? [fullScoreInterval]
            : accoladeIntervals
        const rightBarlineIntervals =
          rightBarlineSpanMode.value === RIGHT_BARLINE_SPAN_MODES.FULL_SCORE && fullScoreInterval
            ? [fullScoreInterval]
            : accoladeIntervals.length === 0 && fullScoreInterval
              ? [fullScoreInterval]
            : accoladeIntervals

        if (showLeftBarline.value) {
          drawContinuousGroupBarlines(
            overlayContext,
            getContinuousLeftBarlineX(systemLayout.renderedStaffLeftX ?? systemLayout.effectiveMarginLeft),
            leftBarlineIntervals
          )
        }
        if (showRightBarline.value) {
          drawContinuousGroupBarlines(
            overlayContext,
            (systemLayout.renderedStaffLeftX ?? systemLayout.effectiveMarginLeft) + systemLayout.effectiveStaffWidth,
            rightBarlineIntervals
          )
        }
      }
    }

    const selectedLocalSystemIndex = selectedSystemIndex.value - pagePlan.startSystemIndex

    if (pagePlan.pageIndex === 0 && isBracketsMode.value && hoveredElement.value?.bounds) {
      const hovered = hoveredElement.value
      setRenderContextFillStyle(overlayContext, 'rgba(59, 130, 246, 0.15)')
      fillRectOnContext(
        overlayContext,
        hovered.bounds.x,
        hovered.bounds.y,
        hovered.bounds.width,
        hovered.bounds.height
      )
      setRenderContextStrokeStyle(overlayContext, 'rgba(59, 130, 246, 0.5)')
      setRenderContextLineWidth(overlayContext, 2)
      strokeRectOnContext(
        overlayContext,
        hovered.bounds.x,
        hovered.bounds.y,
        hovered.bounds.width,
        hovered.bounds.height
      )
    }

    const previewStaffPositions =
      selectedLocalSystemIndex >= 0 ? (allStaffPositions[selectedLocalSystemIndex] || []) : []
    const previewSystemLayout =
      selectedLocalSystemIndex >= 0 ? systemLayouts[selectedLocalSystemIndex] : null
    if (pagePlan.pageIndex === 0 && isSelectingEnd.value && bracketPreview.value && previewStaffPositions.length > 0) {
      const preview = bracketPreview.value
      const startPos = previewStaffPositions[preview.startIndex]
      const endPos = previewStaffPositions[preview.endIndex] || startPos

      if (startPos && endPos && previewSystemLayout) {
        const previewX = getConnectorLineX(previewSystemLayout.renderedStaffLeftX ?? previewSystemLayout.effectiveMarginLeft)
        const topY = Math.min(startPos.staveTop, endPos.staveTop)
        const bottomY = Math.max(startPos.staveBottom, endPos.staveBottom)

        drawAlignedBracket(overlayContext, previewX, topY, bottomY, {
          color: 'rgba(59, 130, 246, 0.7)',
          lineWidth: 3,
          dashed: true
        })
      }
    }

    for (let sysIdx = 0; sysIdx < allStaffPositions.length; sysIdx += 1) {
      const systemIndex = pagePlan.startSystemIndex + sysIdx
      const systemGroups = getSystemGroupsForIndex(systemIndex)
      const staveInstances = allStaveInstances[sysIdx] || []
      const staffPositions = allStaffPositions[sysIdx] || []
      const systemLayout = systemLayouts[sysIdx]
      const displayMode = systemLayout?.displayMode || getSystemNameDisplayMode(systemIndex, primaryDisplayMode)

      if (systemGroups.length === 0 || staveInstances.length === 0 || !systemLayout) continue

      systemGroups.forEach(group => {
        const { startStaffIndex, endStaffIndex, connectorType, id } = group

        if (startStaffIndex >= staveInstances.length || endStaffIndex >= staveInstances.length) return

        const topStave = staveInstances[startStaffIndex]
        const bottomStave = staveInstances[endStaffIndex]
        const topPos = staffPositions[startStaffIndex]
        const bottomPos = staffPositions[endStaffIndex]
        const xOffset = group.xOffset || 0
        const staffStartX = typeof topStave.getX === 'function' ? topStave.getX() : systemLayout.effectiveMarginLeft
        const bracketX = getRenderedConnectorX(group, topStave, systemLayout.effectiveMarginLeft)
        const topY = topPos.staveTop
        const bottomY = bottomPos.staveBottom
        const isHovered = hoveredBracket.value && hoveredBracket.value.id === id
        const isSelected = isBracketSelected.value &&
          selectedElement.value &&
          selectedElement.value.id === id
        const isHoveredFromSidebar = hoveredGroupFromSidebar.value === id
        const activeConnectorColor = (isHovered || isSelected || isHoveredFromSidebar)
          ? 'rgba(34, 197, 94, 0.95)'
          : null

        if (!group.invisible) {
          const connector = createConnectorRenderer({
            connectorType,
            connectorVariant: group.connectorVariant,
            connectorOptions: {
              ...(group.connectorOptions || {}),
              ...(activeConnectorColor ? { color: activeConnectorColor } : {}),
            },
            topStave,
            bottomStave,
            xShift: -xOffset,
          })
          connector.setContext(context).draw()
        }

        if (pagePlan.pageIndex === 0) {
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
        }

        if (isHovered) {
          drawBracketHighlight(overlayContext, bracketX, topY, bottomY, {
            color: 'rgba(34, 197, 94, 0.8)',
            lineWidth: 1.75,
            dash: [5, 4],
          })
        }

        if (isSelected) {
          drawBracketHighlight(overlayContext, bracketX, topY, bottomY, {
            color: 'rgba(34, 197, 94, 0.95)',
            lineWidth: 2,
            dash: [6, 4],
          })

          setRenderContextFillStyle(overlayContext, '#3b82f6')
          overlayContext.beginPath()
          overlayContext.arc(bracketX, topY, HANDLE_RADIUS, 0, Math.PI * 2)
          overlayContext.fill()

          if (pagePlan.pageIndex === 0) {
            registerElement({
              type: ELEMENT_TYPES.HANDLE,
              handleType: 'TOP',
              bracketId: id,
              center: { x: bracketX, y: topY },
              radius: HANDLE_RADIUS
            })
          }

          overlayContext.beginPath()
          overlayContext.arc(bracketX, bottomY, HANDLE_RADIUS, 0, Math.PI * 2)
          overlayContext.fill()

          if (pagePlan.pageIndex === 0) {
            registerElement({
              type: ELEMENT_TYPES.HANDLE,
              handleType: 'BOTTOM',
              bracketId: id,
              center: { x: bracketX, y: bottomY },
              radius: HANDLE_RADIUS
            })
          }

          if (connectorType === 'BRACE') {
            const centerY = (topY + bottomY) / 2
            const HORIZ_HANDLE_SIZE = 14
            setRenderContextFillStyle(overlayContext, '#f97316')
            fillRectOnContext(
              overlayContext,
              bracketX - HORIZ_HANDLE_SIZE / 2,
              centerY - HORIZ_HANDLE_SIZE / 2,
              HORIZ_HANDLE_SIZE,
              HORIZ_HANDLE_SIZE
            )

            if (pagePlan.pageIndex === 0) {
              registerElement({
                type: ELEMENT_TYPES.HANDLE,
                handleType: 'HORIZONTAL',
                bracketId: id,
                center: { x: bracketX, y: centerY },
                radius: HORIZ_HANDLE_SIZE
              })
            }
          }
        }

        if (isHoveredFromSidebar) {
          drawBracketHighlight(overlayContext, bracketX, topY, bottomY, {
            color: 'rgba(34, 197, 94, 0.95)',
            lineWidth: 2,
            dash: [6, 4],
          })
        }

        if (isGroupNameVisibleForDisplayMode(group, displayMode)) {
          const groupDisplayName = getGroupDisplayName(group, displayMode)
          if (!groupDisplayName) return

          const centerY = (topY + bottomY) / 2
          const groupNameOffsetX = Number.isFinite(Number(group.nameOffsetX)) ? Number(group.nameOffsetX) : 0
          const groupNameOffsetY = Number.isFinite(Number(group.nameOffsetY)) ? Number(group.nameOffsetY) : 0
          const textX = bracketX - getRenderedGroupNameGapPx() + groupNameOffsetX
          const groupFontSize = Number.isFinite(Number(group.fontSize)) ? Number(group.fontSize) : 16

          drawStyledText(overlayContext, {
            text: groupDisplayName,
            x: textX,
            y: centerY + groupNameOffsetY,
            font: buildCanvasFontString({
              fontFamily: 'serif',
              fontSize: groupFontSize,
              textStyles: group.textStyles || [],
            }),
            fontSize: groupFontSize,
            textStyles: group.textStyles || [],
            align: 'right',
            baseline: 'middle',
          })
        }
      })
    }

    if (
      pagePlan.pageIndex === 0 &&
      isDraggingHandle.value &&
      dragCurrent.value &&
      selectedElement.value &&
      activeHandle.value &&
      selectedLocalSystemIndex >= 0
    ) {
      const selected = selectedElement.value
      const group = groups.value.find(g => g.id === selected.id)
      const handleType = activeHandle.value.handleType
      const staffPositions = allStaffPositions[selectedLocalSystemIndex] || []
      const selectedSystemLayout = systemLayouts[selectedLocalSystemIndex]

      if (group && staffPositions.length > 0 && selectedSystemLayout) {
        if (handleType === 'HORIZONTAL') {
          const startPos = staffPositions[group.startStaffIndex]
          const endPos = staffPositions[group.endStaffIndex]

          if (startPos && endPos) {
            const topY = startPos.staveTop
            const bottomY = endPos.staveBottom
            const dragX = dragCurrent.value.x

            setRenderContextStrokeStyle(overlayContext, 'rgba(249, 115, 22, 0.7)')
            setRenderContextLineWidth(overlayContext, 3)
            setRenderContextLineDash(overlayContext, [6, 4])
            overlayContext.beginPath()
            overlayContext.moveTo(dragX, topY)
            overlayContext.lineTo(dragX, bottomY)
            overlayContext.stroke()

            setRenderContextFillStyle(overlayContext, 'rgba(249, 115, 22, 0.8)')
            const centerY = (topY + bottomY) / 2
            fillRectOnContext(overlayContext, dragX - 7, centerY - 7, 14, 14)
            setRenderContextLineDash(overlayContext, [])
          }
        } else {
          const anchorIndex = handleType === 'TOP'
            ? group.endStaffIndex
            : group.startStaffIndex
          const anchorPos = staffPositions[anchorIndex]

          if (anchorPos) {
            const bracketX = getConnectorLineX(
              selectedSystemLayout.renderedStaffLeftX ?? selectedSystemLayout.effectiveMarginLeft,
              group.xOffset || 0
            )
            const anchorY = handleType === 'TOP' ? anchorPos.staveBottom : anchorPos.staveTop
            const dragY = dragCurrent.value.y

            let nearestIndex = 0
            let minDistance = Infinity
            for (let i = 0; i < staffPositions.length; i += 1) {
              const pos = staffPositions[i]
              const staveCenter = pos.staveTop + (pos.staveBottom - pos.staveTop) / 2
              const distance = Math.abs(dragY - staveCenter)
              if (distance < minDistance) {
                minDistance = distance
                nearestIndex = i
              }
            }

            if (staffPositions[nearestIndex]) {
              const hoverPos = staffPositions[nearestIndex]
              setRenderContextFillStyle(overlayContext, 'rgba(59, 130, 246, 0.15)')
              fillRectOnContext(
                overlayContext,
                selectedSystemLayout.effectiveMarginLeft,
                hoverPos.staveTop,
                selectedSystemLayout.effectiveStaffWidth,
                hoverPos.staveBottom - hoverPos.staveTop
              )
            }

            setRenderContextStrokeStyle(overlayContext, 'rgba(59, 130, 246, 0.7)')
            setRenderContextLineWidth(overlayContext, 3)
            setRenderContextLineDash(overlayContext, [6, 4])
            overlayContext.beginPath()
            overlayContext.moveTo(bracketX, anchorY)
            overlayContext.lineTo(bracketX, dragY)
            overlayContext.stroke()

            setRenderContextFillStyle(overlayContext, 'rgba(59, 130, 246, 0.8)')
            overlayContext.beginPath()
            overlayContext.arc(bracketX, dragY, 10, 0, Math.PI * 2)
            overlayContext.fill()
            setRenderContextLineDash(overlayContext, [])
          }
        }
      }
    }

    if (showDebugOverlay.value) {
      setRenderContextStrokeStyle(overlayContext, 'rgba(255, 0, 0, 0.25)')
      setRenderContextLineWidth(overlayContext, 2)
      setRenderContextLineDash(overlayContext, [10, 5])

      overlayContext.beginPath()
      overlayContext.moveTo(0, config.marginTop)
      overlayContext.lineTo(dimensions.width, config.marginTop)
      overlayContext.stroke()

      overlayContext.beginPath()
      overlayContext.moveTo(0, dimensions.height - config.marginBottom)
      overlayContext.lineTo(dimensions.width, dimensions.height - config.marginBottom)
      overlayContext.stroke()

      overlayContext.beginPath()
      overlayContext.moveTo(config.marginLeft, 0)
      overlayContext.lineTo(config.marginLeft, dimensions.height)
      overlayContext.stroke()

      overlayContext.beginPath()
      overlayContext.moveTo(dimensions.width - config.marginRight, 0)
      overlayContext.lineTo(dimensions.width - config.marginRight, dimensions.height)
      overlayContext.stroke()

      setRenderContextLineDash(overlayContext, [])

      for (let sysIdx = 0; sysIdx < allStaffPositions.length; sysIdx += 1) {
        const systemStaffPositions = allStaffPositions[sysIdx] || []
        const systemLayout = systemLayouts[sysIdx]
        for (let index = 0; index < systemStaffPositions.length; index += 1) {
          const position = systemStaffPositions[index]
          const y = position.y
          const metrics = position.metrics ?? pagePlan.layout.staffMetrics?.[index]
          setRenderContextStrokeStyle(overlayContext, 'rgba(255, 165, 0, 0.35)')
          setRenderContextLineWidth(overlayContext, 2)
          setRenderContextLineDash(overlayContext, [4, 4])
          strokeRectOnContext(
            overlayContext,
            systemLayout?.effectiveMarginLeft ?? config.marginLeft,
            y,
            systemLayout?.effectiveStaffWidth ?? config.staffWidth,
            metrics?.fullStaffHeight ?? 0
          )
          setRenderContextLineDash(overlayContext, [])

          setRenderContextStrokeStyle(overlayContext, 'rgba(0, 100, 255, 0.5)')
          setRenderContextLineWidth(overlayContext, 1)
          strokeRectOnContext(
            overlayContext,
            systemLayout?.effectiveMarginLeft ?? config.marginLeft,
            y + (metrics?.spaceAbovePx ?? 0),
            systemLayout?.effectiveStaffWidth ?? config.staffWidth,
            metrics?.staffHeight ?? 0
          )

          setRenderContextStrokeStyle(overlayContext, 'rgba(0, 180, 0, 0.6)')
          setRenderContextLineWidth(overlayContext, 1)
          overlayContext.beginPath()
          overlayContext.moveTo((systemLayout?.effectiveMarginLeft ?? config.marginLeft) - 10, y + (metrics?.spaceAbovePx ?? 0))
          overlayContext.lineTo((systemLayout?.effectiveMarginLeft ?? config.marginLeft) + 20, y + (metrics?.spaceAbovePx ?? 0))
          overlayContext.stroke()

          const leftOffset = 24
          setRenderContextFillStyle(overlayContext, 'rgba(255, 0, 0, 0.7)')
          const staffLabel = systemsPerPage.value > 1
            ? `${pagePlan.startSystemIndex + sysIdx + 1}.${index + 1}`
            : String(index + 1)
          drawStyledText(overlayContext, {
            text: staffLabel,
            x: (systemLayout?.effectiveMarginLeft ?? config.marginLeft) - leftOffset,
            y: y + (metrics?.spaceAbovePx ?? 0),
            font: 'normal bold 16px sans-serif',
            fontSize: 16,
            align: 'right',
            baseline: 'alphabetic',
            color: 'rgba(255, 0, 0, 0.7)',
          })
        }
      }

      const metricList = pagePlan.layout.staffMetrics ?? []
      const totalStavesHeight = metricList.reduce((sum, metrics) => sum + metrics.fullStaffHeight, 0)
      const lastStaffBottom = allStaffPositions[allStaffPositions.length - 1]?.at(-1)
        ? allStaffPositions[allStaffPositions.length - 1].at(-1).y + allStaffPositions[allStaffPositions.length - 1].at(-1).metrics.fullStaffHeight
        : config.marginTop

      console.log('Staff config:', {
        page: pagePlan.pageIndex + 1,
        usableHeight: dimensions.height - config.marginTop - config.marginBottom,
        totalStavesHeight,
        totalGapsHeight: gapSequence.reduce((sum, gap) => sum + gap, 0),
        totalContentHeight: totalStavesHeight + gapSequence.reduce((sum, gap) => sum + gap, 0),
        lastStaffBottom,
        bottomMarginLine: dimensions.height - config.marginBottom,
        staffMetrics: metricList.map((metrics) => ({
          spacingBetweenLinesPx: metrics.spacingBetweenLinesPx,
          staffHeight: metrics.staffHeight,
          fullStaffHeight: metrics.fullStaffHeight,
          spaceAbovePx: metrics.spaceAbovePx,
          spaceBelowPx: metrics.spaceBelowPx,
        })),
        staffGap: config.staffGap
      })
    }

    if (showMarginaliaFrameBorder.value && pagePlan.marginaliaLayout?.hasVisibleContent) {
      drawFrameBorder(overlayContext, pagePlan.marginaliaLayout.frameRect)
    }

    if (showSystemFrameBorders.value) {
      drawFrameBorder(overlayContext, {
        x: config.marginLeft,
        y: config.marginTop + reservedTopHeight,
        width: Math.max(0, dimensions.width - config.marginLeft - config.marginRight),
        height: Math.max(0, dimensions.height - config.marginBottom - (config.marginTop + reservedTopHeight)),
      })
    }

    syncRenderedSurfaceDisplaySize(surface, isSvgMode)
  }
}

const renderStaffPaper = async () => {
  // console.log('%c[renderStaffPaper] START', 'color: green; font-weight: bold')
  // console.log('  Waiting for nextTick...')
  await nextTick()
  // console.log('  nextTick resolved, calling drawStaves...')
  drawStaves()
  // console.log('  drawStaves complete')
  
  // Check surface state after drawStaves
  // const surface = renderSurfaceRef.value
  // if (surface) {
  //   console.log('  Surface after drawStaves:', {
  //     'style.width': surface.style.width,
  //     'style.height': surface.style.height
  //   })
  // }
  
  // Recalculate display size after canvas buffer is set up
  // This ensures CSS dimensions are applied after direct canvas manipulation
  calculateContainerSize('renderStaffPaper-after-draw')
  
  // Force Vue to flush the style updates to the DOM
  // console.log('  Waiting for second nextTick...')
  await nextTick()
  
  // Check final surface state
  // if (surface) {
  //   console.log('  Surface FINAL state:', {
  //     'style.width': surface.style.width,
  //     'style.height': surface.style.height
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
    systemsPerPage,
    systemSpacing,
    showLeftBarline,
    showRightBarline,
    rightBarlineSpanMode,
    verticalAlignment,
    interStaveSpacing,
    customStaffGaps,
    renderMode,
    spatiumValue,
    spaceAboveStaffLn,
    spaceBelowStaffLn,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    showDebugOverlay,
    showMarginalia,
    showMarginaliaFrameBorder,
    showSystemFrameBorders,
    // Instrument names settings - first line
    showInstrumentNames,
    nameDisplayMode,
    autoIndentForNames,
    nameDistanceSpatium,
    repeatedNameDistanceSpatium,
    abbreviateAfterFirstSystem,
    nameFontFamily,
    nameFontSize,
    nameFontWeight,
    nameFontStyle,
    nameTextDecorations,
    // Instrument names settings - second line (global)
    secondLineFontFamily,
    secondLineFontSize,
    secondLineFontWeight,
    secondLineFontStyle,
    secondLineTextDecorations,
    useSecondLineInAbbr,
    moveSecondLineToFirst,
    marginalia,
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

watch(hoveredStaffFromSidebar, async () => {
  await renderStaffPaper()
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

watch(zoomPercent, () => {
  calculateContainerSize('zoomPercent-watcher')
})

// Sync staves array with staffCount changes
watch(staffCount, (newCount, oldCount) => {
  if (newCount === null || newCount === undefined) return
  
  const currentLength = staves.value.length
  const nextGapCount = Math.max(0, newCount - 1)
  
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

  staves.value = staves.value.map((staff, index) => normalizeStaffDefinition(staff, index))

  legacyCustomStaffGaps.value = normalizeGapOverrides(newCount, legacyCustomStaffGaps.value).slice(0, nextGapCount)
}, { immediate: true })  // Run immediately to initialize staves array

// Close nested accordions when parent Instrument Names accordion closes
watch(instrumentNamesAccordionOpen, (isOpen) => {
  if (!isOpen) {
    formattingAccordionOpen.value = false
    assignInstrumentsAccordionOpen.value = false
  }
})

watch(bracketsAccordionOpen, (isOpen) => {
  if (!isOpen && currentBracketType.value) {
    handleBracketTypeChange(null)
  }
})

// Lifecycle hooks
onMounted(async () => {
  console.log('%c[onMounted] START', 'color: purple; font-weight: bold')
  updatePrintStyles()
  await loadSavedPresets()
  
  // Calculate container size and render after DOM is ready
  console.log('  Calling initial calculateContainerSize...')
  calculateContainerSize('onMounted-initial')
  
  console.log('  Calling renderStaffPaper...')
  await renderStaffPaper()
  
  console.log('  Adding resize listener')
  window.addEventListener('resize', handleWindowResize)

  if (typeof ResizeObserver !== 'undefined' && staffContainerRef.value) {
    staffContainerResizeObserver = new ResizeObserver(() => {
      calculateContainerSize('staffContainer-resize-observer')
    })
    staffContainerResizeObserver.observe(staffContainerRef.value)
  }
  console.log('%c[onMounted] END', 'color: purple; font-weight: bold')
})

onUnmounted(() => {
  if (printStyleElement && printStyleElement.parentNode) {
    printStyleElement.parentNode.removeChild(printStyleElement)
  }
  window.removeEventListener('resize', handleWindowResize)
  if (staffContainerResizeObserver) {
    staffContainerResizeObserver.disconnect()
    staffContainerResizeObserver = null
  }
  stopHoldIncrement()
})
</script>
