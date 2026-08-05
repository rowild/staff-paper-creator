import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  THEME_PREFERENCES,
  nextThemePreference,
  readStoredThemePreference,
  resolveTheme,
  writeStoredThemePreference,
} from '../utils/themeStorage.js'

const DARK_QUERY = '(prefers-color-scheme: dark)'

/**
 * Owns the `.dark` class on <html>.
 *
 * The initial class is applied by the inline script in index.html; this
 * composable takes over once Vue mounts and keeps the two in agreement.
 */
export function useTheme() {
  const storage = typeof window === 'undefined' ? null : window.localStorage
  const preference = ref(readStoredThemePreference(storage))
  const prefersDarkNow = () => (
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(DARK_QUERY).matches
      : false
  )

  const systemPrefersDark = ref(prefersDarkNow())

  const resolvedTheme = computed(() => resolveTheme(preference.value, systemPrefersDark.value))

  let mediaQuery = null
  const handleSystemChange = (event) => {
    systemPrefersDark.value = event.matches
  }

  const applyTheme = (theme) => {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('dark', theme === THEME_PREFERENCES.DARK)
  }

  const cycleTheme = () => {
    preference.value = nextThemePreference(preference.value)
    writeStoredThemePreference(storage, preference.value)
  }

  onMounted(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return

    mediaQuery = window.matchMedia(DARK_QUERY)
    systemPrefersDark.value = mediaQuery.matches
    mediaQuery.addEventListener('change', handleSystemChange)
  })

  onBeforeUnmount(() => {
    mediaQuery?.removeEventListener('change', handleSystemChange)
  })

  watch(resolvedTheme, applyTheme, { immediate: true })

  return { preference, resolvedTheme, cycleTheme }
}
