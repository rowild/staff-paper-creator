<template>
  <div class="flex flex-col gap-6 px-4 py-4">
    <header>
      <h2 class="text-xl font-bold text-text-strong">Presets</h2>
      <p class="mt-1 text-xs text-text-muted">Built-in templates and your saved presets.</p>
    </header>

    <div v-if="uninstalledCount > 0" class="flex items-center gap-2">
      <button
        type="button"
        @click="openInstallModal"
        v-tooltip="'Install presets that are not currently shown'"
        class="inline-flex items-center gap-1.5 rounded-md border border-border-control px-2.5 py-1.5 text-xs font-medium text-text-body transition-colors hover:bg-surface-muted"
      >
        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m0-16l-6 6m6-6l6 6M4 17h16" />
        </svg>
        Install presets
      </button>
      <span class="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-accent">
        {{ uninstalledCount }} hidden
      </span>
    </div>

    <p v-if="presetsError" class="text-xs text-danger">{{ presetsError }}</p>
    <div class="flex flex-col gap-2">
      <div v-for="folder in presetFolders" :key="folder.id" class="rounded-lg border border-border-hairline bg-surface-muted">
        <button
          type="button"
          class="flex w-full items-center justify-between gap-3 px-3 py-2 text-left"
          @click="togglePresetFolder(folder.id)"
        >
          <span class="flex min-w-0 items-center gap-2">
            <svg class="h-4 w-4 shrink-0 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.8"
                d="M3 7.5A2.5 2.5 0 015.5 5H10l2 2h6.5A2.5 2.5 0 0121 9.5v7A2.5 2.5 0 0118.5 19h-13A2.5 2.5 0 013 16.5v-9z"
              />
            </svg>
            <span class="truncate text-xs font-medium text-text-body">{{ folder.label }}</span>
          </span>
          <span class="flex shrink-0 items-center gap-2">
            <span class="rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-text-muted">
              {{ folder.items.length }}
            </span>
            <svg
              :class="['h-3.5 w-3.5 text-text-muted transition-transform', openPresetFolderId === folder.id ? 'rotate-180' : '']"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </span>
        </button>

        <div v-show="openPresetFolderId === folder.id" class="border-t border-border-hairline px-3 pb-3 pt-2">
          <p v-if="folder.isLoading" class="text-xs text-text-muted">Loading presets…</p>
          <p v-else-if="folder.items.length === 0" class="text-xs text-text-muted">
            {{ folder.emptyMessage }}
          </p>
          <div v-else class="flex flex-col gap-2">
            <button
              v-for="preset in folder.items"
              :key="preset.id"
              type="button"
              @click="activatePreset(preset)"
              :class="[
                'flex w-full items-center justify-between gap-2 rounded border px-3 py-2 text-left transition-colors',
                activePresetId === preset.id
                  ? 'border-accent bg-surface-muted'
                  : 'border-border-hairline bg-surface hover:border-accent hover:bg-surface-muted',
              ]"
            >
              <div class="min-w-0 flex-1">
                <div class="text-sm font-medium text-text-strong">{{ preset.name }}</div>
                <div class="mt-1 text-xs text-text-muted">
                  {{ folder.metaLabel(preset) }}
                </div>
              </div>
              <button
                v-if="!folder.isSaved"
                type="button"
                @click.stop="requestUninstall(preset.id, preset.name)"
                v-tooltip="'Remove from sidebar (can reinstall anytime)'"
                class="shrink-0 rounded p-1 text-text-muted transition-colors hover:bg-surface-muted hover:text-danger"
                aria-label="Remove preset"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <ConfirmModal
    :is-open="confirmModalOpen"
    title="Remove preset"
    :message="'Remove ' + (pendingUninstallName ? ('\'' + pendingUninstallName + '\'') : '') + ' from the sidebar? You can reinstall it anytime.'"
    confirm-label="Remove"
    @close="cancelUninstall"
    @confirm="confirmUninstall"
  />
</template>

<script>
import { defineComponent, computed, ref } from 'vue'
import ConfirmModal from './ConfirmModal.vue'
import { useSidebarPanelContext } from '../composables/sidebarPanelContext.js'

export default defineComponent({
  name: 'SidebarPresetsPanel',
  components: { ConfirmModal },
  setup() {
    const context = useSidebarPanelContext()

    const confirmModalOpen = ref(false)
    const pendingUninstallId = ref(null)
    const pendingUninstallName = ref('')

    const uninstalledCount = computed(() => {
      const allBuiltInIds = new Set(context.builtInPresets.map((p) => p.id))
      const installed = context.installedPresetIds.value
      return [...allBuiltInIds].filter((id) => !installed.has(id)).length
    })

    const openInstallModal = () => {
      context.showInstallPresetModal.value = true
    }

    const requestUninstall = (presetId, presetName) => {
      pendingUninstallId.value = presetId
      pendingUninstallName.value = presetName
      confirmModalOpen.value = true
    }

    const confirmUninstall = () => {
      if (pendingUninstallId.value) {
        context.handleUninstallPreset(pendingUninstallId.value)
      }
      confirmModalOpen.value = false
      pendingUninstallId.value = null
      pendingUninstallName.value = ''
    }

    const cancelUninstall = () => {
      confirmModalOpen.value = false
      pendingUninstallId.value = null
      pendingUninstallName.value = ''
    }

    return {
      ...context,
      uninstalledCount,
      openInstallModal,
      requestUninstall,
      confirmModalOpen,
      pendingUninstallName,
      confirmUninstall,
      cancelUninstall,
    }
  },
})
</script>
