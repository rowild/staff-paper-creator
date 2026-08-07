import { computed, createApp, defineComponent, h, nextTick, provide, ref } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import QuickFormatBar from './QuickFormatBar.vue'
import { sidebarPanelContextKey } from '../composables/sidebarPanelContext.js'

describe('QuickFormatBar', () => {
  let app

  afterEach(() => {
    app?.unmount()
    app = null
    document.body.innerHTML = ''
  })

  it('groups orientation and every paper-size preset in the left drawer', async () => {
    const selectedOrientation = ref('portrait')
    const selectedPaperSize = ref('A4')
    const selectedStaffOption = ref('12')
    const customStaffCountInput = ref('')
    const staffCount = computed(() => (
      selectedStaffOption.value === 'custom'
        ? Number(customStaffCountInput.value)
        : Number(selectedStaffOption.value)
    ))
    const staffPresetOptions = [4, 7, 10, 12, 13, 16, 19, 22, 24]
    const setStaffCount = (value) => {
      if (staffPresetOptions.includes(value)) {
        selectedStaffOption.value = String(value)
        customStaffCountInput.value = ''
      } else {
        customStaffCountInput.value = String(value)
        selectedStaffOption.value = 'custom'
      }
    }
    const Root = defineComponent({
      setup() {
        provide(sidebarPanelContextKey, {
          customStaffCountInput,
          selectedOrientation,
          selectedPaperSize,
          selectedStaffOption,
          setStaffCount,
          staffCount,
          staffPresetOptions,
        })
        return () => h(QuickFormatBar, { isOpen: true })
      },
    })

    document.body.innerHTML = '<div id="test-app"></div>'
    app = createApp(Root)
    app.directive('tooltip', () => {})
    app.mount('#test-app')
    await nextTick()

    const drawer = document.querySelector('#quick-presets-drawer')
    expect(drawer.classList.contains('quick-presets-drawer-open')).toBe(true)
    // The version moved to the top bar, baselined beside the wordmark —
    // the rail is for format controls only.
    expect(drawer.textContent).not.toMatch(/v\d+\.\d+\.\d+/)
    expect(drawer.textContent).not.toContain('Quick presets')
    expect(drawer.textContent).not.toContain('Format')
    expect(drawer.textContent).not.toContain('portrait')

    const paperButtons = [...drawer.querySelectorAll('.quick-paper-button')]
    expect(paperButtons.map((button) => button.textContent.trim())).toEqual([
      'A4', 'A3', 'A5', 'B3', 'B4', 'B5', 'Ltr', 'Leg', 'Tab',
    ])

    drawer.querySelector('.quick-format-button').click()
    await nextTick()
    expect(selectedOrientation.value).toBe('landscape')

    paperButtons.at(-1).click()
    await nextTick()
    expect(selectedPaperSize.value).toBe('Tabloid')

    const countButton = drawer.querySelector('.quick-staff-count-button')
    expect(countButton.textContent.trim()).toBe('12')
    countButton.click()
    await nextTick()

    const slider = drawer.querySelector('#quick-staff-count-slider')
    expect(slider.min).toBe('1')
    expect(slider.max).toBe('40')
    expect(slider.value).toBe('12')
    expect(countButton.classList.contains('quick-staff-count-button-open')).toBe(true)

    slider.value = '17'
    slider.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()

    expect(selectedStaffOption.value).toBe('custom')
    expect(customStaffCountInput.value).toBe('17')
    expect(staffCount.value).toBe(17)
    expect(countButton.textContent.trim()).toBe('17')
  })
})
