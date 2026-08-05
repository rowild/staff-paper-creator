<template>
  <div :class="wrapperClass">
    <div v-if="labelPlacement === 'above'" :class="labelRowClass">
      <span v-if="symbolFirst" class="text-sm">{{ symbol }}</span>
      <span :class="labelTextClass">{{ label }}</span>
      <span v-if="!symbolFirst" class="text-sm">{{ symbol }}</span>
    </div>

    <StepperControl
      :model-value="modelValue"
      :min="min"
      :step="step"
      :button-class="resolvedButtonClass"
      @update:model-value="$emit('update:modelValue', $event)"
    />

    <div v-if="labelPlacement === 'below'" :class="labelRowClass">
      <span v-if="symbolFirst" class="text-sm">{{ symbol }}</span>
      <span :class="labelTextClass">{{ label }}</span>
      <span v-if="!symbolFirst" class="text-sm">{{ symbol }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import StepperControl from './StepperControl.vue'

const props = defineProps({
  compact: {
    type: Boolean,
    default: false,
  },
  label: {
    type: String,
    required: true,
  },
  labelPlacement: {
    type: String,
    default: 'above',
  },
  min: {
    type: Number,
    default: 0,
  },
  modelValue: {
    type: Number,
    required: true,
  },
  step: {
    type: Number,
    default: 10,
  },
  symbol: {
    type: String,
    required: true,
  },
  symbolFirst: {
    type: Boolean,
    default: true,
  },
  wrapperClass: {
    type: String,
    required: true,
  },
})

defineEmits(['update:modelValue'])

const resolvedButtonClass = computed(() => (
  'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gray-200 p-0 leading-none text-gray-700 transition-colors hover:bg-gray-300'
))

const labelRowClass = computed(() => (
  props.compact ? 'flex items-center gap-0.5' : 'flex items-center gap-1'
))

const labelTextClass = computed(() => (
  props.compact ? 'text-[11px] text-gray-500' : 'text-xs text-gray-500'
))
</script>
