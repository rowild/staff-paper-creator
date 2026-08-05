import { describe, expect, it } from 'vitest'
import {
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
  nextThemePreference,
  normalizeThemePreference,
  readStoredThemePreference,
  resolveTheme,
  writeStoredThemePreference,
} from './themeStorage.js'

const createStorage = (initial = {}) => {
  const data = { ...initial }
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value) },
    data,
  }
}

const createFailingStorage = () => ({
  getItem: () => { throw new Error('denied') },
  setItem: () => { throw new Error('denied') },
})

describe('normalizeThemePreference', () => {
  it('passes through the three valid preferences', () => {
    expect(normalizeThemePreference('light')).toBe('light')
    expect(normalizeThemePreference('dark')).toBe('dark')
    expect(normalizeThemePreference('system')).toBe('system')
  })

  it('falls back to system for anything else', () => {
    expect(normalizeThemePreference('purple')).toBe('system')
    expect(normalizeThemePreference(null)).toBe('system')
    expect(normalizeThemePreference(undefined)).toBe('system')
  })
})

describe('resolveTheme', () => {
  it('honours an explicit preference regardless of the system', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('follows the system when set to system', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
  })

  it('treats an unknown preference as system', () => {
    expect(resolveTheme('nonsense', true)).toBe('dark')
  })
})

describe('nextThemePreference', () => {
  it('cycles system to light to dark and back', () => {
    expect(nextThemePreference('system')).toBe('light')
    expect(nextThemePreference('light')).toBe('dark')
    expect(nextThemePreference('dark')).toBe('system')
  })

  it('recovers from an invalid current value', () => {
    expect(nextThemePreference('bogus')).toBe('light')
  })
})

describe('readStoredThemePreference', () => {
  it('reads a stored preference', () => {
    const storage = createStorage({ [THEME_STORAGE_KEY]: 'dark' })
    expect(readStoredThemePreference(storage)).toBe('dark')
  })

  it('defaults to system when nothing is stored', () => {
    expect(readStoredThemePreference(createStorage())).toBe(THEME_PREFERENCES.SYSTEM)
  })

  it('defaults to system when storage throws', () => {
    expect(readStoredThemePreference(createFailingStorage())).toBe(THEME_PREFERENCES.SYSTEM)
  })

  it('defaults to system when storage is absent', () => {
    expect(readStoredThemePreference(null)).toBe(THEME_PREFERENCES.SYSTEM)
  })
})

describe('writeStoredThemePreference', () => {
  it('persists a valid preference and reports success', () => {
    const storage = createStorage()
    expect(writeStoredThemePreference(storage, 'dark')).toBe(true)
    expect(storage.data[THEME_STORAGE_KEY]).toBe('dark')
  })

  it('normalizes before writing', () => {
    const storage = createStorage()
    writeStoredThemePreference(storage, 'bogus')
    expect(storage.data[THEME_STORAGE_KEY]).toBe('system')
  })

  it('reports failure instead of throwing when storage is unavailable', () => {
    expect(writeStoredThemePreference(createFailingStorage(), 'dark')).toBe(false)
    expect(writeStoredThemePreference(null, 'dark')).toBe(false)
  })
})
