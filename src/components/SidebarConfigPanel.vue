<template>
  <div id="configuration-panel" class="flex flex-col gap-6 px-4 py-4">
    <SidebarAccordionSection v-model:open="pageSettingsAccordionOpen" title="Page Settings">
      <SidebarFieldRow label="Paper size">
        <select
          id="paper-size"
          v-model="selectedPaperSize"
          class="w-2/3 rounded border border-border-control bg-surface px-2 py-1 text-sm text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <option v-for="size in paperSizeOptions" :key="size.value" :value="size.value">
            {{ size.label }}
          </option>
        </select>
      </SidebarFieldRow>

      <SidebarFieldRow label="Orientation">
        <select
          id="orientation"
          v-model="selectedOrientation"
          class="w-2/3 rounded border border-border-control bg-surface px-2 py-1 text-sm text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <option v-for="option in orientationOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </SidebarFieldRow>

      <div>
        <p class="mb-2 text-xs text-text-subtle">Page margins</p>
        <div class="grid grid-cols-9 gap-3">
          <DirectionalMarginControl
            v-model="marginTop"
            label="Top"
            symbol="↑"
            label-placement="below"
            wrapper-class="col-span-3 col-start-4 flex flex-col items-center gap-1"
          />

          <DirectionalMarginControl
            v-model="marginLeft"
            label="Left"
            symbol="←"
            :compact="true"
            label-placement="below"
            wrapper-class="col-span-4 col-start-1 flex items-center justify-center"
          />

          <div class="col-span-1 col-start-5"></div>

          <DirectionalMarginControl
            v-model="marginRight"
            label="Right"
            symbol="→"
            :compact="true"
            :symbol-first="false"
            wrapper-class="col-span-4 col-start-6 flex items-center justify-center"
          />

          <DirectionalMarginControl
            v-model="marginBottom"
            label="Bottom"
            symbol="↓"
            wrapper-class="col-span-3 col-start-4 flex flex-col items-center gap-1"
          />
        </div>
      </div>

      <SidebarFieldRow label="Number of Systems" row-class="flex items-center justify-between gap-2 border-t border-border-hairline pt-2">
        <VerticalSliderControl
          v-model="systemsPerPage"
          aria-label="Number of systems"
          :min="1"
          :max="40"
        />
      </SidebarFieldRow>

      <div v-if="systemsPerPage > 1" class="flex items-center justify-between gap-3">
        <div>
          <span class="text-xs text-text-subtle">System spacing</span>
          <p v-if="isSystemSpacingConstrained" class="text-xs text-danger">
            {{ systemSpacingStatusText }}
          </p>
        </div>
        <VerticalSliderControl
          v-model="systemSpacingControlValue"
          aria-label="System spacing"
          :min="0"
          :max="500"
          :step="1"
          :constrained="isSystemSpacingConstrained"
          :constraint-description="systemSpacingStatusText"
          :value-formatter="(value) => `${value}px`"
        />
      </div>

      <SidebarFieldRow label="System indentations" row-class="flex items-center justify-between gap-2">
        <div class="flex items-center justify-end gap-1 text-right">
          <template v-if="groups.length === 0">
            <span class="text-xs text-text-muted">Add a bracket first</span>
          </template>
          <template v-else>
            <span class="text-xs text-text-muted">configured below</span>
          </template>
        </div>
      </SidebarFieldRow>

      <div v-if="groups.length > 0" class="ml-4 flex flex-col gap-2">
        <SidebarFieldRow label="Auto-indent" row-class="flex items-center justify-between" label-class="text-xs text-text-subtle">
          <div class="flex items-center gap-1">
            <div class="w-14 select-none rounded border border-transparent px-1 py-0.5 text-center text-xs font-medium text-transparent">
              00
            </div>
            <SidebarToggleRow
              v-model="autoIndentForNames"
              label=""
              row-class="contents"
              label-class="hidden"
            />
          </div>
        </SidebarFieldRow>

        <SidebarFieldRow label="1st system" row-class="flex items-center justify-between" label-class="text-xs text-text-subtle">
          <VerticalSliderControl
            v-model="nameDistanceSpatium"
            aria-label="First system indentation"
            :min="1"
            :max="10"
            :step="0.5"
            :value-formatter="(value) => `${value}sp`"
          />
        </SidebarFieldRow>

        <SidebarFieldRow label="Other systems" row-class="flex items-center justify-between" label-class="text-xs text-text-subtle">
          <VerticalSliderControl
            v-model="repeatedNameDistanceSpatium"
            aria-label="Other system indentations"
            :min="0.5"
            :max="10"
            :step="0.5"
            :value-formatter="(value) => `${value}sp`"
          />
        </SidebarFieldRow>
      </div>
    </SidebarAccordionSection>

    <SidebarAccordionSection v-model:open="stavesAccordionOpen" title="Staves">
      <div class="flex items-center justify-between gap-3">
        <span class="text-xs text-text-subtle">Staves per page</span>
        <VerticalSliderControl
          :model-value="staffCount || 12"
          aria-label="Staves per page"
          :min="1"
          :max="40"
          @update:model-value="setStaffCount"
        />
      </div>

      <div class="flex items-center justify-between">
        <div>
          <span class="text-xs text-text-subtle">Spatium</span>
          <p :class="['text-xs', isSpatiumConstrained ? 'text-danger' : 'text-text-muted']">
            {{ spatiumStatusText }}
          </p>
        </div>
        <VerticalSliderControl
          v-model="spatiumControlValue"
          aria-label="Spatium"
          :min="0.25"
          :max="20"
          :step="0.25"
          :constrained="isSpatiumConstrained"
          :constraint-description="spatiumStatusText"
          :value-formatter="(value) => `${value}px`"
        />
      </div>

      <div class="flex items-center justify-between">
        <div>
          <span class="text-xs text-text-subtle">Space above staff</span>
          <p class="text-xs text-text-muted">Ledger lines, stems</p>
        </div>
        <VerticalSliderControl
          v-model="spaceAboveStaffLn"
          aria-label="Space above staff"
          :min="0"
          :max="30"
          :value-formatter="(value) => `${value} ln`"
        />
      </div>

      <div class="flex items-center justify-between">
        <div>
          <span class="text-xs text-text-subtle">Space below staff</span>
          <p class="text-xs text-text-muted">Lyrics, annotations</p>
        </div>
        <VerticalSliderControl
          v-model="spaceBelowStaffLn"
          aria-label="Space below staff"
          :min="0"
          :max="30"
          :value-formatter="(value) => `${value} ln`"
        />
      </div>

      <div class="flex items-center justify-between">
        <div>
          <span class="text-xs text-text-subtle">Space between staves</span>
          <button
            type="button"
            @click="interStaveSpacing = -1"
            :class="[
              'block text-left text-xs! leading-normal hover:underline',
              interStaveSpacing < 0 ? 'cursor-default text-text-muted' : 'text-accent',
            ]"
            :disabled="interStaveSpacing < 0"
          >
            Set to auto
          </button>
          <p v-if="isInterStaveSpacingConstrained" class="text-xs text-danger">
            {{ interStaveSpacingStatusText }}
          </p>
        </div>
        <VerticalSliderControl
          v-model="interStaveSpacingControlValue"
          aria-label="Space between staves"
          :min="0"
          :max="200"
          :step="5"
          :constrained="isInterStaveSpacingConstrained"
          :constraint-description="interStaveSpacingStatusText"
          :value-formatter="(value) => value < 0 ? 'auto' : `${value}px`"
        />
      </div>

      <SidebarToggleRow
        :model-value="verticalAlignment === 'spread'"
        label="Spread staves evenly"
        row-class="flex items-center justify-between gap-3"
        label-class="text-xs text-text-subtle"
        wrapper-class="flex flex-col gap-1"
        @update:model-value="setSpreadSpacingEnabled"
      >
        <template #description>
          <p class="text-xs text-text-muted italic leading-tight">This will set 'Space between staves' to 'auto'!</p>
          <p class="text-xs text-text-muted italic leading-tight">
            Explicit “Space after staff/group” values are preserved and the remaining space is distributed automatically.
          </p>
        </template>
      </SidebarToggleRow>

      <div class="flex justify-end">
        <button
          type="button"
          @click="resetAllCustomSpacing"
          class="text-xs! text-accent hover:underline"
        >
          Reset all “Space after staff/group” values to 0
        </button>
      </div>

      <div class="flex flex-col gap-2">
        <SidebarToggleRow v-model="showLeftBarline" label="Left barline" />
        <SidebarToggleRow v-model="showRightBarline" label="Right barline" />

        <div v-if="showRightBarline || measureSpreadTotal > 0" class="flex items-center gap-2">
          <span class="w-1/3 text-xs text-text-subtle">Barline span</span>
          <select
            v-model="rightBarlineSpanMode"
            class="w-2/3 rounded border border-border-control bg-surface px-2 py-1 text-sm text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <option :value="BARLINE_SPAN_MODES.GROUPS_ONLY">Groups only</option>
            <option :value="BARLINE_SPAN_MODES.FULL_SCORE">Full score</option>
          </select>
        </div>

        <p
          v-if="(showRightBarline || measureSpreadTotal > 0)
            && rightBarlineSpanMode === BARLINE_SPAN_MODES.GROUPS_ONLY
            && !hasBarlineSpanningGroup"
          class="text-[11px] leading-tight text-text-muted"
        >
          No bracket is set to span barlines, so none will be drawn. Choose Full score,
          or tick “Barlines span this group” on a bracket.
        </p>

        <div v-if="showRightBarline || measureSpreadTotal > 0" class="flex flex-col gap-2">
          <span class="text-xs text-text-subtle">Barline style</span>
          <IconPickerRow
            v-model="rightBarlineStyle"
            :options="barlineStyleOptions"
            :columns="5"
          />
          <p
            v-if="finalBarlineAtEndOfScore"
            class="text-[11px] leading-tight text-text-muted"
          >
            <template v-if="totalSystemCount <= 1 && (measureCountsPerSystem[0] || 0) < 2">
              The final bar below is the only barline this score has, so this style
              is not used. Add measures or a system, or switch the final bar off.
            </template>
            <template v-else>
              The score's closing bar uses the final bar below; this style applies to
              every other barline.
            </template>
          </p>
        </div>

        <SidebarToggleRow
          v-model="finalBarlineAtEndOfScore"
          label="Final bar at end of score"
        />
      </div>

      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span class="w-1/3 text-xs text-text-subtle">Spread evenly</span>
          <input
            v-model.number="measureSpreadTotal"
            type="number"
            min="0"
            max="512"
            step="1"
            class="w-20 rounded border border-border-control bg-surface px-2 py-1 text-sm text-center text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
          <button
            type="button"
            class="rounded border border-border-control px-2 py-1 text-xs text-text-body transition-colors hover:bg-surface-muted"
            @click="requestMeasureSpread"
          >
            Spread
          </button>
        </div>

        <template v-if="measureSpreadTotal > 0">
          <p class="text-[11px] text-text-muted">
            Actual total: {{ actualMeasureTotal }} over {{ totalSystemCount }} system(s)
          </p>

          <div
            v-for="(count, systemIndex) in measureCountsPerSystem"
            :key="systemIndex"
            class="flex items-center gap-2"
          >
            <span class="w-1/3 text-xs text-text-subtle">System {{ systemIndex + 1 }}</span>
            <input
              :value="count"
              type="number"
              min="0"
              max="64"
              step="1"
              class="w-20 rounded border border-border-control bg-surface px-2 py-1 text-sm text-center text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              @change="setMeasureOverride(systemIndex, $event.target.value)"
            />
            <button
              v-if="measureOverrides[systemIndex] !== undefined"
              type="button"
              class="text-[11px] text-accent hover:underline"
              @click="clearMeasureOverride(systemIndex)"
            >
              edited — reset
            </button>
          </div>
        </template>
      </div>

      <ConfirmModal
        :is-open="measureSpreadDialogOpen"
        title="Spread measures again"
        message="Some systems have measure counts you set by hand. Keep them and share the rest, or reset everything and spread the total evenly?"
        secondary-label="Keep my overrides"
        confirm-label="Reset everything"
        @close="measureSpreadDialogOpen = false"
        @secondary="applyMeasureSpread({ keepOverrides: true })"
        @confirm="applyMeasureSpread({ keepOverrides: false })"
      />
    </SidebarAccordionSection>

    <SidebarAccordionSection v-model:open="bracketsAccordionOpen" title="Brackets" content-class="mt-4 px-1">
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
    </SidebarAccordionSection>

    <SidebarAccordionSection v-model:open="instrumentNamesAccordionOpen" title="Instrument Names">
      <div class="flex items-center justify-between">
        <span class="w-1/3 text-xs text-text-subtle">Show names</span>
        <div class="flex w-2/3 justify-end">
          <button
            type="button"
            @click="showInstrumentNames = !showInstrumentNames"
            :class="[
              'relative inline-flex h-5 w-9 items-center rounded-full border border-border-control transition-colors',
              showInstrumentNames ? 'bg-accent-fill' : 'bg-control',
            ]"
          >
            <span
              :class="[
                'inline-block h-3 w-3 transform rounded-full transition-transform',
                showInstrumentNames ? 'translate-x-5 bg-on-accent' : 'translate-x-1 bg-border-control',
              ]"
            ></span>
          </button>
        </div>
      </div>

      <div v-if="showInstrumentNames" class="flex flex-col gap-2">
        <SidebarAccordionSection
          v-model:open="formattingAccordionOpen"
          title="Text Formats"
          :nested="true"
          content-class="mt-2 flex flex-col gap-2 pl-2"
        >
          <div class="flex items-center gap-2">
            <span class="w-1/3 text-xs text-text-subtle">Display</span>
            <select
              v-model="nameDisplayMode"
              class="w-2/3 rounded border border-border-control bg-surface px-2 py-1 text-sm text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <option value="full">Full names</option>
              <option value="abbreviated">Abbreviated</option>
            </select>
          </div>
          <p class="text-xs text-text-muted leading-tight">
            Only the first system may use full names. All following systems use abbreviations automatically.
          </p>

          <div class="mt-1 rounded border border-border-control p-2">
            <p class="mb-2 text-xs font-bold uppercase tracking-wide text-text-subtle">First Line</p>

            <div class="mb-1 flex items-center gap-1">
              <select
                v-model="nameFontFamily"
                class="w-2/3 rounded border border-border-control bg-surface px-2 py-1 text-sm text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option v-for="opt in fontFamilyOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
              <span class="text-xs text-text-muted">Size</span>
              <input
                v-model.number="nameFontSize"
                type="number"
                min="8"
                max="32"
                class="w-12 rounded border border-border-control bg-surface px-2 py-1 text-center text-sm text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
              <span class="text-xs text-text-muted">px</span>
            </div>

            <div class="flex items-center gap-1">
              <span class="w-10 text-xs text-text-muted">Style</span>
              <TextStyleToggleGroup v-model="nameTextStyleModel" />
            </div>
          </div>

          <div class="rounded border border-border-control p-2">
            <p class="mb-2 text-xs font-bold uppercase tracking-wide text-text-subtle">Second Line</p>

            <div class="mb-1 flex items-center gap-1">
              <select
                v-model="secondLineFontFamily"
                class="w-2/3 rounded border border-border-control bg-surface px-2 py-1 text-sm text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option v-for="opt in fontFamilyOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
              <span class="text-xs text-text-muted">Size</span>
              <input
                v-model.number="secondLineFontSize"
                type="number"
                min="8"
                max="24"
                class="w-12 rounded border border-border-control bg-surface px-2 py-1 text-center text-sm text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
              <span class="text-xs text-text-muted">px</span>
            </div>

            <div class="mb-2 flex items-center gap-1">
              <span class="w-10 text-xs text-text-muted">Style</span>
              <TextStyleToggleGroup v-model="secondLineTextStyleModel" />
            </div>

            <p class="mb-1 text-xs italic text-text-muted">In abbreviated mode:</p>

            <div class="flex items-center gap-3">
              <label class="flex items-center gap-1 text-xs text-text-subtle">
                <input v-model="useSecondLineInAbbr" type="checkbox" class="h-3 w-3" />
                show/hide
              </label>
              <label class="flex items-center gap-1 text-xs text-text-subtle">
                <input v-model="moveSecondLineToFirst" type="checkbox" class="h-3 w-3" />
                move to first line
              </label>
            </div>
          </div>
        </SidebarAccordionSection>

        <SidebarAccordionSection
          v-model:open="assignInstrumentsAccordionOpen"
          title="Assign instruments to staves"
          :nested="true"
          content-class="mt-2 flex flex-col gap-3 pl-2"
        >
          <StaffAssignmentCard
            v-for="(staff, index) in staves"
            :key="staff.id"
            :active-preset-search-staff-id="activePresetSearchStaffId"
            :autocomplete-id="getInstrumentAutocompleteId(staff.id)"
            :clef-annotation-options="CLEF_ANNOTATION_OPTIONS"
            :clef-options="CLEF_OPTIONS"
            :close-preset-search-soon="closePresetSearchSoon"
            :filtered-instrument-presets="getFilteredInstrumentPresets(staff.id)"
            :handle-full-name-input="handleFullNameInput"
            :has-following-staff="hasFollowingStaff(index)"
            :index="index"
            :insert-name-symbol="insertStaffNameSymbol"
            :is-collapsed="isStaffCardCollapsed(staff.id)"
            :is-hovered="hoveredStaffFromSidebar === staff.id"
            :name-symbol-options="NAME_SYMBOL_OPTIONS"
            :on-hover="handleHoverStaffFromSidebar"
            :open-preset-search="openPresetSearch"
            :preset-query="instrumentPresetQueries[staff.id]"
            :select-preset="selectPresetForStaff"
            :set-preset-query="setInstrumentPresetQuery"
            :set-text-input-ref="setStaffTextInputRef"
            :staff="staff"
            :staff-gap-override="getStaffGapOverride(index)"
            :toggle-collapse="toggleStaffCardCollapse"
            :update-abbreviation-from-full-name="updateAbbreviationFromFullName"
            :update-gap-override="adjustStaffGapOverride"
          />
        </SidebarAccordionSection>
      </div>
    </SidebarAccordionSection>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import BracketsSidebar from './BracketsSidebar.vue'
