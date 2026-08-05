import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ANALYTICS_CONSENT_KEY,
  ANALYTICS_CONSENT_MAX_AGE_MS,
  disableAnalytics,
  enableAnalytics,
  initializeAnalyticsConsent,
  readAnalyticsConsent,
  writeAnalyticsConsent,
} from './analyticsConsent.js'

describe('analytics consent', () => {
  beforeEach(() => {
    const values = new Map()
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        clear: () => values.clear(),
        getItem: (key) => values.get(key) ?? null,
        removeItem: (key) => values.delete(key),
        setItem: (key, value) => values.set(key, String(value)),
      },
    })
    window.localStorage.clear()
    delete window._paq
    document.getElementById('matomo-tracker')?.remove()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-08-05T08:00:00.000Z'))
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('stores and reads a versioned consent choice', () => {
    writeAnalyticsConsent('accepted')

    expect(readAnalyticsConsent()).toBe('accepted')
    expect(JSON.parse(window.localStorage.getItem(ANALYTICS_CONSENT_KEY))).toMatchObject({
      choice: 'accepted',
      version: 1,
    })
  })

  it('expires the saved choice after six months', () => {
    writeAnalyticsConsent('rejected')
    vi.advanceTimersByTime(ANALYTICS_CONSENT_MAX_AGE_MS + 1)

    expect(readAnalyticsConsent()).toBeNull()
    expect(window.localStorage.getItem(ANALYTICS_CONSENT_KEY)).toBeNull()
  })

  it('does not load Matomo before consent', () => {
    expect(initializeAnalyticsConsent()).toBeNull()
    expect(document.getElementById('matomo-tracker')).toBeNull()
    expect(window._paq).toContainEqual(['requireConsent'])
  })

  it('loads the requested Matomo tracker only after consent', () => {
    const appendScript = vi.spyOn(document.head, 'appendChild').mockImplementation((node) => node)
    expect(enableAnalytics()).toBe(true)

    const script = appendScript.mock.calls[0][0]
    expect(script.id).toBe('matomo-tracker')
    expect(script?.src).toBe('https://matomo.rowild.at/matomo.js')
    expect(window._paq).toContainEqual(['setSiteId', '8'])
    expect(window._paq).toContainEqual(['trackPageView'])
    expect(window._paq).toContainEqual(['enableLinkTracking'])
  })

  it('revokes consent and requests deletion of Matomo cookies', () => {
    disableAnalytics()

    expect(window._paq).toContainEqual(['forgetConsentGiven'])
    expect(window._paq).toContainEqual(['deleteCookies'])
    expect(document.getElementById('matomo-tracker')).toBeNull()
  })
})
