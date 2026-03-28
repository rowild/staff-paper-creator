<template>
  <div :class="embedded ? 'p-0' : 'p-6'">
    <!-- Header -->
    <div v-if="!embedded" class="flex items-center justify-between gap-2 mb-6">
      <h2 class="text-xl font-bold text-gray-800">Add Brackets | Braces</h2>
    </div>

    <!-- Bracket Type Selection -->
    <div class="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
      <div class="flex items-center justify-between mb-3">
        <div class="flex items-center gap-1.5">
          <h3 class="text-[11px] font-medium uppercase tracking-wide text-gray-500">Select Bracket Type</h3>
          <button
            type="button"
            class="flex h-5 w-5 items-center justify-center rounded-full border border-gray-300 text-[11px] font-semibold text-gray-500 transition-colors hover:border-gray-400 hover:bg-gray-100 hover:text-gray-700"
            style="line-height: initial;"
            aria-label="Show bracket help"
            v-tooltip="'Show bracket help'"
            @click="isHelpModalOpen = true"
          >
            i
          </button>
        </div>
        <button
          @click="clearSelection"
          class="text-lg font-bold px-2 py-0.5 rounded transition-colors"
          :class="selectedType ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer' : 'invisible'"
          title="Clear selection"
        >
          ×
        </button>
      </div>
      <div class="grid grid-cols-4 gap-2">
        <label
          v-for="type in bracketTypes"
          :key="type.value"
          class="flex h-14 items-center justify-center rounded-lg cursor-pointer transition-colors border"
          :class="[
            selectedType === type.value
              ? 'bg-blue-50 ring-2 ring-blue-500 border-blue-500'
              : 'hover:bg-gray-50 border-gray-200'
          ]"
          v-tooltip="getBracketTypeTooltip(type)"
        >
          <input
            type="radio"
            :value="type.value"
            v-model="selectedType"
            class="sr-only"
          />
          <span class="text-3xl">{{ type.icon }}</span>
        </label>
      </div>
    </div>

    <!-- Status -->
    <div v-if="isSelectingEnd" class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
      <p class="text-sm text-yellow-800">
        <strong>Click the ending staff</strong> to complete the bracket, or press <kbd class="px-1 py-0.5 bg-yellow-100 rounded text-xs">Esc</kbd> to cancel.
      </p>
    </div>

    <!-- Existing Groups List -->
    <div v-if="groups.length > 0" class="rounded-lg border border-gray-200 bg-gray-50 p-3">
      <div class="mb-3 flex items-center justify-between gap-3">
        <h3 class="text-[11px] font-medium uppercase tracking-wide text-gray-500">Existing Groups</h3>
        <span class="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-gray-500">{{ groups.length }}</span>
      </div>
      <div class="space-y-3">
        <div
          v-for="(group, index) in groups"
          :key="group.id"
          class="rounded-lg border border-gray-200 bg-gray-50 transition-colors cursor-pointer hover:border-blue-300 hover:bg-blue-50/50"
          @mouseenter="$emit('hover-group', group.id)"
          @mouseleave="$emit('hover-group', null)"
        >
          <div class="flex items-center justify-between px-3 py-2">
            <button
              type="button"
              class="flex min-w-0 flex-1 items-center gap-2 text-left"
              @click="toggleGroupCollapse(group.id)"
            >
              <span class="text-xl leading-none text-gray-700">{{ getIconForType(group.connectorType) }}</span>
              <span class="truncate text-sm font-medium text-gray-700">Group {{ index + 1 }}</span>
              <svg
                :class="['h-3.5 w-3.5 text-gray-400 transition-transform', isGroupCollapsed(group.id) ? '' : 'rotate-180']"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <button
              @click.stop="$emit('delete-group', group.id)"
              class="ml-2 flex-shrink-0 p-1 text-red-500 hover:text-red-700"
              aria-label="Delete group"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>

          <div v-show="!isGroupCollapsed(group.id)" class="border-t border-gray-200 px-3 pb-3 pt-2">
            <div class="mb-2 flex items-start gap-2">
              <span class="text-xl flex-shrink-0">{{ getIconForType(group.connectorType) }}</span>
              <div class="flex flex-1 gap-1">
                <input
                  type="text"
                  :value="group.name"
                  :ref="(el) => setGroupTextInputRef(group.id, 'name', el)"
                  @input="updateGroupName(group, $event.target.value)"
                  placeholder="Full name..."
                  class="w-2/3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <input
                  type="text"
                  :value="group.abbreviation"
                  :ref="(el) => setGroupTextInputRef(group.id, 'abbreviation', el)"
                  @input="updateGroupAbbreviation(group, $event.target.value)"
                  placeholder="Abbr."
                  class="w-1/3 text-xs text-gray-700 bg-white border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div class="mb-2 flex gap-1">
              <div class="flex w-2/3 flex-wrap gap-1">
                <button
                  v-for="symbol in NAME_SYMBOL_OPTIONS"
                  :key="`group-name-${group.id}-${symbol.value}`"
                  type="button"
                  :title="symbol.title"
                  class="rounded border border-gray-300 bg-white px-1.5 py-0.5 text-[11px] text-gray-600 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  @mousedown.prevent="insertGroupNameSymbol(group, 'name', symbol.value)"
                >
                  {{ symbol.label }}
                </button>
              </div>
              <div class="flex w-1/3 flex-wrap gap-1">
                <button
                  v-for="symbol in NAME_SYMBOL_OPTIONS"
                  :key="`group-abbr-${group.id}-${symbol.value}`"
                  type="button"
                  :title="symbol.title"
                  class="rounded border border-gray-300 bg-white px-1.5 py-0.5 text-[11px] text-gray-600 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  @mousedown.prevent="insertGroupNameSymbol(group, 'abbreviation', symbol.value)"
                >
                  {{ symbol.label }}
                </button>
              </div>
            </div>

            <div class="flex items-center justify-between">
              <p class="text-xs text-gray-500">
                {{ group.startStaffIndex === group.endStaffIndex
                  ? `Staff ${group.startStaffIndex + 1}`
                  : `Staves ${group.startStaffIndex + 1} – ${group.endStaffIndex + 1}` }}
              </p>
            </div>
            <div class="mt-2 grid grid-cols-2 gap-2">
              <label class="flex flex-col gap-1">
                <span class="text-xs text-gray-600">Beginning staff</span>
                <select
                  :value="group.startStaffIndex"
                  @change="updateGroupStartStaff(group, $event.target.value)"
                  class="rounded border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option
                    v-for="staffIndex in getGroupStartStaffOptions(group)"
                    :key="`group-${group.id}-start-${staffIndex}`"
                    :value="staffIndex"
                  >
                    Staff {{ staffIndex + 1 }}
                  </option>
                </select>
              </label>
              <label class="flex flex-col gap-1">
                <span class="text-xs text-gray-600">End staff</span>
                <select
                  :value="group.endStaffIndex"
                  @change="updateGroupEndStaff(group, $event.target.value)"
                  class="rounded border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option
                    v-for="staffIndex in getGroupEndStaffOptions(group)"
                    :key="`group-${group.id}-end-${staffIndex}`"
                    :value="staffIndex"
                  >
                    Staff {{ staffIndex + 1 }}
                  </option>
                </select>
              </label>
            </div>
            <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
              <label class="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  :checked="group.showGroupFullName"
                  @change="updateGroupShowFullName(group, $event.target.checked)"
                  class="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                Display Full Name
              </label>
              <label class="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  :checked="group.showGroupAbbreviatedName"
                  @change="updateGroupShowAbbreviatedName(group, $event.target.checked)"
                  class="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                Display Abbreviated Name
              </label>
              <label class="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  :checked="getGroupInvisible(group)"
                  @change="updateGroupInvisible(group, $event.target.checked)"
                  class="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                Invisible Bracket
              </label>
            </div>
            <div class="mt-2 flex items-center gap-2">
              <span class="text-xs text-gray-600 w-20">Text size</span>
              <input
                type="number"
                :value="getGroupFontSize(group)"
                @input="updateGroupFontSize(group, $event.target.value)"
                min="1"
                max="72"
                step="0.5"
                class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <span class="text-xs text-gray-400">px</span>
            </div>
            <div class="mt-2 flex items-center gap-2">
              <span class="text-xs text-gray-600 w-20">Label offset</span>
              <div class="flex items-center gap-1">
                <span class="text-[11px] text-gray-400">X</span>
                <input
                  type="number"
                  :value="getGroupNameOffsetX(group)"
                  @input="updateGroupNameOffsetX(group, $event.target.value)"
                  step="1"
                  class="w-16 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div class="flex items-center gap-1">
                <span class="text-[11px] text-gray-400">Y</span>
                <input
                  type="number"
                  :value="getGroupNameOffsetY(group)"
                  @input="updateGroupNameOffsetY(group, $event.target.value)"
                  step="1"
                  class="w-16 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <span class="text-xs text-gray-400">px</span>
            </div>
            <div class="mt-2 flex items-center gap-2">
              <span class="text-xs text-gray-600 w-20">Text style</span>
              <TextStyleToggleGroup
                :model-value="group.textStyles || []"
                @update:model-value="updateGroupTextStyles(group, $event)"
              />
            </div>
            <div class="mt-2 flex items-center gap-2">
              <span class="text-xs text-gray-600 w-20">X offset</span>
              <input
                type="number"
                :value="getGroupBracketXOffset(group)"
                @input="updateGroupBracketXOffset(group, $event.target.value)"
                min="-50"
                max="50"
                step="1"
                class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <span class="text-xs text-gray-400">px</span>
            </div>
            <div v-if="getConnectorVariantOptions(group).length > 0" class="mt-3 space-y-2">
              <div class="flex items-center gap-2">
                <span class="text-xs text-gray-600 w-20">Bracket Type</span>
                <select
                  :value="getGroupConnectorVariant(group)"
                  @change="updateGroupConnectorVariant(group, $event.target.value)"
                  class="flex-1 rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  v-tooltip="getConnectorVariantTooltip(group)"
                >
                  <option
                    v-for="option in getConnectorVariantOptions(group)"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </option>
                </select>
              </div>
              <template v-if="getGroupConnectorVariant(group) === 'custom-brace-v1'">
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Width</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'width', 6)"
                    @input="updateConnectorNumericOption(group, 'width', $event.target.value, { min: 1, max: 30, fallback: 6 })"
                    min="1"
                    max="30"
                    step="0.5"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Thickness</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'lineWidth', 1.4)"
                    @input="updateConnectorNumericOption(group, 'lineWidth', $event.target.value, { min: 0.5, max: 12, fallback: 1.4 })"
                    min="0.5"
                    max="12"
                    step="0.1"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Flare</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'flare', 0.82)"
                    @input="updateConnectorNumericOption(group, 'flare', $event.target.value, { min: 0, max: 2, fallback: 0.82 })"
                    min="0"
                    max="2"
                    step="0.01"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Waist</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'waist', 0.12)"
                    @input="updateConnectorNumericOption(group, 'waist', $event.target.value, { min: 0, max: 1, fallback: 0.12 })"
                    min="0"
                    max="1"
                    step="0.01"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Inset</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'inset', 2)"
                    @input="updateConnectorNumericOption(group, 'inset', $event.target.value, { min: 0, max: 20, fallback: 2 })"
                    min="0"
                    max="20"
                    step="0.5"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                  <label class="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      :checked="getConnectorBooleanOption(group, 'fill', true)"
                      @change="updateConnectorBooleanOption(group, 'fill', $event.target.checked)"
                      class="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    Fill
                  </label>
                  <label class="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      :checked="getConnectorBooleanOption(group, 'stroke', true)"
                      @change="updateConnectorBooleanOption(group, 'stroke', $event.target.checked)"
                      class="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    Stroke
                  </label>
                </div>
              </template>
              <template v-if="isCustomBracketVariant(getGroupConnectorVariant(group))">
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Thickness</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'lineWidth', 4)"
                    @input="updateConnectorNumericOption(group, 'lineWidth', $event.target.value, { min: 0.5, max: 12, fallback: 4 })"
                    min="0.5"
                    max="12"
                    step="0.1"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Inset</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'inset', 0)"
                    @input="updateConnectorNumericOption(group, 'inset', $event.target.value, { min: 0, max: 20, fallback: 0 })"
                    min="0"
                    max="20"
                    step="0.5"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
                <div v-if="getGroupConnectorVariant(group) === 'custom-bracket-v1'" class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Wing width</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'hookWidth', 8)"
                    @input="updateConnectorNumericOption(group, 'hookWidth', $event.target.value, { min: 0, max: 24, fallback: 8 })"
                    min="0"
                    max="24"
                    step="0.5"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
                <div v-if="getGroupConnectorVariant(group) === 'custom-bracket-v1'" class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Wing depth</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'hookDepth', 6)"
                    @input="updateConnectorNumericOption(group, 'hookDepth', $event.target.value, { min: 0, max: 24, fallback: 6 })"
                    min="0"
                    max="24"
                    step="0.5"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
                <div v-if="getGroupConnectorVariant(group) === 'custom-bracket-v1'" class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Wing offset</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'hookVerticalOffset', 2)"
                    @input="updateConnectorNumericOption(group, 'hookVerticalOffset', $event.target.value, { min: 0, max: 24, fallback: 2 })"
                    min="0"
                    max="24"
                    step="0.5"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
                <div v-if="getGroupConnectorVariant(group) === 'custom-bracket-v1'" class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Stem length</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'hookStemLength', 10)"
                    @input="updateConnectorNumericOption(group, 'hookStemLength', $event.target.value, { min: 0, max: 40, fallback: 10 })"
                    min="0"
                    max="40"
                    step="0.5"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
              </template>
              <template v-if="getGroupConnectorVariant(group) === 'custom-single-v1'">
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Thickness</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'lineWidth', 2.35)"
                    @input="updateConnectorNumericOption(group, 'lineWidth', $event.target.value, { min: 0.5, max: 12, fallback: 2.35 })"
                    min="0.5"
                    max="12"
                    step="0.1"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Staff offset</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'staffOffset', 6)"
                    @input="updateConnectorNumericOption(group, 'staffOffset', $event.target.value, { min: 0, max: 40, fallback: 6 })"
                    min="0"
                    max="40"
                    step="0.5"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
              </template>
              <template v-if="getGroupConnectorVariant(group) === 'custom-double-v1'">
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Thickness</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'lineWidth', 2.35)"
                    @input="updateConnectorNumericOption(group, 'lineWidth', $event.target.value, { min: 0.5, max: 12, fallback: 2.35 })"
                    min="0.5"
                    max="12"
                    step="0.1"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Line gap</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'lineGap', 2.35)"
                    @input="updateConnectorNumericOption(group, 'lineGap', $event.target.value, { min: 0, max: 20, fallback: 2.35 })"
                    min="0"
                    max="20"
                    step="0.1"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600 w-20">Staff offset</span>
                  <input
                    type="number"
                    :value="getConnectorNumericOption(group, 'staffOffset', 6)"
                    @input="updateConnectorNumericOption(group, 'staffOffset', $event.target.value, { min: 0, max: 40, fallback: 6 })"
                    min="0"
                    max="40"
                    step="0.5"
                    class="w-20 rounded border border-gray-300 px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span class="text-xs text-gray-400">px</span>
                </div>
              </template>
            </div>
            <div class="mt-3 flex items-center justify-between gap-3">
              <div>
                <p class="text-xs text-gray-600">Space after group</p>
                <p class="text-xs text-gray-400">
                  {{ hasFollowingStaff(group) ? `After staff ${group.endStaffIndex + 1}` : 'No following staff in this system' }}
                </p>
              </div>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @mousedown="startHoldAdjust(() => adjustGroupSpaceAfter(group, -5))"
                  @mouseup="stopHoldAdjust"
                  @mouseleave="stopHoldAdjust"
                  class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs leading-normal text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="!hasFollowingStaff(group) || getGroupSpaceAfter(group) <= 0"
                  :class="{ 'opacity-50 cursor-not-allowed': !hasFollowingStaff(group) || getGroupSpaceAfter(group) <= 0 }"
                >
                  −
                </button>
                <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">
                  {{ hasFollowingStaff(group) ? `${getGroupSpaceAfter(group)}px` : 'n/a' }}
                </div>
                <button
                  type="button"
                  @mousedown="startHoldAdjust(() => adjustGroupSpaceAfter(group, 5))"
                  @mouseup="stopHoldAdjust"
                  @mouseleave="stopHoldAdjust"
                  class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs leading-normal text-gray-700 transition-colors hover:bg-gray-300"
                  :disabled="!hasFollowingStaff(group) || getGroupSpaceAfter(group) >= 200"
                  :class="{ 'opacity-50 cursor-not-allowed': !hasFollowingStaff(group) || getGroupSpaceAfter(group) >= 200 }"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-8 text-gray-500">
      <p class="text-sm">No groups defined yet.</p>
      <p class="text-xs mt-1">Click on staves to create your first bracket.</p>
    </div>

    <InfoModal
      :is-open="isHelpModalOpen"
      title="How to add a bracket"
      @close="isHelpModalOpen = false"
    >
      <p>
        Choose one of the bracket buttons above to enter bracket-placement mode.
      </p>
      <ol class="list-decimal space-y-2 pl-5">
        <li>Select the bracket, brace, single line, or double line connector you want to add.</li>
        <li>Click the first staff.</li>
        <li>Click the last staff.</li>
        <li>Click the same staff twice if you want a single-staff connector.</li>
        <li>Drag the handles after creation to refine the position.</li>
      </ol>
      <p>
        Press <kbd class="rounded bg-gray-100 px-1 py-0.5 text-xs">Esc</kbd> at any time to cancel the current placement.
      </p>
    </InfoModal>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import InfoModal from './InfoModal.vue'
