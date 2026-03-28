<template>
  <div
    class="rounded border border-gray-200 bg-gray-50 transition-colors"
    :class="isHovered ? 'border-blue-300 bg-blue-50/50' : ''"
    @mouseenter="onHover(staff.id)"
    @mouseleave="onHover(null)"
  >
    <button
      type="button"
      class="flex w-full items-center justify-between px-2 py-2 text-left"
      @click="toggleCollapse(staff.id)"
    >
      <span class="text-xs font-medium text-gray-600">Staff {{ index + 1 }}</span>
      <svg
        :class="['h-3.5 w-3.5 text-gray-400 transition-transform', isCollapsed ? '' : 'rotate-180']"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <div v-show="!isCollapsed" class="px-2 pb-2">
      <StaffPresetPicker
        :index="index"
        :input-id="`preset-search-${staff.id}`"
        :is-active="isPresetSearchActive"
        :on-close-soon="closePresetSearchSoon"
        :on-open="openPresetSearch"
        :on-select="selectPreset"
        :presets="filteredInstrumentPresets"
        :query="presetQuery"
        :set-query="setPresetQuery"
        :staff-id="staff.id"
      />

      <div class="mb-1 text-[11px] font-medium uppercase tracking-wide text-gray-500">
        ...or choose custom name
      </div>

      <datalist :id="autocompleteId">
        <option
          v-for="preset in filteredInstrumentPresets"
          :key="preset.fullName"
          :value="preset.fullName"
        >
          {{ preset.abbreviation }}
        </option>
      </datalist>

      <div class="mb-1 flex gap-1">
        <input
          v-model="staff.fullName"
          type="text"
          :ref="(el) => setTextInputRef(staff.id, 'fullName', el)"
          :list="autocompleteId"
          placeholder="Full name"
          class="sidebar-input w-2/3"
          @input="handleFullNameInput(index)"
          @blur="updateAbbreviationFromFullName(index)"
        />
        <input
          v-model="staff.abbreviation"
          type="text"
          :ref="(el) => setTextInputRef(staff.id, 'abbreviation', el)"
          placeholder="Abbr."
          class="sidebar-input w-1/3"
        />
      </div>
      <NameSymbolButtonRow
        left-field="fullName"
        :left-key-prefix="`staff-full-${staff.id}`"
        right-field="abbreviation"
        :right-key-prefix="`staff-abbr-${staff.id}`"
        :symbol-options="nameSymbolOptions"
        wrapper-class="mb-2 flex gap-1"
        @insert-symbol="insertNameSymbolForField"
      />

      <div class="flex gap-1">
        <input
          v-model="staff.secondLine"
          type="text"
          :ref="(el) => setTextInputRef(staff.id, 'secondLine', el)"
          placeholder="2nd line (e.g., 'in Bb')"
          class="sidebar-input w-2/3"
        />
        <input
          v-model="staff.secondLineAbbr"
          type="text"
          :ref="(el) => setTextInputRef(staff.id, 'secondLineAbbr', el)"
          placeholder="Abbr."
          class="sidebar-input w-1/3"
        />
      </div>
      <NameSymbolButtonRow
        left-field="secondLine"
        :left-key-prefix="`staff-second-${staff.id}`"
        right-field="secondLineAbbr"
        :right-key-prefix="`staff-second-abbr-${staff.id}`"
        :symbol-options="nameSymbolOptions"
        wrapper-class="mt-1 flex gap-1"
        @insert-symbol="insertNameSymbolForField"
      />

      <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
        <label class="flex cursor-pointer items-center gap-1.5">
          <input
            v-model="staff.showFullName"
            type="checkbox"
            class="h-3.5 w-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          Show Full Name
        </label>
        <label class="flex cursor-pointer items-center gap-1.5">
          <input
            v-model="staff.showAbbreviatedName"
            type="checkbox"
            class="h-3.5 w-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          Show Abbreviated Name
        </label>
      </div>

      <AxisOffsetRow
        class="mt-2"
        label="Name offset"
        :x-value="staff.nameOffsetX"
        :y-value="staff.nameOffsetY"
        @update:x-value="staff.nameOffsetX = $event"
        @update:y-value="staff.nameOffsetY = $event"
      />

      <StaffSymbolsPanel
        :staff="staff"
        :clef-options="clefOptions"
        :clef-annotation-options="clefAnnotationOptions"
      />

      <div class="mt-2 flex items-center justify-between gap-3">
        <div>
          <p class="text-xs text-gray-600">Space after staff</p>
          <p class="text-xs text-gray-400">
            {{ hasFollowingStaff ? `Between staff ${index + 1} and ${index + 2}` : 'No following staff in this system' }}
          </p>
        </div>
        <StepperControl
          :model-value="staffGapOverride"
          :editable="false"
          :decrement-disabled="!hasFollowingStaff || staffGapOverride <= 0"
          :increment-disabled="!hasFollowingStaff || staffGapOverride >= 200"
          :decrement="(value) => value - 5"
          :increment="(value) => value + 5"
          :value-formatter="() => hasFollowingStaff ? `${staffGapOverride}px` : 'n/a'"
          @update:model-value="(value) => updateGapOverride(index, value - staffGapOverride)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AxisOffsetRow from './AxisOffsetRow.vue'
import NameSymbolButtonRow from './NameSymbolButtonRow.vue'
import StepperControl from './StepperControl.vue'
import StaffPresetPicker from './StaffPresetPicker.vue'
import StaffSymbolsPanel from './StaffSymbolsPanel.vue'

const props = defineProps({
  activePresetSearchStaffId: {
    type: [String, Number],
    default: null,
  },
  autocompleteId: {
    type: String,
    required: true,
  },
  clefAnnotationOptions: {
    type: Array,
    required: true,
  },
  clefOptions: {
    type: Array,
    required: true,
  },
  closePresetSearchSoon: {
    type: Function,
    required: true,
  },
  filteredInstrumentPresets: {
    type: Array,
    required: true,
  },
  handleFullNameInput: {
    type: Function,
    required: true,
  },
  hasFollowingStaff: {
    type: Boolean,
    required: true,
  },
  index: {
    type: Number,
    required: true,
  },
  insertNameSymbol: {
    type: Function,
    required: true,
  },
  isCollapsed: {
    type: Boolean,
    required: true,
  },
  isHovered: {
    type: Boolean,
    required: true,
  },
  nameSymbolOptions: {
    type: Array,
    required: true,
  },
  onHover: {
    type: Function,
    required: true,
  },
  openPresetSearch: {
    type: Function,
    required: true,
  },
  presetQuery: {
    type: String,
    default: '',
  },
  selectPreset: {
    type: Function,
    required: true,
  },
  setPresetQuery: {
    type: Function,
    required: true,
  },
  setTextInputRef: {
    type: Function,
    required: true,
  },
  staff: {
    type: Object,
    required: true,
  },
  staffGapOverride: {
    type: Number,
    required: true,
  },
  toggleCollapse: {
    type: Function,
    required: true,
  },
  updateAbbreviationFromFullName: {
    type: Function,
    required: true,
  },
  updateGapOverride: {
    type: Function,
    required: true,
  },
})

const isPresetSearchActive = computed(() => props.activePresetSearchStaffId === props.staff.id)

function insertNameSymbolForField(fieldKey, symbolValue) {
  props.insertNameSymbol(props.index, props.staff, fieldKey, symbolValue)
}
</script>
