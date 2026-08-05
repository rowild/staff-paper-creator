<template>
  <section>
    <button
      type="button"
      :class="headerClasses"
      @click="$emit('update:open', !open)"
    >
      <span :class="titleClasses">{{ title }}</span>
      <svg
        :class="['transition-transform', chevronClasses, open ? 'rotate-180' : '']"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <div v-show="open" :class="contentClasses">
      <slot />
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  contentClass: {
    type: String,
    default: 'mt-3 flex flex-col gap-3 px-1',
  },
  nested: {
    type: Boolean,
    default: false,
  },
  open: {
    type: Boolean,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
})

defineEmits(['update:open'])

const headerClasses = computed(() => (
  props.nested
    ? 'flex w-full items-center justify-between rounded border border-border-hairline bg-surface-muted px-2 py-1.5 text-left'
    : 'flex w-full items-center justify-between rounded bg-surface-muted px-4 py-2 text-left'
))

const titleClasses = computed(() => (
  props.nested
    ? 'text-sm font-medium text-text-subtle'
    : 'text-lg font-semibold text-text-strong'
))

const chevronClasses = computed(() => (
  props.nested
    ? 'h-3 w-3'
    : 'h-4 w-4'
))

const contentClasses = computed(() => props.contentClass)
</script>