import TextStyleToggleGroup from './TextStyleToggleGroup.vue'
import { NAME_SYMBOL_OPTIONS, insertTextAtInputSelection } from '../utils/nameSymbols.js'

const props = defineProps({
  groups: {
    type: Array,
    default: () => []
  },
  staffCount: {
    type: Number,
    default: 0
  },
  isSelectingEnd: {
    type: Boolean,
    default: false
  },
  currentBracketType: {
    type: [String, null],
    default: null
  },
  embedded: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'delete-group',
  'update:currentBracketType',
  'hover-group',
  'update-group',
  'update-group-space-after',
])

const isHelpModalOpen = ref(false)
const collapsedGroups = ref({})
const groupTextInputRefs = ref({})

const isGroupCollapsed = (groupId) => collapsedGroups.value[groupId] !== false

const toggleGroupCollapse = (groupId) => {
  collapsedGroups.value = {
    ...collapsedGroups.value,
    [groupId]: !isGroupCollapsed(groupId),
  }
}

const getGroupTextInputRefKey = (groupId, field) => `${groupId}:${field}`

const setGroupTextInputRef = (groupId, field, element) => {
  const key = getGroupTextInputRefKey(groupId, field)
  if (element) {
    groupTextInputRefs.value[key] = element
  } else {
    delete groupTextInputRefs.value[key]
  }
}

