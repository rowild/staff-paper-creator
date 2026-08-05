<template>
  <fieldset class="space-y-2">
    <legend class="sr-only">Privacy settings</legend>

    <label class="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <input
        type="checkbox"
        checked
        disabled
        class="mt-0.5 h-4 w-4 shrink-0 accent-slate-400 opacity-60"
      />
      <span class="min-w-0 flex-1">
        <span class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span class="font-semibold text-slate-800">Essential settings</span>
          <span class="text-[0.68rem] font-semibold uppercase tracking-wider text-slate-400">Always active</span>
        </span>
        <span class="mt-0.5 block text-xs leading-relaxed text-slate-500">
          Required to remember your privacy choice and provide the app's requested functions. No analytics data is collected.
        </span>
      </span>
    </label>

    <label
      :class="[
        'flex items-start gap-3 rounded-lg border p-3 transition-colors',
        disabled ? 'border-slate-200 bg-slate-50 opacity-70' : 'cursor-pointer border-slate-300 bg-white hover:border-blue-400',
      ]"
    >
      <input
        type="checkbox"
        :checked="modelValue"
        :disabled="disabled"
        class="mt-0.5 h-4 w-4 shrink-0 accent-blue-700"
        @change="$emit('update:modelValue', $event.target.checked)"
      />
      <span class="min-w-0 flex-1">
        <span class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span class="font-semibold text-slate-800">Matomo analytics</span>
          <span class="text-[0.68rem] font-semibold uppercase tracking-wider text-blue-700">Optional</span>
        </span>
        <span class="mt-0.5 block text-xs leading-relaxed text-slate-500">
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
