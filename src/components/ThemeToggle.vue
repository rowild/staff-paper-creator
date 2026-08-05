<template>
  <button
    type="button"
    class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-control bg-surface text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    :aria-label="label"
    v-tooltip="label"
    @click="cycleTheme"
  >
    <!-- system -->
    <svg v-if="preference === 'system'" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="4" width="20" height="13" rx="2" stroke-width="2" />
      <path stroke-linecap="round" stroke-width="2" d="M8 21h8" />
    </svg>
    <!-- light -->
    <svg v-else-if="preference === 'light'" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke-width="2" />
      <path stroke-linecap="round" stroke-width="2" d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </svg>
    <!-- dark -->
    <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { useTheme } from '../composables/useTheme.js'

const { preference, cycleTheme } = useTheme()

const LABELS = {
  system: 'Theme: follow system — click for light',
  light: 'Theme: light — click for dark',
  dark: 'Theme: dark — click to follow system',
}

const label = computed(() => LABELS[preference.value])
</script>