watch(
  () => props.groups,
  (nextGroups) => {
    const nextState = {}
    nextGroups.forEach((group) => {
      nextState[group.id] = collapsedGroups.value[group.id] ?? true
    })
    collapsedGroups.value = nextState
  },
  { immediate: true, deep: true }
)

// Helper functions for group updates
const updateGroupName = (group, newName) => {
  group.name = newName
  emit('update-group', group)
}

const updateGroupAbbreviation = (group, abbreviation) => {
  group.abbreviation = abbreviation
  emit('update-group', group)
}

const insertGroupNameSymbol = (group, field, symbol) => {
  if (!group || typeof field !== 'string') return

  const inputElement = groupTextInputRefs.value[getGroupTextInputRefKey(group.id, field)]
  insertTextAtInputSelection(
    inputElement,
    group[field],
    symbol,
    (nextValue) => {
      group[field] = nextValue
    }
  )

  emit('update-group', group)
}

const updateGroupShowFullName = (group, showName) => {
  group.showGroupFullName = showName
  group.showGroupName = showName || group.showGroupAbbreviatedName
  emit('update-group', group)
}

const updateGroupShowAbbreviatedName = (group, showName) => {
  group.showGroupAbbreviatedName = showName
  group.showGroupName = showName || group.showGroupFullName
  emit('update-group', group)
}

