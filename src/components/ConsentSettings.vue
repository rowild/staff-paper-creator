<template>
  <fieldset class="space-y-2">
    <legend class="sr-only">Privacy settings</legend>

    <label class="flex items-start gap-3 rounded-lg border border-border-hairline bg-surface-muted p-3">
      <input
        type="checkbox"
        checked
        disabled
        class="mt-0.5 h-4 w-4 shrink-0 accent-text-muted opacity-60"
      />
      <span class="min-w-0 flex-1">
        <span class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span class="font-semibold text-text-strong">Essential settings</span>
          <span class="text-[0.68rem] font-semibold uppercase tracking-wider text-text-muted">Always active</span>
        </span>
        <span class="mt-0.5 block text-xs leading-relaxed text-text-muted">
          Required to remember your privacy choice and provide the app's requested functions. No analytics data is collected.
        </span>
      </span>
    </label>

    <label
      :class="[
        'flex items-start gap-3 rounded-lg border p-3 transition-colors',
        disabled ? 'border-border-hairline bg-surface-muted opacity-70' : 'cursor-pointer border-border-control bg-surface hover:border-accent',
      ]"
    >
      <input
        type="checkbox"
        :checked="modelValue"
        :disabled="disabled"
        class="mt-0.5 h-4 w-4 shrink-0 accent-accent"
        @change="$emit('update:modelValue', $event.target.checked)"
      />
      <span class="min-w-0 flex-1">
        <span class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span class="font-semibold text-text-strong">Matomo analytics</span>
          <span class="text-[0.68rem] font-semibold uppercase tracking-wider text-accent">Optional</span>
        </span>
        <span class="mt-0.5 block text-xs leading-relaxed text-text-muted">
          Measures page views and link interactions to help improve the app. Off until you actively select it.
        </span>
      </span>
    </label>
  </fieldset>
</template>

<script setup>
defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['update:modelValue'])
</script>
