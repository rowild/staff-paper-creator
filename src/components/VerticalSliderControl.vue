<template>
  <span :class="['vertical-slider-control', disabled ? 'vertical-slider-control-disabled' : '']">
    <button
      ref="trigger"
      type="button"
      :disabled="disabled"
      :aria-label="triggerAriaLabel"
      :aria-expanded="isOpen"
      :aria-controls="popoverId"
      :class="[
        'vertical-slider-trigger',
        isOpen ? 'vertical-slider-trigger-open' : '',
        constrained ? 'vertical-slider-value-constrained' : '',
      ]"
      @click="toggleSlider"
    >
      {{ formattedValue }}
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="popover"
        :id="popoverId"
        class="vertical-slider-popover"
        :style="popoverStyle"
        role="group"
        :aria-label="constraintDescription || ariaLabel"
        @pointerdown.stop
      >
        <button
          type="button"
          :class="[
            'vertical-slider-value',
            constrained ? 'vertical-slider-value-constrained' : '',
          ]"
          :aria-label="`Close ${triggerAriaLabel} slider`"
          @click="closeSlider(true)"
        >
          {{ formattedValue }}
        </button>
        <span class="vertical-slider-track">
          <input
            ref="slider"
            :value="sliderValue"
            type="range"
            :min="min"
            :max="max"
            :step="step"
            :disabled="disabled"
            :aria-label="ariaLabel"
            :aria-valuetext="String(formattedValue)"
            class="vertical-slider-input"
            @input="handleInput"
          />
        </span>
      </div>
    </Teleport>
  </span>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId } from 'vue'

const props = defineProps({
  ariaLabel: {
    type: String,
    required: true,
  },
  constrained: {
    type: Boolean,
    default: false,
  },
  constraintDescription: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  max: {
    type: Number,
    required: true,
  },
  min: {
    type: Number,
    required: true,
  },
  modelValue: {
    type: Number,
    required: true,
  },
  step: {
    type: Number,
    default: 1,
  },
  valueFormatter: {
    type: Function,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue'])

const POPOVER_WIDTH = 84
const POPOVER_HEIGHT = 144
const SLIDER_CENTER_FROM_LEFT = 69
const VIEWPORT_GUTTER = 8

const trigger = ref(null)
const popover = ref(null)
const slider = ref(null)
const isOpen = ref(false)
const popoverStyle = ref({})
const popoverId = `vertical-slider-${useId()}`

const clampValue = (value) => Math.min(props.max, Math.max(props.min, Number(value) || 0))
const sliderValue = computed(() => clampValue(props.modelValue))
const formattedValue = computed(() => (
  props.valueFormatter ? props.valueFormatter(props.modelValue) : props.modelValue
))
const triggerAriaLabel = computed(() => {
  const valueLabel = `${props.ariaLabel}: ${formattedValue.value}`
  return props.constrained && props.constraintDescription
    ? `${valueLabel}. ${props.constraintDescription}`
    : valueLabel
})

const clampPosition = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value))

const updatePopoverPosition = () => {
  if (!trigger.value) return

  const rect = trigger.value.getBoundingClientRect()
  const viewportWidth = document.documentElement.clientWidth || window.innerWidth
  const viewportHeight = document.documentElement.clientHeight || window.innerHeight
  const anchorX = rect.left + rect.width / 2
  const anchorY = rect.top + rect.height / 2
  const maxLeft = Math.max(VIEWPORT_GUTTER, viewportWidth - POPOVER_WIDTH - VIEWPORT_GUTTER)
  const maxTop = Math.max(VIEWPORT_GUTTER, viewportHeight - POPOVER_HEIGHT - VIEWPORT_GUTTER)

  popoverStyle.value = {
    left: `${clampPosition(anchorX - SLIDER_CENTER_FROM_LEFT, VIEWPORT_GUTTER, maxLeft)}px`,
    top: `${clampPosition(anchorY - POPOVER_HEIGHT / 2, VIEWPORT_GUTTER, maxTop)}px`,
  }
}

const removeOpenListeners = () => {
  document.removeEventListener('pointerdown', handleOutsidePointer)
  document.removeEventListener('scroll', updatePopoverPosition, true)
  window.removeEventListener('resize', updatePopoverPosition)
  window.removeEventListener('keydown', handleKeydown)
}

const closeSlider = (restoreFocus = false) => {
  if (!isOpen.value) return
  isOpen.value = false
  removeOpenListeners()
  if (restoreFocus) nextTick(() => trigger.value?.focus())
}

function handleOutsidePointer(event) {
  if (trigger.value?.contains(event.target) || popover.value?.contains(event.target)) return
  closeSlider()
}

function handleKeydown(event) {
  if (event.key !== 'Escape') return
  event.preventDefault()
  closeSlider(true)
}

const openSlider = async () => {
  isOpen.value = true
  updatePopoverPosition()
  document.addEventListener('pointerdown', handleOutsidePointer)
  document.addEventListener('scroll', updatePopoverPosition, true)
  window.addEventListener('resize', updatePopoverPosition)
  window.addEventListener('keydown', handleKeydown)
  await nextTick()
  slider.value?.focus()
}

const toggleSlider = () => {
  if (isOpen.value) closeSlider(true)
  else openSlider()
}

const handleInput = (event) => {
  emit('update:modelValue', clampValue(event.target.value))
}

onBeforeUnmount(removeOpenListeners)
</script>

<style scoped>
.vertical-slider-control {
  display: inline-flex;
  width: 2.8rem;
  min-width: 2.8rem;
  height: 1.85rem;
  flex: none;
}

.vertical-slider-trigger,
.vertical-slider-value {
  display: inline-flex;
  width: 2.8rem;
  min-width: 2.8rem;
  height: 1.85rem;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border-control);
  border-radius: 0.4rem;
  background: var(--color-surface-muted);
  padding: 0.2rem 0.35rem;
  color: var(--color-text-strong);
  cursor: pointer;
  font-size: 0.68rem;
  font-variant-numeric: tabular-nums;
  font-weight: 750;
  line-height: 1;
  white-space: nowrap;
}