const getGroupInvisible = (group) => group.invisible === true

const updateGroupInvisible = (group, isInvisible) => {
  group.invisible = isInvisible
  emit('update-group', group)
}

const getStaffIndexOptions = () =>
  Array.from({ length: props.staffCount }, (_, index) => index)

const getGroupStartStaffOptions = (group) =>
  getStaffIndexOptions().filter((staffIndex) => staffIndex <= group.endStaffIndex)

const getGroupEndStaffOptions = (group) =>
  getStaffIndexOptions().filter((staffIndex) => staffIndex >= group.startStaffIndex)

const updateGroupStartStaff = (group, nextValue) => {
  const parsed = Number(nextValue)
  if (!Number.isFinite(parsed)) return

  group.startStaffIndex = Math.max(0, Math.min(group.endStaffIndex, parsed))
  emit('update-group', group)
}

const updateGroupEndStaff = (group, nextValue) => {
  const parsed = Number(nextValue)
  if (!Number.isFinite(parsed)) return

  const maxStaffIndex = Math.max(0, props.staffCount - 1)
  group.endStaffIndex = Math.max(group.startStaffIndex, Math.min(maxStaffIndex, parsed))
  emit('update-group', group)
}

const getGroupFontSize = (group) => {
  const value = Number(group.fontSize)
  return Number.isFinite(value) ? value : 16
}

