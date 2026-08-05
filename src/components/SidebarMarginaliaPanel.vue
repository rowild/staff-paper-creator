<template>
  <div class="flex flex-col gap-4 px-3 py-2">
    <header>
      <h2 class="text-xl font-bold text-text-strong">Marginalia</h2>
      <p class="text-xs text-text-muted">
        Empty fields stay hidden. Marginalia is rendered only on the first page and pushes the first systems down.
      </p>
    </header>

    <div class="rounded border border-border-hairline bg-surface px-3 py-1">
      <SidebarToggleRow
        v-model="showMarginalia"
        label="Show / hide"
        row-class="flex w-full items-center justify-between"
      />
    </div>

    <section v-for="field in marginaliaFieldOptions" :key="field.key">
      <button
        type="button"
        class="flex w-full items-center justify-between rounded bg-surface-muted px-3 py-2 text-left"
        @click="toggleMarginaliaField(field.key)"
      >
        <span class="text-xs font-medium text-text-body">{{ field.label }}</span>
        <svg
          :class="['h-4 w-4 text-text-muted transition-transform', openMarginaliaFieldKey === field.key ? 'rotate-180' : '']"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div v-show="openMarginaliaFieldKey === field.key" class="mt-3 flex flex-col gap-2 px-1">
        <input
          v-model="marginalia[field.key].content"
          type="text"
          :placeholder="field.placeholder"
          class="sidebar-input w-full"
        >
        <div class="flex flex-col gap-2">
          <div class="flex items-center gap-2">
            <span class="w-1/3 text-xs text-text-subtle">Font family</span>
            <select v-model="marginalia[field.key].fontFamily" class="sidebar-input-compact w-2/3">
              <option v-for="opt in fontFamilyOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-1/3 text-xs text-text-subtle">Text style</span>
            <div class="w-2/3">
              <TextStyleToggleGroup v-model="marginalia[field.key].textStyles" />
            </div>
          </div>
          <div v-if="MARGINALIA_FIELD_SPECS[field.key].prefix" class="rounded border border-dashed border-border-hairline p-2">
            <div class="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-muted">Prefix</div>
            <input
              v-model="marginalia[field.key].prefixText"
              type="text"
              :placeholder="`${MARGINALIA_FIELD_SPECS[field.key].prefix}:`"
              class="sidebar-input w-full"
            >
            <div class="mt-2 flex flex-col gap-2">
              <div class="flex items-center gap-2">
                <span class="w-1/3 text-xs text-text-subtle">Font family</span>
                <select v-model="marginalia[field.key].prefixFontFamily" class="sidebar-input-compact w-2/3">
                  <option v-for="opt in fontFamilyOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-1/3 text-xs text-text-subtle">Text style</span>
                <div class="w-2/3">
                  <TextStyleToggleGroup v-model="marginalia[field.key].prefixTextStyles" />
                </div>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs text-text-subtle">Text size</span>
                <VerticalSliderControl
                  :model-value="marginalia[field.key].prefixFontSize"
                  :aria-label="`${field.label} prefix text size`"
                  :min="10"
                  :max="72"
                  :value-formatter="(value) => `${value}px`"
                  @update:model-value="(value) => adjustMarginaliaPrefixFontSize(field.key, value - marginalia[field.key].prefixFontSize)"
                />
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs text-text-subtle">Move left/right</span>
                <VerticalSliderControl
                  :model-value="marginalia[field.key].prefixX"
                  :aria-label="`${field.label} prefix horizontal position`"
                  :min="-300"
                  :max="300"
                  :step="5"
                  :value-formatter="formatMarginaliaOffset"
                  @update:model-value="(value) => adjustMarginaliaOffset(field.key, 'prefixX', value - marginalia[field.key].prefixX)"
                />
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs text-text-subtle">Move up/down</span>
                <VerticalSliderControl
                  :model-value="marginalia[field.key].prefixY"
                  :aria-label="`${field.label} prefix vertical position`"
                  :min="-300"
                  :max="300"
                  :step="5"
                  :value-formatter="formatMarginaliaOffset"
                  @update:model-value="(value) => adjustMarginaliaOffset(field.key, 'prefixY', value - marginalia[field.key].prefixY)"
                />
              </div>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs text-text-subtle">Text size</span>
            <VerticalSliderControl
              :model-value="marginalia[field.key].fontSize"
              :aria-label="`${field.label} text size`"
              :min="10"
              :max="72"
              :value-formatter="(value) => `${value}px`"
              @update:model-value="(value) => adjustMarginaliaFontSize(field.key, value - marginalia[field.key].fontSize)"
            />
          </div>
          <div v-if="field.key === 'title' || field.key === 'subtitle'" class="flex items-center gap-2">
            <span class="w-1/3 text-xs text-text-subtle">Alignment</span>
            <select v-model="marginalia[field.key].align" class="sidebar-input-compact w-2/3">
              <option v-for="option in MARGINALIA_ALIGNMENT_OPTIONS" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs text-text-subtle">Move left/right</span>
            <VerticalSliderControl
              :model-value="marginalia[field.key].x"
              :aria-label="`${field.label} horizontal position`"
              :min="-300"
              :max="300"
              :step="5"
              :value-formatter="formatMarginaliaOffset"
              @update:model-value="(value) => adjustMarginaliaOffset(field.key, 'x', value - marginalia[field.key].x)"
            />
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs text-text-subtle">Move up/down</span>
            <VerticalSliderControl
              :model-value="marginalia[field.key].y"
              :aria-label="`${field.label} vertical position`"
              :min="-300"
              :max="300"
              :step="5"
              :value-formatter="formatMarginaliaOffset"
              @update:model-value="(value) => adjustMarginaliaOffset(field.key, 'y', value - marginalia[field.key].y)"
            />
          </div>
        </div>
      </div>
    </section>

    <div class="flex flex-col gap-2 rounded border border-border-hairline bg-surface p-3">
      <SidebarToggleRow v-model="showMarginaliaFrameBorder" label="Show marginalia frame border" />
      <SidebarToggleRow v-model="showSystemFrameBorders" label="Show system borders" />
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import SidebarToggleRow from './SidebarToggleRow.vue'
import TextStyleToggleGroup from './TextStyleToggleGroup.vue'
import VerticalSliderControl from './VerticalSliderControl.vue'
import { useSidebarPanelContext } from '../composables/sidebarPanelContext.js'

export default defineComponent({
  name: 'SidebarMarginaliaPanel',
  components: {
    SidebarToggleRow,
    TextStyleToggleGroup,
    VerticalSliderControl,
  },
  setup() {
    return useSidebarPanelContext()
  },
})
</script>
