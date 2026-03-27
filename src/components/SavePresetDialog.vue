<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 print-hidden"
  >
    <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
      <div class="mb-4">
        <h2 class="text-lg font-semibold text-gray-900">Save preset</h2>
        <p class="mt-1 text-sm text-gray-600">
          Store the current staff-paper configuration in this browser.
        </p>
      </div>

      <form @submit.prevent="submit">
        <label class="block text-sm font-medium text-gray-700" for="preset-name">
          Preset name
        </label>
        <input
          id="preset-name"
          ref="nameInputRef"
          v-model.trim="presetName"
          type="text"
          maxlength="100"
          placeholder="String orchestra paper"
          class="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />

        <p v-if="errorMessage" class="mt-3 text-sm text-red-600">{{ errorMessage }}</p>

        <div class="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            class="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50"
            @click="$emit('close')"
            :disabled="isSaving"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            :disabled="isSaving || !presetName.trim()"
          >
            {{ isSaving ? 'Saving…' : 'Save preset' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue'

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