const updateGroupFontSize = (group, nextValue) => {
  const parsed = Number(nextValue)
  group.fontSize = Number.isFinite(parsed) ? Math.max(1, Math.min(72, parsed)) : 16
  emit('update-group', group)
}

const updateGroupTextStyles = (group, textStyles) => {
  group.textStyles = textStyles
  emit('update-group', group)
}

const getGroupNameOffsetX = (group) => {
  const value = Number(group.nameOffsetX)
  return Number.isFinite(value) ? value : 0
}

const getGroupNameOffsetY = (group) => {
  const value = Number(group.nameOffsetY)
  return Number.isFinite(value) ? value : 0
}

const updateGroupNameOffsetX = (group, nextValue) => {
  const parsed = Number(nextValue)
  group.nameOffsetX = Number.isFinite(parsed) ? parsed : 0
  emit('update-group', group)
}

const updateGroupNameOffsetY = (group, nextValue) => {
  const parsed = Number(nextValue)
  group.nameOffsetY = Number.isFinite(parsed) ? parsed : 0
  emit('update-group', group)
}

const BRACE_VARIANT_OPTIONS = Object.freeze([
  { value: 'native', label: 'Native brace' },
  { value: 'custom-brace-v1', label: 'Custom brace v1' },
])

const BRACKET_VARIANT_OPTIONS = Object.freeze([
  { value: 'native', label: 'Native bracket' },
  { value: 'custom-bracket-v1', label: 'Custom bracket v1' },
  { value: 'custom-bracket-plain-v1', label: 'Custom bracket plain v1' },
])

