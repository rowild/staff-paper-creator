import { createApp, defineComponent, h, nextTick, ref } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import VerticalSliderControl from './VerticalSliderControl.vue'

describe('VerticalSliderControl', () => {
  let app

  afterEach(() => {
    app?.unmount()
    app = null
    document.body.innerHTML = ''
  })

  const mountControl = async (extraProps = {}) => {
    const value = ref(12)
    const Root = defineComponent({
      setup() {
        return () => h(VerticalSliderControl, {
          ariaLabel: 'Number of staves',
          min: 1,
          max: 40,
          modelValue: value.value,
          ...extraProps,
          'onUpdate:modelValue': (nextValue) => {
            value.value = nextValue
          },
        })
      },
    })
    document.body.innerHTML = '<div id="test-app"></div>'
    app = createApp(Root)
    app.mount('#test-app')
    await nextTick()
    return value
  }

  it('keeps the slider out of the layout until the number is pressed', async () => {
    await mountControl()

    const control = document.querySelector('.vertical-slider-control')
    const trigger = control.querySelector('.vertical-slider-trigger')
    expect(control.children).toHaveLength(1)
    expect(trigger.textContent.trim()).toBe('12')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.querySelector('.vertical-slider-input')).toBeNull()

    trigger.click()
    await nextTick()

    const popover = document.querySelector('.vertical-slider-popover')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(popover).not.toBeNull()
    expect(popover.style.left).not.toBe('')
    expect(popover.style.top).not.toBe('')
    expect(popover.querySelector('.vertical-slider-value').textContent.trim()).toBe('12')
    expect(popover.querySelector('.vertical-slider-input')).not.toBeNull()
  })

  it('updates immediately and closes on Escape without changing the control footprint', async () => {
    const value = await mountControl()
    const control = document.querySelector('.vertical-slider-control')
    const trigger = control.querySelector('.vertical-slider-trigger')

    trigger.click()
    await nextTick()
    const input = document.querySelector('.vertical-slider-input')
    expect(input.min).toBe('1')
    expect(input.max).toBe('40')

    input.value = '17'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    expect(value.value).toBe(17)
    expect(document.querySelector('.vertical-slider-value').textContent.trim()).toBe('17')
    expect(control.children).toHaveLength(1)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(document.querySelector('.vertical-slider-popover')).toBeNull()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })

  it('closes when pressing outside the slider', async () => {
    await mountControl()
    document.querySelector('.vertical-slider-trigger').click()
    await nextTick()
    expect(document.querySelector('.vertical-slider-popover')).not.toBeNull()

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(document.querySelector('.vertical-slider-popover')).toBeNull()
  })

  it('marks requested values whose effective rendered value is constrained', async () => {
    await mountControl({
      constrained: true,
      constraintDescription: 'Rendered at 7.5px to fit the current page',
    })

    const trigger = document.querySelector('.vertical-slider-trigger')
    expect(trigger.classList.contains('vertical-slider-value-constrained')).toBe(true)
    expect(trigger.getAttribute('aria-label')).toContain('Rendered at 7.5px')

    trigger.click()
    await nextTick()
    expect(
      document.querySelector('.vertical-slider-value')
        .classList.contains('vertical-slider-value-constrained')
    ).toBe(true)
  })
})
