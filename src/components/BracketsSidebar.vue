<template>
  <div class="p-6">
    <!-- Header -->
    <div class="flex items-center justify-between gap-2 mb-6">
      <h2 class="text-xl font-bold text-gray-800">Add Brackets | Braces</h2>
    </div>

    <!-- Bracket Type Selection -->
    <div class="border-b border-gray-200 pb-4 mb-4">
      <p class="text-sm text-gray-600 mb-3">Select bracket type:</p>
      <div class="space-y-2">
        <label
          v-for="type in bracketTypes"
          :key="type.value"
          class="flex items-center p-3 rounded-lg cursor-pointer transition-colors"
          :class="[
            selectedType === type.value
              ? 'bg-blue-50 ring-2 ring-blue-500'
              : 'hover:bg-gray-50 border border-gray-200'
          ]"
        >
          <input
            type="radio"
            :value="type.value"
            v-model="selectedType"
            class="sr-only"
          />
          <span class="text-2xl mr-3 w-8 text-center">{{ type.icon }}</span>
          <div>
            <span class="text-sm font-medium text-gray-700">{{ type.label }}</span>
            <p class="text-xs text-gray-500">{{ type.description }}</p>
          </div>
        </label>
      </div>
    </div>

    <!-- Instructions -->
    <div class="bg-blue-50 rounded-lg p-4 mb-4">
      <p class="text-sm font-medium text-blue-800 mb-2">How to add a bracket:</p>
      <ol class="list-decimal list-inside space-y-1 text-sm text-blue-700">
        <li>Select a bracket type above</li>
        <li>Click on the first staff</li>
        <li>Click on the last staff</li>
        <li>Drag handles to adjust</li>
      </ol>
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
      <div class="space-y-2">
        <div
          v-for="group in groups"
          :key="group.id"
          class="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
        >
          <div class="flex items-center gap-2">
            <span class="text-lg">{{ getIconForType(group.connectorType) }}</span>
            <div>
              <p class="text-sm font-medium text-gray-700">
                {{ group.name || 'Unnamed group' }}
              </p>
              <p class="text-xs text-gray-500">
                Staves {{ group.startStaffIndex + 1 }} – {{ group.endStaffIndex + 1 }}
              </p>
            </div>
          </div>
          <button
            @click="$emit('delete-group', group.id)"
            class="text-red-500 hover:text-red-700 p-1"
            aria-label="Delete group"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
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
import { ref, computed, watch } from 'vue'

const props = defineProps({
  groups: {
    type: Array,
    default: () => []
  },
  isSelectingEnd: {
    type: Boolean,
    default: false
  },
  currentBracketType: {
    type: String,
    default: 'BRACKET'
  }
})

const emit = defineEmits(['delete-group', 'update:currentBracketType'])

// Bracket type options
const bracketTypes = [
  {
    value: 'BRACKET',
    label: 'Bracket',
    icon: '[',
    description: 'For orchestral sections'
  },
  {
    value: 'BRACE',
    label: 'Brace',
    icon: '{',
    description: 'For piano/keyboard'
  },
  {
    value: 'SINGLE',
    label: 'Single Line',
    icon: '│',
    description: 'Simple vertical line'
  },
  {
    value: 'DOUBLE',
    label: 'Double Line',
    icon: '‖',
    description: 'Double vertical line'
  }
]

// Selected type (two-way binding with parent)
const selectedType = ref(props.currentBracketType)

watch(selectedType, (newType) => {
  emit('update:currentBracketType', newType)
})

watch(() => props.currentBracketType, (newType) => {
  selectedType.value = newType
})

// Helper to get icon for a connector type
const getIconForType = (type) => {
  const found = bracketTypes.find(t => t.value === type)
  return found ? found.icon : '['
}
</script>
