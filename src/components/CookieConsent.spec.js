import { createApp, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CookieConsent from './CookieConsent.vue'
import { ANALYTICS_CONSENT_KEY } from '../utils/analyticsConsent.js'

describe('CookieConsent', () => {
  let app

  beforeEach(() => {
    const values = new Map()
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key) => values.get(key) ?? null,
        removeItem: (key) => values.delete(key),
        setItem: (key, value) => values.set(key, String(value)),
      },
    })
    Object.defineProperty(navigator, 'doNotTrack', { configurable: true, value: '0' })
    delete window._paq
    document.body.innerHTML = '<div id="test-app"></div>'
  })

  afterEach(() => {
    app?.unmount()
    app = null
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('keeps essential settings active and requires an explicit Matomo opt-in', async () => {
    const appendScript = vi.spyOn(document.head, 'appendChild').mockImplementation((node) => node)
    app = createApp(CookieConsent)
    app.mount('#test-app')
    await nextTick()

    const initialCheckboxes = [...document.querySelectorAll('input[type="checkbox"]')]
    expect(initialCheckboxes).toHaveLength(2)
    expect(initialCheckboxes[0].checked).toBe(true)
    expect(initialCheckboxes[0].disabled).toBe(true)
    expect(initialCheckboxes[1].checked).toBe(false)
    expect(initialCheckboxes[1].disabled).toBe(false)
    expect(appendScript).not.toHaveBeenCalled()

    const saveButton = [...document.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === 'Save privacy settings')
    saveButton.click()
    await nextTick()

    expect(document.body.textContent).toContain('Cookies')
    expect(JSON.parse(window.localStorage.getItem(ANALYTICS_CONSENT_KEY)).choice).toBe('rejected')
    expect(appendScript).not.toHaveBeenCalled()

    const settingsButton = [...document.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === 'Cookies')
    settingsButton.click()
    await nextTick()

    const matomoCheckbox = document.querySelector('input[type="checkbox"]:not(:disabled)')
    expect(matomoCheckbox.checked).toBe(false)
    matomoCheckbox.click()
    await nextTick()

    const modalSaveButton = [...document.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === 'Save privacy settings')
    modalSaveButton.click()
    await nextTick()

    expect(JSON.parse(window.localStorage.getItem(ANALYTICS_CONSENT_KEY)).choice).toBe('accepted')
    expect(appendScript).toHaveBeenCalledTimes(1)
    expect(appendScript.mock.calls[0][0].src).toBe('https://matomo.rowild.at/matomo.js')
  })
})
