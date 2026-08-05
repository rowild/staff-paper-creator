<template>
  <div class="flex flex-wrap items-center gap-1">
    <button
      v-for="option in TEXT_STYLE_OPTIONS"
      :key="option.value"
      type="button"
      v-tooltip="option.tooltip"
      :aria-label="option.label"
      :class="[
        'flex h-7 w-7 items-center justify-center rounded-md border text-[13px] shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-accent',
        isActive(option.value)
          ? 'border-accent bg-accent-fill text-on-accent'
          : 'border-border-control bg-surface text-text-body hover:border-border-control hover:bg-surface-muted'
      ]"
      @click="toggleStyle(option.value)"
    >
      <span v-if="option.value === 'bold'" class="font-black leading-none">B</span>
      <span v-else-if="option.value === 'italic'" class="font-semibold italic leading-none">I</span>
      <span v-else-if="option.value === 'underline'" class="relative font-semibold leading-none">
        U
        <span class="absolute inset-x-0 bottom-[-1px] border-t border-current"></span>
      </span>
      <span v-else class="relative font-semibold leading-none">
        S
        <span class="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-current"></span>
      </span>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { normalizeTextStyles, TEXT_STYLE_OPTIONS } from '../utils/textStyles.js'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['update:modelValue'])

const activeStyles = computed(() => normalizeTextStyles(props.modelValue))

const isActive = (style) => activeStyles.value.includes(style)

const toggleStyle = (style) => {
  const nextStyles = activeStyles.value.includes(style)
    ? activeStyles.value.filter((entry) => entry !== style)
    : [...activeStyles.value, style]

  emit('update:modelValue', normalizeTextStyles(nextStyles))
}
</script>
