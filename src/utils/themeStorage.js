/**
 * Theme preference persistence.
 *
 * The stored value is an essential setting: it records a display choice and
 * loads no tracker, so it sits outside the Matomo consent gate in
 * analyticsConsent.js.
 *
 * Every storage access is guarded because localStorage throws outright in
 * Safari private mode and under some enterprise policies.
 */

export const THEME_STORAGE_KEY = 'staff-paper-creator:theme'

export const THEME_PREFERENCES = Object.freeze({
  SYSTEM: 'system',
  LIGHT: 'light',
  DARK: 'dark',
})

const CYCLE = Object.freeze([
  THEME_PREFERENCES.SYSTEM,
  THEME_PREFERENCES.LIGHT,
  THEME_PREFERENCES.DARK,
])

export const normalizeThemePreference = (value) => (
  CYCLE.includes(value) ? value : THEME_PREFERENCES.SYSTEM
)

export const resolveTheme = (preference, systemPrefersDark) => {
  const normalized = normalizeThemePreference(preference)

  if (normalized === THEME_PREFERENCES.SYSTEM) {
    return systemPrefersDark ? THEME_PREFERENCES.DARK : THEME_PREFERENCES.LIGHT
  }

  return normalized
}

export const nextThemePreference = (current) => {
  const index = CYCLE.indexOf(normalizeThemePreference(current))
  return CYCLE[(index + 1) % CYCLE.length]
}

export const readStoredThemePreference = (storage) => {
  try {
    return normalizeThemePreference(storage?.getItem(THEME_STORAGE_KEY))
  } catch {
    return THEME_PREFERENCES.SYSTEM
  }
}

export const writeStoredThemePreference = (storage, preference) => {
  try {
    storage.setItem(THEME_STORAGE_KEY, normalizeThemePreference(preference))
    return true
  } catch {
    return false
  }
}
