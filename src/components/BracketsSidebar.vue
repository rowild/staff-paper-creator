<template>
  <div :class="embedded ? 'p-0' : 'p-6'">
    <!-- Header -->
    <div v-if="!embedded" class="flex items-center justify-between gap-2 mb-6">
      <h2 class="text-xl font-bold text-gray-800">Add Brackets | Braces</h2>
    </div>

    <!-- Bracket Type Selection -->
    <div class="border-b border-gray-200 pb-4 mb-4">
      <div class="flex items-center justify-between mb-3">
        <p class="text-sm text-gray-600">Select bracket type:</p>
        <button
          @click="clearSelection"
          class="text-lg font-bold px-2 py-0.5 rounded transition-colors"
          :class="selectedType ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer' : 'invisible'"
          title="Clear selection"
        >
          ×
        </button>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <label
          v-for="type in bracketTypes"
          :key="type.value"
          class="flex flex-col items-center justify-center p-3 rounded-lg cursor-pointer transition-colors border"
          :class="[
            selectedType === type.value
              ? 'bg-blue-50 ring-2 ring-blue-500 border-blue-500'
              : 'hover:bg-gray-50 border-gray-200'
          ]"
        >
          <input
            type="radio"
            :value="type.value"
            v-model="selectedType"
            class="sr-only"
          />
          <span class="text-3xl mb-2">{{ type.icon }}</span>
          <span class="text-sm font-medium text-gray-700 text-center">{{ type.label }}</span>
          <p v-if="type.hasXOffset" class="text-xs text-blue-600 mt-1">Supports X-offset</p>
        </label>
      </div>
    </div>

    <!-- Instructions -->
    <div class="bg-blue-50 rounded-lg p-4 mb-4">
      <p class="text-sm font-medium text-blue-800 mb-2">How to add a bracket:</p>
      <ol v-if="selectedType" class="list-decimal list-inside space-y-1 text-sm text-blue-700">
        <li>Click on the first staff</li>
        <li>Click on the last staff</li>
        <li>Drag handles to adjust</li>
      </ol>
      <p v-else class="text-sm text-blue-700">
        Select a bracket type above to start adding brackets.
      </p>
    </div>

    <!-- Status -->
    <div v-if="isSelectingEnd" class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
      <p class="text-sm text-yellow-800">
        <strong>Click the ending staff</strong> to complete the bracket, or press <kbd class="px-1 py-0.5 bg-yellow-100 rounded text-xs">Esc</kbd> to cancel.
      </p>
    </div>

    <!-- Existing Groups List -->
    <div v-if="groups.length > 0" class="border-t border-gray-200 pt-4">
      <h3 class="text-sm font-medium text-gray-700 mb-3">Existing Groups ({{ groups.length }})</h3>
      <div class="space-y-3">
        <div
          v-for="group in groups"
          :key="group.id"
          class="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 transition-colors cursor-pointer"
          @mouseenter="$emit('hover-group', group.id)"
          @mouseleave="$emit('hover-group', null)"
        >
          <!-- Top row: Icon, Name input, Delete button -->
          <div class="flex items-center gap-2 mb-2">
            <span class="text-xl flex-shrink-0">{{ getIconForType(group.connectorType) }}</span>
            <input
              type="text"
              :value="group.name"
              @input="updateGroupName(group, $event.target.value)"
              placeholder="Group name..."
              class="flex-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              @click.stop="$emit('delete-group', group.id)"
              class="text-red-500 hover:text-red-700 p-1 flex-shrink-0"
              aria-label="Delete group"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
          <!-- Bottom row: Stave info and Display checkbox -->
          <div class="flex items-center justify-between">
            <p class="text-xs text-gray-500">
              Staves {{ group.startStaffIndex + 1 }} – {{ group.endStaffIndex + 1 }}
            </p>
            <label class="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                :checked="group.showGroupName"
                @change="updateGroupShowName(group, $event.target.checked)"
                class="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              Display name
            </label>
          </div>
          <div class="mt-2 flex items-center gap-2">
            <span class="text-xs text-gray-600 w-20">Text style</span>
            <TextStyleToggleGroup
              :model-value="group.textStyles || []"
              @update:model-value="updateGroupTextStyles(group, $event)"
            />
          </div>
          <div class="mt-3 flex items-center justify-between gap-3">
            <div>
              <p class="text-xs text-gray-600">Space after group</p>
              <p class="text-xs text-gray-400">
                {{ hasFollowingStaff(group) ? `After staff ${group.endStaffIndex + 1}` : 'No following staff in this system' }}
              </p>
              <p v-if="spacingLocked" class="text-xs text-amber-600">
                Disabled while staves are spread evenly
              </p>
            </div>
            <div class="flex items-center gap-1">
              <button
                type="button"
                @mousedown="startHoldAdjust(() => adjustGroupSpaceAfter(group, -5))"
                @mouseup="stopHoldAdjust"
                @mouseleave="stopHoldAdjust"
                class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                :disabled="spacingLocked || !hasFollowingStaff(group) || getGroupSpaceAfter(group) <= 0"
                :class="{ 'opacity-50 cursor-not-allowed': spacingLocked || !hasFollowingStaff(group) || getGroupSpaceAfter(group) <= 0 }"
              >
                −
              </button>
              <div class="w-14 rounded border border-gray-300 px-1 py-0.5 text-center text-xs font-medium text-gray-700 bg-white">
                {{ hasFollowingStaff(group) ? `${getGroupSpaceAfter(group)}px` : 'n/a' }}
              </div>
              <button
                type="button"
                @mousedown="startHoldAdjust(() => adjustGroupSpaceAfter(group, 5))"
                @mouseup="stopHoldAdjust"
                @mouseleave="stopHoldAdjust"
                class="flex h-6 w-6 items-center justify-center rounded bg-gray-200 text-xs text-gray-700 transition-colors hover:bg-gray-300"
                :disabled="spacingLocked || !hasFollowingStaff(group) || getGroupSpaceAfter(group) >= 200"
                :class="{ 'opacity-50 cursor-not-allowed': spacingLocked || !hasFollowingStaff(group) || getGroupSpaceAfter(group) >= 200 }"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-8 text-gray-500">
      <p class="text-sm">No groups defined yet.</p>
      <p class="text-xs mt-1">Click on staves to create your first bracket.</p>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import TextStyleToggleGroup from './TextStyleToggleGroup.vue'

