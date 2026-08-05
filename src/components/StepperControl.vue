<template>
  <div class="inline-flex h-7 items-stretch gap-1">
    <button
      type="button"
      :disabled="decrementDisabled"
      :class="buttonClasses(decrementDisabled)"
      aria-label="Decrease value"
      @mousedown="startRepeat(stepDown)"
      @mouseup="stopRepeat"
      @mouseleave="stopRepeat"
    >
      <svg class="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
        <path d="M2 6h8" />
      </svg>
    </button>

    <input
      v-if="editable"
      :value="modelValue"
      :min="min"
      :max="max"
      :step="step"
      type="number"
      :class="inputClasses"
      @input="handleInput"
    />

    <div v-else :class="displayClasses">
      {{ formattedDisplayValue }}
    </div>

    <button
      type="button"
      :disabled="incrementDisabled"
      :class="buttonClasses(incrementDisabled)"
      aria-label="Increase value"
      @mousedown="startRepeat(stepUp)"
      @mouseup="stopRepeat"
      @mouseleave="stopRepeat"
    >
      <svg class="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
        <path d="M2 6h8M6 2v8" />
      </svg>
    </button>

    <span v-if="unit" class="text-2xs text-text-muted">{{ unit }}</span>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'

const props = defineProps({
  buttonClass: {
    type: String,
    default: 'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border-control bg-control p-0 leading-none text-text-body transition-colors hover:bg-surface-muted',
  },
  decrement: {
    type: Function,
    default: null,
  },
  decrementDisabled: {
    type: Boolean,
    default: false,
  },
  displayClass: {
    type: String,
    default: 'tabular inline-flex h-7 w-14 items-center justify-center rounded border border-border-control bg-surface px-1 py-0 text-center text-xs font-medium leading-none text-text-body',
  },
  editable: {
    type: Boolean,
    default: true,
  },
  increment: {
    type: Function,
    default: null,
  },
  incrementDisabled: {
    type: Boolean,
    default: false,
  },
  inputClass: {
    type: String,
    default: 'tabular h-7 w-12 rounded-md border border-border-control bg-surface px-1 py-0 text-center text-xs leading-none text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
  },
  max: {
    type: Number,
    default: undefined,
  },
  min: {
    type: Number,
    default: undefined,
  },
  modelValue: {
    type: Number,
    required: true,
  },
  repeatDelay: {
    type: Number,
    default: 500,
  },
  repeatInterval: {
    type: Number,
    default: 100,
  },
  step: {
    type: Number,
    default: 1,
  },
  unit: {
    type: String,
    default: '',
  },
  valueFormatter: {
    type: Function,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue'])

const timeoutId = ref(null)
const intervalId = ref(null)

const inputClasses = computed(() => ['stepper-input', props.inputClass])
const displayClasses = computed(() => props.displayClass)
const formattedDisplayValue = computed(() => (
  props.valueFormatter ? props.valueFormatter(props.modelValue) : props.modelValue
))

function clampValue(nextValue) {
  let clamped = nextValue

  if (typeof props.min === 'number') {
    clamped = Math.max(props.min, clamped)
  }

  if (typeof props.max === 'number') {
    clamped = Math.min(props.max, clamped)
  }

  return clamped
}

function emitValue(nextValue) {
  emit('update:modelValue', clampValue(nextValue))
}

function stepDown() {
  if (props.decrementDisabled) {
    return
  }

  if (props.decrement) {
    emitValue(props.decrement(props.modelValue))
    return
  }

  emitValue(props.modelValue - props.step)
}

function stepUp() {
  if (props.incrementDisabled) {
    return
  }

  if (props.increment) {
    emitValue(props.increment(props.modelValue))
    return
  }

  emitValue(props.modelValue + props.step)
}

function startRepeat(callback) {
  callback()
  stopRepeat()

  timeoutId.value = window.setTimeout(() => {
    intervalId.value = window.setInterval(callback, props.repeatInterval)
  }, props.repeatDelay)
}

function stopRepeat() {
  if (timeoutId.value !== null) {
    window.clearTimeout(timeoutId.value)
    timeoutId.value = null
  }

  if (intervalId.value !== null) {
    window.clearInterval(intervalId.value)
    intervalId.value = null
  }
}

function handleInput(event) {
  const nextValue = Number(event.target.value)
  if (Number.isNaN(nextValue)) {
    return
  }
  emitValue(nextValue)
}

function buttonClasses(disabled) {
  return [
    props.buttonClass,
    disabled ? 'cursor-not-allowed opacity-50' : '',
  ]
}

onBeforeUnmount(() => {
  stopRepeat()
})
</script>

<style scoped>
.stepper-input {
  -moz-appearance: textfield;
  appearance: textfield;
}

.stepper-input::-webkit-outer-spin-button,
.stepper-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style>
