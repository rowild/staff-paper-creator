<template>
  <div :class="rowClass">
    <span :class="labelClass">{{ label }}</span>
    <div :class="controlWrapperClass">
      <span class="text-[11px] text-text-muted">X</span>
      <input
        :value="xValue"
        type="number"
        :step="step"
        :class="inputClass"
        @input="$emit('update:xValue', Number($event.target.value))"
      />
      <span class="text-[11px] text-text-muted">Y</span>
      <input
        :value="yValue"
        type="number"
        :step="step"
        :class="inputClass"
        @input="$emit('update:yValue', Number($event.target.value))"
      />
      <span v-if="unit" class="text-xs text-text-muted">{{ unit }}</span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  controlWrapperClass: {
    type: String,
    default: 'flex items-center gap-1',
  },
  inputClass: {
    type: String,
    default: 'sidebar-input sidebar-input-centered w-16',
  },
  label: {
    type: String,
    required: true,
  },
  labelClass: {
    type: String,
    default: 'w-20 text-xs text-text-subtle',
  },
  rowClass: {
    type: String,
    default: 'flex items-center gap-2',
  },
  step: {
    type: Number,
    default: 1,
  },
  unit: {
    type: String,
    default: 'px',
  },
  xValue: {
    type: Number,
    required: true,
  },
  yValue: {
    type: Number,
    required: true,
  },
})

defineEmits(['update:xValue', 'update:yValue'])
</script>
