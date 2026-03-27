import tippy from 'tippy.js'

const TOOLTIP_INSTANCE_KEY = '__staffPaperTooltip'

const DEFAULT_TOOLTIP_OPTIONS = Object.freeze({
  allowHTML: false,
  animation: 'shift-away-subtle',
  appendTo: () => document.body,
  arrow: true,
  delay: [120, 60],
  duration: [180, 140],
  maxWidth: 280,
  placement: 'bottom',
  theme: 'light-border',
  touch: ['hold', 400],
})

const normalizeTooltipValue = (value) => {
  if (typeof value === 'string') {
    return { content: value }
  }

  if (value && typeof value === 'object') {
    return value
  }

  return { content: '' }
}

const getTooltipOptions = (value) => {
  const normalizedValue = normalizeTooltipValue(value)
  const { content = '', ...customOptions } = normalizedValue

  return {
    ...DEFAULT_TOOLTIP_OPTIONS,
    ...customOptions,
    content,
  }
}

const destroyTooltip = (el) => {
  const instance = el[TOOLTIP_INSTANCE_KEY]
  if (!instance) return

  instance.destroy()
  delete el[TOOLTIP_INSTANCE_KEY]
}

const syncTooltip = (el, value) => {
  const options = getTooltipOptions(value)

  if (!options.content) {
    destroyTooltip(el)
    return
  }

  const instance = el[TOOLTIP_INSTANCE_KEY]

  if (instance) {
    instance.setProps(options)
    instance.setContent(options.content)
    return
  }

  el[TOOLTIP_INSTANCE_KEY] = tippy(el, options)
}

export const tooltipDirective = {
  mounted(el, binding) {
    syncTooltip(el, binding.value)
  },
  updated(el, binding) {
    if (binding.value === binding.oldValue) return
    syncTooltip(el, binding.value)
  },
  unmounted(el) {
    destroyTooltip(el)
  },
}