const props = defineProps({
  groups: {
    type: Array,
    default: () => []
  },
  staffCount: {
    type: Number,
    default: 0
  },
  staffGapOverrides: {
    type: Array,
    default: () => []
  },
  spacingLocked: {
    type: Boolean,
    default: false
  },
  isSelectingEnd: {
    type: Boolean,
    default: false
  },
  currentBracketType: {
    type: [String, null],
    default: null
  },
  embedded: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['delete-group', 'update:currentBracketType', 'hover-group', 'update-group', 'update-group-space-after'])

// Helper functions for group updates
const updateGroupName = (group, newName) => {
  group.name = newName
  emit('update-group', group)
}

const updateGroupShowName = (group, showName) => {
  group.showGroupName = showName
  emit('update-group', group)
}

const updateGroupTextStyles = (group, textStyles) => {
  group.textStyles = textStyles
  emit('update-group', group)
}

const hasFollowingStaff = (group) => group.endStaffIndex < props.staffCount - 1

const getGroupSpaceAfter = (group) => {
  if (!hasFollowingStaff(group)) return 0

  const value = Number(props.staffGapOverrides[group.endStaffIndex] ?? 0)
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

const updateGroupSpaceAfter = (group, nextValue) => {
  if (props.spacingLocked || !hasFollowingStaff(group)) return

  emit('update-group-space-after', {
    staffIndex: group.endStaffIndex,
    value: Math.max(0, Math.min(200, nextValue))
  })
}

const adjustGroupSpaceAfter = (group, delta) => {
  updateGroupSpaceAfter(group, getGroupSpaceAfter(group) + delta)
}

// Bracket type options (4 essential bracket/connector types)
const bracketTypes = [
  {
    value: 'BRACKET',
    label: 'Bracket',
    icon: '[',
    hasXOffset: false
  },
  {
    value: 'BRACE',
    label: 'Brace',
    icon: '{',
    hasXOffset: true
  },
  {
    value: 'SINGLE',
    label: 'Single line (left)',
    icon: '│',
    hasXOffset: false
  },
  {
    value: 'DOUBLE',
    label: 'Double vertical line',
    icon: '‖',
    hasXOffset: false
  }
]

// Selected type (two-way binding with parent)
const selectedType = ref(props.currentBracketType)

watch(selectedType, (newType) => {
  emit('update:currentBracketType', newType)
})

watch(() => props.currentBracketType, (newType) => {
  selectedType.value = newType
}, { immediate: true })

// Clear the bracket type selection
const clearSelection = () => {
  selectedType.value = null
}

// Helper to get icon for a connector type
const getIconForType = (type) => {
  const found = bracketTypes.find(t => t.value === type)
  return found ? found.icon : '['
}

let holdIntervalId = null
let holdTimeoutId = null

const stopHoldAdjust = () => {
  if (holdTimeoutId) {
    clearTimeout(holdTimeoutId)
    holdTimeoutId = null
  }

  if (holdIntervalId) {
    clearInterval(holdIntervalId)
    holdIntervalId = null
  }
}

const startHoldAdjust = (callback, initialDelay = 500, repeatInterval = 100) => {
  callback()

  holdTimeoutId = setTimeout(() => {
    holdIntervalId = setInterval(callback, repeatInterval)
  }, initialDelay)
}

onBeforeUnmount(() => {
  stopHoldAdjust()
})
</script>
