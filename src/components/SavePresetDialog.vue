<template>
  <BaseModal
    :is-open="isOpen"
    title="Save preset"
    @close="$emit('close')"
  >
    <template #main>
      <div class="mb-4">
        <p class="text-sm text-text-subtle">
          Store the current staff-paper configuration in this browser.
        </p>
      </div>

      <form @submit.prevent="submit">
        <label class="block text-sm font-medium text-text-body" for="preset-name">
          Preset name
        </label>
        <input
          id="preset-name"
          ref="nameInputRef"
          v-model.trim="presetName"
          type="text"
          maxlength="100"
          placeholder="String orchestra paper"
          class="mt-2 w-full rounded-md border border-border-control px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        />

        <p v-if="errorMessage" class="mt-3 text-sm text-danger">{{ errorMessage }}</p>
      </form>
    </template>

    <template #footer>
      <button
        type="button"
        class="rounded-md border border-border-control px-4 py-2 text-sm text-text-body transition-colors hover:bg-surface-muted"
        @click="$emit('close')"
        :disabled="isSaving"
      >
        Cancel
      </button>
      <button
        type="button"
        class="rounded-md bg-accent-fill px-4 py-2 text-sm font-medium text-on-accent transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="isSaving || !presetName.trim()"
        @click="submit"
      >
        {{ isSaving ? 'Saving…' : 'Save preset' }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue'
import BaseModal from './BaseModal.vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  isSaving: {
    type: Boolean,
    default: false,
  },
  defaultName: {
    type: String,
    default: '',
  },
  errorMessage: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['close', 'save'])

const presetName = ref('')
const nameInputRef = ref(null)

watch(
  () => props.isOpen,
  async (isOpen) => {
    if (!isOpen) return

    presetName.value = props.defaultName
    await nextTick()
    nameInputRef.value?.focus()
    nameInputRef.value?.select()
  }
)

const submit = () => {
  emit('save', presetName.value)
}
</script>
