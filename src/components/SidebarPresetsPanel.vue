<template>
  <div class="flex flex-col gap-4 px-3 py-2">
    <header>
      <h2 class="text-xl font-bold text-gray-800">Presets</h2>
      <p class="mt-1 text-xs text-gray-500">Built-in templates and your saved presets.</p>
    </header>

    <p v-if="presetsError" class="text-xs text-red-600">{{ presetsError }}</p>
    <div class="flex flex-col gap-2">
      <div v-for="folder in presetFolders" :key="folder.id" class="rounded-lg border border-gray-200 bg-gray-50">
        <button
          type="button"
          class="flex w-full items-center justify-between gap-3 px-3 py-2 text-left"
          @click="togglePresetFolder(folder.id)"
        >
          <span class="flex min-w-0 items-center gap-2">
            <svg class="h-4 w-4 shrink-0 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.8"
                d="M3 7.5A2.5 2.5 0 015.5 5H10l2 2h6.5A2.5 2.5 0 0121 9.5v7A2.5 2.5 0 0118.5 19h-13A2.5 2.5 0 013 16.5v-9z"
              />
            </svg>
            <span class="truncate text-sm font-medium text-gray-700">{{ folder.label }}</span>
          </span>
          <span class="flex shrink-0 items-center gap-2">
            <span class="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-gray-500">
              {{ folder.items.length }}
            </span>
            <svg
              :class="['h-3.5 w-3.5 text-gray-400 transition-transform', openPresetFolderId === folder.id ? 'rotate-180' : '']"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </span>
        </button>

        <div v-show="openPresetFolderId === folder.id" class="border-t border-gray-200 px-3 pb-3 pt-2">
          <p v-if="folder.isLoading" class="text-xs text-gray-500">Loading presets…</p>
          <p v-else-if="folder.items.length === 0" class="text-xs text-gray-500">
            {{ folder.emptyMessage }}
          </p>
          <div v-else class="flex flex-col gap-2">
            <button
              v-for="preset in folder.items"
              :key="preset.id"
              type="button"
              @click="activatePreset(preset)"
              :class="[
                'rounded border px-3 py-2 text-left transition-colors',
                activePresetId === preset.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/40',
              ]"
            >
              <div class="text-sm font-medium text-gray-800">{{ preset.name }}</div>
              <div class="mt-1 text-xs text-gray-500">
                {{ folder.metaLabel(preset) }}
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { useSidebarPanelContext } from '../composables/sidebarPanelContext.js'

export default defineComponent({
  name: 'SidebarPresetsPanel',
  setup() {
    return useSidebarPanelContext()
  },
})
</script>
