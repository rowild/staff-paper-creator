export const ANALYTICS_CONSENT_KEY = 'staff-paper-creator.analytics-consent'
const ANALYTICS_CONSENT_VERSION = 1
export const ANALYTICS_CONSENT_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000
const MATOMO_URL = 'https://matomo.rowild.at/'
const MATOMO_SITE_ID = '8'

const MATOMO_SCRIPT_ID = 'matomo-tracker'

const getStorage = () => {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export const isDoNotTrackEnabled = () => {
  if (typeof navigator === 'undefined') return false
  return navigator.doNotTrack === '1' || window.doNotTrack === '1'
}

export const readAnalyticsConsent = () => {
  if (typeof window === 'undefined') return null

  try {
    const storage = getStorage()
    const stored = JSON.parse(storage?.getItem(ANALYTICS_CONSENT_KEY) || 'null')
    const isValidChoice = stored?.choice === 'accepted' || stored?.choice === 'rejected'
    const decidedAt = Date.parse(stored?.decidedAt)
    const isCurrent = stored?.version === ANALYTICS_CONSENT_VERSION
      && Number.isFinite(decidedAt)
      && Date.now() - decidedAt < ANALYTICS_CONSENT_MAX_AGE_MS

    if (isValidChoice && isCurrent) return stored.choice
    storage?.removeItem(ANALYTICS_CONSENT_KEY)
  } catch {
    // Treat malformed or inaccessible storage as no decision.
  }
  return null
}

export const writeAnalyticsConsent = (choice) => {
  if (choice !== 'accepted' && choice !== 'rejected') {
    throw new TypeError('Analytics consent must be accepted or rejected.')
  }

  try {
    getStorage()?.setItem(ANALYTICS_CONSENT_KEY, JSON.stringify({
      choice,
      version: ANALYTICS_CONSENT_VERSION,
      decidedAt: new Date().toISOString(),
    }))
  } catch {
    // The current-page choice still applies when storage is unavailable.
  }
}

const getMatomoQueue = () => {
  window._paq = window._paq || []
  return window._paq
}

const loadMatomoScript = () => {
  if (document.getElementById(MATOMO_SCRIPT_ID)) return

  const script = document.createElement('script')
  script.id = MATOMO_SCRIPT_ID
  script.async = true
  script.src = `${MATOMO_URL}matomo.js`
  document.head.appendChild(script)
}

export const enableAnalytics = () => {
  if (typeof window === 'undefined' || isDoNotTrackEnabled()) return false

  const queue = getMatomoQueue()
  queue.push(['requireConsent'])
  queue.push(['setConsentGiven'])
  queue.push(['setDoNotTrack', true])
  queue.push(['setSecureCookie', true])
  queue.push(['setVisitorCookieTimeout', 33955200])
  queue.push(['setTrackerUrl', `${MATOMO_URL}matomo.php`])
  queue.push(['setSiteId', MATOMO_SITE_ID])
  queue.push(['trackPageView'])
  queue.push(['enableLinkTracking'])
  loadMatomoScript()
  return true
}

export const disableAnalytics = () => {
  if (typeof window === 'undefined') return

  const queue = getMatomoQueue()
  queue.push(['requireConsent'])
  queue.push(['forgetConsentGiven'])
  queue.push(['deleteCookies'])
}

export const initializeAnalyticsConsent = () => {
  if (isDoNotTrackEnabled()) {
    disableAnalytics()
    return 'dnt'
  }

  const choice = readAnalyticsConsent()
  if (choice === 'accepted') {
    enableAnalytics()
  } else {
    disableAnalytics()
  }
  return choice
}
