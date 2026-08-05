<template>
  <div class="mt-2 rounded border border-border-hairline bg-surface p-2">
    <div class="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-muted">
      Staff Symbols
    </div>

    <div class="mb-2 flex items-center gap-2">
      <span class="w-1/3 text-xs text-text-subtle">Clef</span>
      <select
        v-model="staff.clef"
        class="sidebar-input-compact w-2/3"
      >
        <option v-for="opt in clefOptions" :key="opt.value || 'none'" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
    </div>

    <div class="mb-2 flex items-center gap-2">
      <span class="w-1/3 text-xs text-text-subtle">Clef mark</span>
      <select
        v-model="staff.clefAnnotation"
        :disabled="!staff.clef || staff.clef === 'percussion'"
        :class="[
          'sidebar-input-compact w-2/3',
          (!staff.clef || staff.clef === 'percussion') ? 'bg-surface-muted text-text-muted' : ''
        ]"
      >
        <option v-for="opt in clefAnnotationOptions" :key="opt.value || 'none'" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
    </div>

    <AxisOffsetRow
      class="mb-2"
      label="Clef offset"
      label-class="w-1/3 text-xs text-text-subtle"
      row-class="mb-2 flex items-center gap-2"
      control-wrapper-class="flex w-2/3 items-center gap-1"
      :x-value="staff.clefOffsetX"
      :y-value="staff.clefOffsetY"
      @update:x-value="staff.clefOffsetX = $event"
      @update:y-value="staff.clefOffsetY = $event"
    />

    <div class="mb-2 flex items-center gap-2">
      <span class="w-1/3 text-xs text-text-subtle">Clef scale</span>
      <div class="flex w-2/3 items-center gap-2">
        <input
          v-model.number="staff.clefScale"
          type="number"
          min="0.1"
          step="0.05"
          class="sidebar-input sidebar-input-centered w-20"
        />
        <span class="text-[11px] text-text-muted">1 = auto-sized from spatium</span>
      </div>
    </div>

    <div class="mb-2 flex items-center gap-2">
      <span class="w-1/3 text-xs text-text-subtle">Staff spatium</span>
      <div class="flex w-2/3 items-center gap-2">
        <input
          v-model.number="staff.spatiumOverride"
          type="number"
          min="0"
          step="0.5"
          class="sidebar-input sidebar-input-centered w-20"
        />
        <span class="text-[11px] text-text-muted">0 = use global</span>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <span class="w-1/3 text-xs text-text-subtle">Time signature</span>
      <input
        v-model="staff.timeSignature"
        type="text"
        placeholder="4/4, 6/8, C, C|"
        class="sidebar-input w-2/3"
      />
    </div>

    <p class="mt-2 text-[11px] leading-tight text-text-muted">
      Clefs and time signatures are drawn at the start of every system for this staff. Leave a field empty to hide it.
    </p>
  </div>
</template>

<script setup>
import AxisOffsetRow from './AxisOffsetRow.vue'

defineProps({
  clefAnnotationOptions: {
    type: Array,
    required: true,
  },
  clefOptions: {
    type: Array,
    required: true,
  },
  staff: {
    type: Object,
    required: true,
  },
})
</script>
