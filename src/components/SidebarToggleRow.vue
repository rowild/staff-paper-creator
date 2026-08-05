<template>
  <div :class="wrapperClass">
    <div :class="rowClass">
      <span v-if="label" :class="labelClass">{{ label }}</span>
      <div :class="controlWrapperClass">
        <button type="button" :class="buttonClasses" @click="$emit('update:modelValue', !modelValue)">
          <span :class="thumbClasses"></span>
        </button>
      </div>
    </div>
    <div v-if="hasDescription" :class="descriptionClass">
      <slot name="description">
        {{ description }}
      </slot>
    </div>
  </div>
</template>

<script setup>
import { computed, useSlots } from 'vue'

const props = defineProps({
  controlWrapperClass: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  descriptionClass: {
    type: String,
    default: 'text-xs text-text-muted italic leading-tight',
  },
  label: {
    type: String,
    default: '',
  },
  labelClass: {
    type: String,
    default: 'text-xs text-text-subtle',
  },
  modelValue: {
    type: Boolean,
    required: true,
  },
  rowClass: {
    type: String,
    default: 'flex items-center justify-between',
  },
  wrapperClass: {
    type: String,
    default: 'flex flex-col gap-1',
  },
})

defineEmits(['update:modelValue'])

const slots = useSlots()

const hasDescription = computed(() => Boolean(props.description || slots.description))

const buttonClasses = computed(() => [
  'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
  props.modelValue ? 'bg-accent-fill' : 'bg-control',
])

const thumbClasses = computed(() => [
  'inline-block h-3 w-3 transform rounded-full bg-surface transition-transform',
  props.modelValue ? 'translate-x-5' : 'translate-x-1',
])
</script>
