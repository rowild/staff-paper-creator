<template>
  <BaseModal
    :is-open="isOpen"
    :title="title"
    @close="$emit('close')"
  >
    <template #main>
      <div class="space-y-4 text-sm text-text-body">
        <slot />
      </div>
    </template>

    <template #footer>
      <button
        type="button"
        class="rounded-md bg-accent-fill px-4 py-2 text-sm font-medium text-on-accent transition-colors hover:opacity-90"
        @click="$emit('close')"
      >
        {{ closeLabel }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup>
import BaseModal from './BaseModal.vue'

defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  closeLabel: {
    type: String,
    default: 'Close',
  },
})

defineEmits(['close'])
</script>