.vertical-slider-trigger:hover,
.vertical-slider-value:hover {
  border-color: var(--color-border-control);
  background: var(--color-surface-muted);
}

.vertical-slider-trigger:focus-visible,
.vertical-slider-value:focus-visible,
.vertical-slider-input:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.vertical-slider-trigger-open {
  opacity: 0;
}

.vertical-slider-value-constrained {
  border-color: var(--color-danger);
  background: color-mix(in srgb, var(--color-danger) 12%, var(--color-surface));
  color: var(--color-danger);
}

.vertical-slider-value-constrained:hover {
  border-color: var(--color-danger);
  background: color-mix(in srgb, var(--color-danger) 12%, var(--color-surface));
  color: var(--color-danger);
}

.vertical-slider-popover {
  position: fixed;
  z-index: 100;
  display: flex;
  width: 5.25rem;
  height: 9rem;
  align-items: center;
  justify-content: flex-end;
  gap: 0.45rem;
}

.vertical-slider-track {
  display: inline-flex;
  width: 1.85rem;
  height: 9rem;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border-control);
  border-radius: 0.5rem;
  background: var(--color-surface);
  box-shadow: 0 8px 24px color-mix(in srgb, black 35%, transparent);
}

.vertical-slider-input {
  width: 1rem;
  height: 7.75rem;
  cursor: ns-resize;
  accent-color: var(--color-accent);
  direction: rtl;
  writing-mode: vertical-lr;
}

.vertical-slider-control-disabled {
  opacity: 0.48;
}

.vertical-slider-control-disabled .vertical-slider-trigger {
  cursor: not-allowed;
}

@media (prefers-reduced-motion: no-preference) {
  .vertical-slider-popover {
    animation: vertical-slider-appear 120ms ease-out;
  }

  @keyframes vertical-slider-appear {
    from {
      opacity: 0;
      transform: scale(0.96);
    }
  }
}
</style>