const SINGLE_VARIANT_OPTIONS = Object.freeze([
  { value: 'native', label: 'Native single line' },
  { value: 'custom-single-v1', label: 'Custom single line v1' },
])

const DOUBLE_VARIANT_OPTIONS = Object.freeze([
  { value: 'native', label: 'Native double line' },
  { value: 'custom-double-v1', label: 'Custom double line v1' },
])

const getDefaultConnectorOptionsForVariant = (connectorVariant) => {
  switch (connectorVariant) {
    case 'custom-brace-v1':
      return {
        width: 6,
        lineWidth: 1.4,
        flare: 0.82,
        waist: 0.12,
        inset: 2,
        fill: true,
        stroke: true,
        xShift: 0,
      }
    case 'custom-bracket-v1':
      return {
        lineWidth: 4,
        inset: 0,
        hookWidth: 8,
        hookDepth: 6,
        hookVerticalOffset: 2,
        hookStemLength: 10,
        xShift: 0,
      }
    case 'custom-bracket-plain-v1':
      return {
        lineWidth: 4,
        inset: 0,
        xShift: 0,
      }
    case 'custom-single-v1':
      return {
        lineWidth: 2.35,
        staffOffset: 6,
        xShift: 0,
      }
    case 'custom-double-v1':
      return {
        lineWidth: 2.35,
        lineGap: 2.35,
        staffOffset: 6,
        xShift: 0,
      }
    default:
      return {}
  }
}