import ConfirmModal from './ConfirmModal.vue'
import DirectionalMarginControl from './DirectionalMarginControl.vue'
import IconPickerRow from './IconPickerRow.vue'
import SidebarAccordionSection from './SidebarAccordionSection.vue'
import SidebarFieldRow from './SidebarFieldRow.vue'
import SidebarToggleRow from './SidebarToggleRow.vue'
import StaffAssignmentCard from './StaffAssignmentCard.vue'
import TextStyleToggleGroup from './TextStyleToggleGroup.vue'
import VerticalSliderControl from './VerticalSliderControl.vue'
import { useSidebarPanelContext } from '../composables/sidebarPanelContext.js'
import { BARLINE_STYLE_ICONS } from '../utils/barlineIcons.js'

export default defineComponent({
  name: 'SidebarConfigPanel',
  components: {
    BracketsSidebar,
    ConfirmModal,
    DirectionalMarginControl,
    IconPickerRow,
    SidebarAccordionSection,
    SidebarFieldRow,
    SidebarToggleRow,
    StaffAssignmentCard,
    TextStyleToggleGroup,
    VerticalSliderControl,
  },
  setup() {
    const context = useSidebarPanelContext()

    const barlineStyleOptions = [
      { value: 'invisible', label: 'Invisible barline', icon: BARLINE_STYLE_ICONS.invisible },
      { value: 'tick', label: 'Tick barline', icon: BARLINE_STYLE_ICONS.tick },
      { value: 'single', label: 'Single barline', icon: BARLINE_STYLE_ICONS.single },
      { value: 'double', label: 'Double barline', icon: BARLINE_STYLE_ICONS.double },
      { value: 'final', label: 'Final barline', icon: BARLINE_STYLE_ICONS.final },
    ]

    return { ...context, barlineStyleOptions }
  },
})
</script>
