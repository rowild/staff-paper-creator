<template>
  <BaseModal
    :is-open="isOpen"
    title="Install presets"
    @close="$emit('close')"
  >
    <template #main>
      <div class="mb-4">
        <p class="text-sm text-text-subtle">
          Add templates back to the sidebar. Already installed presets are hidden here.
        </p>
      </div>

      <div v-if="uninstalledPresets.length === 0" class="flex items-center gap-2 rounded-lg border border-success bg-surface-muted px-4 py-3">
        <svg class="h-5 w-5 shrink-0 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        <span class="text-sm font-medium text-success">All presets installed</span>
      </div>

      <div v-else class="flex flex-col gap-3">
        <div v-for="folder in uninstalledByFolder" :key="folder.label" class="flex flex-col gap-2">
          <span class="text-xs font-medium text-text-muted">{{ folder.label }}</span>
          <div
            v-for="preset in folder.presets"
            :key="preset.id"
            class="flex items-center justify-between gap-3 rounded border border-border-hairline bg-surface px-3 py-2"
          >
            <div class="min-w-0 flex-1">
              <div class="text-sm font-medium text-text-strong">{{ preset.name }}</div>
            </div>
            <button
              type="button"
              @click="$emit('install', preset.id)"
              class="shrink-0 rounded-md bg-accent-fill px-3 py-1.5 text-xs font-medium text-on-accent transition-colors hover:opacity-90"
            >
              Install
            </button>
          </div>
        </div>
      </div>
    </template>

    <template #footer>
      <button
        type="button"
        class="rounded-md border border-border-control px-4 py-2 text-sm text-text-body transition-colors hover:bg-surface-muted"
        @click="$emit('close')"
      >
        Close
      </button>
      <button
        type="button"
        class="rounded-md bg-accent-fill px-4 py-2 text-sm font-medium text-on-accent transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="uninstalledPresets.length === 0"
        @click="$emit('install-all', uninstalledPresets.map(p => p.id))"
      >
        Install all ({{ uninstalledPresets.length }})
      </button>
    </template>
  </BaseModal>
</template>

<script setup>
import { computed } from 'vue'
import BaseModal from './BaseModal.vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  installedIds: {
    type: Set,
    default: () => new Set(),
  },
  builtInPresets: {
    type: Array,
    default: () => [],
  },
  folderDefinitions: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['close', 'install', 'install-all'])

const uninstalledPresets = computed(() =>
  props.builtInPresets.filter((p) => !props.installedIds.has(p.id))
)

const presetMap = new Map(props.builtInPresets.map((p) => [p.id, p]))

const uninstalledByFolder = computed(() =>
  props.folderDefinitions
    .filter((f) => !f.isSaved)
    .map((folder) => ({
      label: folder.label,
      presets: (folder.presetIds || [])
        .map((id) => presetMap.get(id))
        .filter(Boolean)
        .filter((p) => !props.installedIds.has(p.id)),
    }))
    .filter((f) => f.presets.length > 0)
)
</script>
