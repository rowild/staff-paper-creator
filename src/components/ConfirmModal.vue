<template>
  <BaseModal
    :is-open="isOpen"
    :title="title"
    @close="$emit('close')"
  >
    <template #main>
      <p class="text-sm text-text-body">{{ message }}</p>
    </template>

    <template #footer>
      <button
        type="button"
        class="rounded-md border border-border-control px-4 py-2 text-sm text-text-body transition-colors hover:bg-surface-muted"
        @click="$emit('close')"
      >
        Cancel
      </button>
      <button
        v-if="secondaryLabel"
        type="button"
        class="rounded-md border border-border-control px-4 py-2 text-sm text-text-body transition-colors hover:bg-surface-muted"
        @click="$emit('secondary')"
      >
        {{ secondaryLabel }}
      </button>
      <button
        type="button"
        class="rounded-md bg-danger-fill px-4 py-2 text-sm font-medium text-on-danger transition-colors hover:opacity-90"
        @click="$emit('confirm')"
      >
        {{ confirmLabel }}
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
    default: 'Confirm',
  },
  message: {
    type: String,
    default: '',
  },
  confirmLabel: {
    type: String,
    default: 'Confirm',
  },
  // Optional middle action. Omit it and the dialog stays Cancel + Confirm,
  // so existing callers are untouched.
  secondaryLabel: {
    type: String,
    default: '',
  },
})

defineEmits(['close', 'confirm', 'secondary'])
</script>
