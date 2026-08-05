<template>
  <div :class="wrapperClass">
    <div class="flex w-2/3 flex-wrap gap-1">
      <button
        v-for="symbol in symbolOptions"
        :key="`${leftKeyPrefix}-${symbol.value}`"
        type="button"
        :title="symbol.title"
        class="rounded border border-border-control bg-surface px-1.5 py-0.5 text-[11px] text-text-subtle transition-colors hover:border-accent hover:bg-surface-muted hover:text-accent"
        @mousedown.prevent="$emit('insert-symbol', leftField, symbol.value)"
      >
        {{ symbol.label }}
      </button>
    </div>
    <div class="flex w-1/3 flex-wrap gap-1">
      <button
        v-for="symbol in symbolOptions"
        :key="`${rightKeyPrefix}-${symbol.value}`"
        type="button"
        :title="symbol.title"
        class="rounded border border-border-control bg-surface px-1.5 py-0.5 text-[11px] text-text-subtle transition-colors hover:border-accent hover:bg-surface-muted hover:text-accent"
        @mousedown.prevent="$emit('insert-symbol', rightField, symbol.value)"
      >
        {{ symbol.label }}
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  leftField: {
    type: String,
    required: true,
  },
  leftKeyPrefix: {
    type: String,
    required: true,
  },
  rightField: {
    type: String,
    required: true,
  },
  rightKeyPrefix: {
    type: String,
    required: true,
  },
  symbolOptions: {
    type: Array,
    required: true,
  },
  wrapperClass: {
    type: String,
    default: 'flex gap-1',
  },
})

defineEmits(['insert-symbol'])
</script>
