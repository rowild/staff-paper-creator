<template>
  <div :class="rowClass">
    <span v-if="label" :class="labelClass">{{ label }}</span>
    <slot />
  </div>
</template>

<script setup>
defineProps({
  label: {
    type: String,
    default: '',
  },
  labelClass: {
    type: String,
    default: 'text-xs text-text-subtle w-1/3',
  },
  rowClass: {
    type: String,
    default: 'flex items-center gap-2',
  },
})
</script>