const getGroupConnectorVariant = (group) => group.connectorVariant || 'native'

const getConnectorVariantOptions = (group) => {
  if (group.connectorType === 'BRACE') return BRACE_VARIANT_OPTIONS
  if (group.connectorType === 'BRACKET') return BRACKET_VARIANT_OPTIONS
  if (group.connectorType === 'SINGLE') return SINGLE_VARIANT_OPTIONS
  if (group.connectorType === 'DOUBLE') return DOUBLE_VARIANT_OPTIONS
  return []
}

const getConnectorVariantTooltip = (group) => {
  if (group.connectorType === 'BRACE') {
    return 'Choose whether this brace uses the native VexFlow renderer or the configurable custom brace'
  }
  if (group.connectorType === 'BRACKET') {
    return 'Choose whether this bracket uses the native VexFlow glyph, the custom bracket with wings, or the wingless custom bracket'
  }
  if (group.connectorType === 'SINGLE') {
    return 'Choose whether this single line uses the native connector or the configurable custom renderer'
  }
  if (group.connectorType === 'DOUBLE') {
    return 'Choose whether this double line uses the native connector or the configurable custom renderer'
  }
  return 'Choose the connector renderer'
}

const updateGroupConnectorVariant = (group, connectorVariant) => {
  group.connectorVariant = connectorVariant || 'native'
  group.connectorOptions = {
    ...getDefaultConnectorOptionsForVariant(group.connectorVariant),
    ...(group.connectorOptions || {}),
  }

  emit('update-group', group)
}

const getGroupConnectorWidth = (group) => {
  const value = Number(group.connectorOptions?.width)
  return Number.isFinite(value) ? value : 6
}

const getConnectorNumericOption = (group, key, fallback) => {
  const value = Number(group.connectorOptions?.[key])
  return Number.isFinite(value) ? value : fallback
}

const updateConnectorNumericOption = (group, key, nextValue, { min = -Infinity, max = Infinity, fallback = 0 } = {}) => {
  const parsed = Number(nextValue)
  const normalized = Number.isFinite(parsed)
    ? Math.max(min, Math.min(max, parsed))
    : fallback

  group.connectorOptions = {
    ...getDefaultConnectorOptionsForVariant(group.connectorVariant),
    ...(group.connectorOptions || {}),
    [key]: normalized,
  }

  emit('update-group', group)
}

const getConnectorBooleanOption = (group, key, fallback = false) => {
  const value = group.connectorOptions?.[key]
  return typeof value === 'boolean' ? value : fallback
}

const updateConnectorBooleanOption = (group, key, nextValue) => {
  group.connectorOptions = {
    ...getDefaultConnectorOptionsForVariant(group.connectorVariant),
    ...(group.connectorOptions || {}),
    [key]: nextValue === true,
  }

  emit('update-group', group)
}

const getGroupBracketXOffset = (group) => getConnectorNumericOption(group, 'xShift', 0)

const updateGroupBracketXOffset = (group, nextValue) => {
  updateConnectorNumericOption(group, 'xShift', nextValue, { min: -50, max: 50, fallback: 0 })
}

const updateGroupConnectorWidth = (group, nextWidth) => {
  const parsedWidth = Number(nextWidth)
  const width = Number.isFinite(parsedWidth)
    ? Math.max(1, Math.min(30, parsedWidth))
    : 6

  group.connectorVariant = 'custom-brace-v1'
  group.connectorOptions = {
    ...(group.connectorOptions || {}),
    width,
  }

  emit('update-group', group)
}

const isCustomBracketVariant = (connectorVariant) =>
  connectorVariant === 'custom-bracket-v1' || connectorVariant === 'custom-bracket-plain-v1'

const getGroupBracketLineWidth = (group) => {
  const value = Number(group.connectorOptions?.lineWidth)
  return Number.isFinite(value) ? value : 4
}

