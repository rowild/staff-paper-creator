<template>
  <div
    class="grid gap-2"
    :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }"
  >
    <label
      v-for="option in options"
      :key="option.value"
      class="flex h-12 items-center justify-center rounded-lg border cursor-pointer transition-colors text-text-body"
      :class="[
        modelValue === option.value
          ? 'bg-surface-muted ring-2 ring-accent border-accent'
          : 'hover:border-accent border-border-hairline'
      ]"
      v-tooltip="option.tooltip || option.label"
    >
      <input
        type="radio"
        :value="option.value"
        :checked="modelValue === option.value"
        class="sr-only"
        @change="$emit('update:modelValue', option.value)"
      />
      <!-- Icon markup comes from local compile-time constants, never user input. -->
      <span v-if="option.icon" v-html="option.icon"></span>
      <span v-else class="text-3xl">{{ option.text }}</span>
      <span class="sr-only">{{ option.label }}</span>
    </label>
  </div>
</template>

<script setup>
defineProps({
  modelValue: {
    type: [String, Number, null],
    default: null,
  },
  options: {
    type: Array,
    required: true,
  },
  columns: {
    type: Number,
    default: 4,
  },
})

defineEmits(['update:modelValue'])
</script>
