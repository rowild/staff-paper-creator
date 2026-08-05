<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 print-hidden"
      aria-modal="true"
      role="dialog"
    >
      <div class="flex max-h-[calc(100vh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-surface shadow-2xl">
        <header class="flex items-center justify-between gap-4 border-b border-border-hairline px-5 py-4">
          <div class="min-w-0 flex-1">
            <slot name="header">
              <h2 class="text-lg font-semibold text-text-strong">{{ title }}</h2>
            </slot>
          </div>
          <button
            type="button"
            class="flex h-8 w-8 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-muted hover:text-text-subtle"
            aria-label="Close modal"
            @click="$emit('close')"
          >
            <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <main class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <slot name="main">
            <slot />
          </slot>
        </main>

        <footer
          v-if="$slots.footer"
          class="flex items-center justify-end gap-3 border-t border-border-hairline px-5 py-4"
        >
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { onBeforeUnmount, watch } from 'vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['close'])

const handleKeydown = (event) => {
  if (event.key === 'Escape') {
    emit('close')
  }
}

watch(
  () => props.isOpen,
  (isOpen) => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeydown)
      return
    }

    window.removeEventListener('keydown', handleKeydown)
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>
