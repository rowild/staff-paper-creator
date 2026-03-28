<template>
  <BaseModal
    :is-open="isOpen"
    :title="title"
    @close="$emit('close')"
  >
    <template #main>
      <div class="space-y-4 text-sm text-gray-700">
        <slot />
      </div>
    </template>

    <template #footer>
      <button
        type="button"
        class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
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