const updateGroupBracketLineWidth = (group, nextValue) => {
  const parsed = Number(nextValue)
  const lineWidth = Number.isFinite(parsed)
    ? Math.max(0.5, Math.min(12, parsed))
    : 4

  if (!isCustomBracketVariant(group.connectorVariant)) {
    group.connectorVariant = 'custom-bracket-v1'
  }

  group.connectorOptions = {
    ...getDefaultConnectorOptionsForVariant(group.connectorVariant),
    ...(group.connectorOptions || {}),
    lineWidth,
  }

  emit('update-group', group)
}

const getGroupBracketHookWidth = (group) => {
  const value = Number(group.connectorOptions?.hookWidth)
  return Number.isFinite(value) ? value : 8
}

const updateGroupBracketHookWidth = (group, nextValue) => {
  const parsed = Number(nextValue)
  const hookWidth = Number.isFinite(parsed)
    ? Math.max(0, Math.min(24, parsed))
    : 8

  group.connectorVariant = 'custom-bracket-v1'
  group.connectorOptions = {
    ...getDefaultConnectorOptionsForVariant('custom-bracket-v1'),
    ...(group.connectorOptions || {}),
    hookWidth,
  }

  emit('update-group', group)
}

const getGroupBracketHookDepth = (group) => {
  const value = Number(group.connectorOptions?.hookDepth)
  return Number.isFinite(value) ? value : 6
}

const updateGroupBracketHookDepth = (group, nextValue) => {
  const parsed = Number(nextValue)
  const hookDepth = Number.isFinite(parsed)
    ? Math.max(0, Math.min(24, parsed))
    : 6

  group.connectorVariant = 'custom-bracket-v1'
  group.connectorOptions = {
    ...getDefaultConnectorOptionsForVariant('custom-bracket-v1'),
    ...(group.connectorOptions || {}),
    hookDepth,
  }

  emit('update-group', group)
}

const hasFollowingStaff = (group) => group.endStaffIndex < props.staffCount - 1

const getGroupSpaceAfter = (group) => {
  if (!hasFollowingStaff(group)) return 0

  const value = Number(group.spaceAfter ?? 0)
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

const updateGroupSpaceAfter = (group, nextValue) => {
  if (!hasFollowingStaff(group)) return

  emit('update-group-space-after', {
    groupId: group.id,
    value: Math.max(0, Math.min(200, nextValue))
  })
}

const adjustGroupSpaceAfter = (group, delta) => {
  updateGroupSpaceAfter(group, getGroupSpaceAfter(group) + delta)
}

// Bracket type options (4 essential bracket/connector types)
const bracketTypes = [
  {
    value: 'BRACKET',
    label: 'Bracket',
    icon: '[',
    hasXOffset: false
  },
  {
    value: 'BRACE',
    label: 'Brace',
    icon: '{',
    hasXOffset: true
  },
  {
    value: 'SINGLE',
    label: 'Single line (left)',
    icon: '│',
    hasXOffset: false
  },
  {
    value: 'DOUBLE',
    label: 'Double vertical line',
    icon: '‖',
    hasXOffset: false
  }
]

const getBracketTypeTooltip = (type) =>
  type.hasXOffset
    ? `${type.label} • supports X-offset`
    : type.label

// Selected type (two-way binding with parent)
const selectedType = ref(props.currentBracketType)

watch(selectedType, (newType) => {
  emit('update:currentBracketType', newType)
})

watch(() => props.currentBracketType, (newType) => {
  selectedType.value = newType
}, { immediate: true })

// Clear the bracket type selection
const clearSelection = () => {
  selectedType.value = null
}

// Helper to get icon for a connector type
const getIconForType = (type) => {
  const found = bracketTypes.find(t => t.value === type)
  return found ? found.icon : '['
}

let holdIntervalId = null
let holdTimeoutId = null

const stopHoldAdjust = () => {
  if (holdTimeoutId) {
    clearTimeout(holdTimeoutId)
    holdTimeoutId = null
  }

  if (holdIntervalId) {
    clearInterval(holdIntervalId)
    holdIntervalId = null
  }
}

const startHoldAdjust = (callback, initialDelay = 500, repeatInterval = 100) => {
  callback()

  holdTimeoutId = setTimeout(() => {
    holdIntervalId = setInterval(callback, repeatInterval)
  }, initialDelay)
}

onBeforeUnmount(() => {
  stopHoldAdjust()
})
</script>
