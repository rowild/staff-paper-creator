<template>
  <div class="relative mb-1">
    <div class="flex items-center justify-between gap-3">
      <label :for="inputId" class="text-[11px] font-medium text-text-muted">
        Preset
      </label>
      <span v-if="isActive" class="text-[11px] text-text-muted">
        {{ presets.length }} match{{ presets.length === 1 ? '' : 'es' }}
      </span>
    </div>

    <input
      :id="inputId"
      :value="query"
      type="text"
      placeholder="Choose preset..."
      class="sidebar-input mt-1 w-full text-text-body"
      @focus="onOpen(staffId)"
      @input="handleInput"
      @blur="onCloseSoon(staffId)"
    />

    <div
      v-if="isActive"
      class="absolute left-0 right-0 top-full z-20 mt-1 max-h-40 overflow-y-auto rounded border border-border-hairline bg-surface shadow-lg"
    >
      <button
        v-for="preset in presets"
        :key="preset.fullName"
        type="button"
        class="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs text-text-body hover:bg-surface-muted"
        @mousedown.prevent="onSelect(index, staffId, preset)"
      >
        <span>{{ preset.fullName }}</span>
        <span class="text-text-muted">{{ preset.abbreviation }}</span>
      </button>
      <p v-if="presets.length === 0" class="px-3 py-2 text-[11px] text-text-muted">
        No preset matches. Use the Full name field below for a custom instrument.
      </p>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  index: {
    type: Number,
    required: true,
  },
  inputId: {
    type: String,
    required: true,
  },
  isActive: {
    type: Boolean,
    required: true,
  },
  onCloseSoon: {
    type: Function,
    required: true,
  },
  onOpen: {
    type: Function,
    required: true,
  },
  onSelect: {
    type: Function,
    required: true,
  },
  presets: {
    type: Array,
    required: true,
  },
  query: {
    type: String,
    default: '',
  },
  setQuery: {
    type: Function,
    required: true,
  },
  staffId: {
    type: [String, Number],
    required: true,
  },
})

function handleInput(event) {
  props.setQuery(props.staffId, event.target.value)
  props.onOpen(props.staffId)
}
</script>
