# Improve Presets: Install/Uninstall System & 12-Stave Default

> Branch: `improve-presets` | Created: 2026-04-06

## Goals

1. **Change default startup** from 4 staves to **12 staves**
2. **Add preset install/uninstall system**: built-in presets can be removed from the UI and reinstalled later via a modal
3. **Persist installation state** in IndexedDB so it survives browser restarts

## Architecture Overview

### Current State
| Layer | File | Role |
|-------|------|------|
| Built-in definitions | `src/utils/builtInPresets.js` | `BUILT_IN_PRESETS` — frozen array of 16 presets |
| IndexedDB storage | `src/utils/presetStorage.js` | `staff-paper-presets` store — user-saved presets only |
| UI — sidebar | `src/components/SidebarPresetsPanel.vue` | Renders preset folders with items |
| UI — App wiring | `src/App.vue` | `PRESET_FOLDER_DEFINITIONS`, `builtInPresets`, `savedPresets` |
| Modal shell | `src/components/BaseModal.vue` | Reusable modal with `header`, `main`, `footer` slots |

### New Layer
| Layer | File | Role |
|-------|------|------|
| Install registry | `src/utils/presetStorage.js` | New object store `preset-installations` — tracks installed built-in preset IDs |
| Install modal | `src/components/InstallPresetModal.vue` | Lists uninstalled presets with Install / Install All buttons |
| Delete button | `SidebarPresetsPanel.vue` | Delete (uninstall) button on each built-in preset card |
| App wiring | `src/App.vue` | Filter preset folders by installed status, manage modal state |

---

## Progress Tracker

> Each checkpoint ends with: **test → commit**. All commits on the current branch.

### Checkpoint 1 — IndexedDB install/uninstall functions

**Goal**: Extend `presetStorage.js` with functions to track which built-in presets are installed.

- [x] 1.1 Add a second object store `preset-installations` in `openDatabase()` (key: `presetId`, value: `{ id: string, installedAt: string }`)
  - Use `onupgradeneeded` with version bump to `DB_VERSION = 2`
- [x] 1.2 Add `getInstalledPresetIds()` — returns `Set<string>` of installed built-in preset IDs
- [x] 1.3 Add `uninstallPreset(presetId)` — removes entry from `preset-installations` store
- [x] 1.4 Add `installPreset(presetId)` — adds entry to `preset-installations` store
- [x] 1.5 Export all four functions
- [x] 1.6 **Test**: Open browser console, call functions manually, verify IndexedDB state
- [ ] ✅ **Commit**: `feat(presets): add install/uninstall tracking in IndexedDB`

### Checkpoint 2 — Default install all built-in presets on first run

**Goal**: When the app loads for the first time (no installations recorded), mark all built-in presets as installed.

- [x] 2.1 In `App.vue`'s `loadSavedPresets()` (or a new `initPresetInstallations()` function), check if `preset-installations` store is empty
- [x] 2.2 If empty, install all `BUILT_IN_PRESETS` IDs in a single transaction
- [x] 2.3 Store installed IDs in a reactive `ref` — `installedPresetIds`
- [x] 2.4 **Test**: Clear IndexedDB, reload app, verify all presets appear as before
- [ ] ✅ **Commit**: `feat(presets): auto-install all built-in presets on first load`

### Checkpoint 3 — Change default staff count to 12

**Goal**: App shows 12 staves on fresh startup.

- [x] 3.1 Add `12` to `staffPresetOptions` array in `App.vue` (keep sorted: `[4, 7, 10, 12, 13, 16, 19, 22, 24]`)
- [x] 3.2 Change `selectedStaffOption` initial value from `String(staffPresetOptions[0])` to `'12'`
- [x] 3.3 **Test**: Clear localStorage/IndexedDB, reload, verify 12 staves appear
- [ ] ✅ **Commit**: `feat(presets): change default staff count to 12`

### Checkpoint 4 — Filter preset folders by installed status

**Goal**: Built-in preset folders only show presets whose IDs are in `installedPresetIds`.

- [x] 4.1 Update `presetFolders` computed in `App.vue` to filter `folder.items` by `installedPresetIds`
- [x] 4.2 Only filter built-in folders (`isSaved: false`); user-saved presets are unaffected
- [x] 4.3 Update folder item count display to reflect filtered count
- [x] 4.4 **Test**: Manually uninstall a preset via console, reload, verify it disappears from its folder
- [ ] ✅ **Commit**: `feat(presets): filter built-in folders by installed status`

### Checkpoint 5 — Delete (uninstall) button on preset cards

**Goal**: Each built-in preset card gets a delete/uninstall button.

- [x] 5.1 In `SidebarPresetsPanel.vue`, add a small delete button (trash/× icon) to each preset card — **only for built-in folders** (`!folder.isSaved`)
- [x] 5.2 Button calls a new `uninstallPresetById(presetId)` function passed from `App.vue` via context
- [x] 5.3 Uninstall function:
  - Calls `uninstallPreset()` in `presetStorage.js`
  - Removes ID from reactive `installedPresetIds`
  - Closes the folder if it becomes empty
- [x] 5.4 Add a `confirm()` dialog before uninstall (simple browser confirm)
- [x] 5.5 **Test**: Click delete on a preset, confirm it disappears, reload to verify persistence
- [ ] ✅ **Commit**: `feat(presets): add uninstall button to built-in preset cards`

### Checkpoint 6 — Install Preset Modal component

**Goal**: Create `InstallPresetModal.vue` that lists all **uninstalled** built-in presets.

- [x] 6.1 Create `src/components/InstallPresetModal.vue` **wrapping `<BaseModal>`** (same pattern as `SavePresetDialog.vue` and `InfoModal.vue`):
  - Import `BaseModal` from `'./BaseModal.vue'`
  - Pass `:is-open`, `title`, `@close` props/events
  - Use `#main` and `#footer` slots
  - **No `<style scoped>`** — all styling via Tailwind v4 utility classes or `@layer components` in `app.css` if needed
- [x] 6.2 Props: `isOpen`, `installedIds` (Set), `builtInPresets` (array)
- [x] 6.3 Emits: `close`, `install` (presetId), `installAll` (array of uninstalled IDs)
- [x] 6.4 Template structure:
  - **Header**: "Install Presets" (via `title` prop on BaseModal)
  - **Main** (`#main` slot): Scrollable list of uninstalled presets, each with name + "Install" button
  - Group presets by their original folder for context
  - Show "All presets installed ✓" message when none are available
  - **Footer** (`#footer` slot): "Install All" button (disabled when no uninstalled presets) + Cancel button
- [x] 6.5 Styling follows existing conventions:
  - Preset cards use same pattern as `SidebarPresetsPanel.vue` (`rounded border px-3 py-2 text-left transition-colors`)
  - Install buttons use same style as `SavePresetDialog` save button (`rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white`)
  - Install All button uses same primary button style
  - Cancel button uses same secondary button style (`rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700`)
- [x] 6.6 **Test**: Open modal manually, verify it shows correct items
- [ ] ✅ **Commit**: `feat(presets): create InstallPresetModal component`

### Checkpoint 7 — Wire up Install Modal in App.vue

**Goal**: "Install Presets" button opens the modal; install actions update state.

- [x] 7.1 Add `showInstallPresetModal` ref in `App.vue`
- [x] 7.2 Add "Install Presets" button in `SidebarPresetsPanel.vue` (or in the presets header area)
- [x] 7.3 Import and render `InstallPresetModal` in `App.vue`
- [x] 7.4 Wire `@install` → call `installPreset()` → update `installedPresetIds` → close modal if all installed
- [x] 7.5 Wire `@installAll` → install all uninstalled IDs in batch → update `installedPresetIds` → close modal
- [x] 7.6 **Test**: Open modal, install one preset, verify it appears in sidebar folder. Uninstall all, then "Install All", verify all reappear.
- [ ] ✅ **Commit**: `feat(presets): wire InstallPresetModal in App.vue`

### Checkpoint 8 — Cleanup & edge cases

**Goal**: Handle edge cases and polish the UX.

- [x] 8.1 When last preset in a folder is uninstalled, show the folder's `emptyMessage`
- [x] 8.2 Ensure user-saved presets (My Presets folder) are never affected by install/uninstall
- [x] 8.3 If user uninstalls a preset that is currently active (`activePresetId`), clear the active preset or leave data as-is (data stays, only removes from list)
- [x] 8.4 Add tooltip to uninstall button: "Remove from sidebar (can reinstall anytime)"
- [x] 8.5 **Test**: Full flow — uninstall all → install all → uninstall one → reload → verify state persists
- [ ] ✅ **Commit**: `feat(presets): handle edge cases and polish UX`

### Checkpoint 9 — Run full test suite & build

- [x] 9.1 Run `pnpm test` — ensure all existing tests pass
- [x] 9.2 Run `pnpm build` — ensure production build succeeds
- [x] 9.3 Fix any failures
- [ ] ✅ **Commit**: `chore: pass tests and build` (if changes needed)

---

## Technical Details

### IndexedDB Schema

**Store: `preset-installations`**
```
keyPath: 'id'  // the built-in preset ID, e.g. 'template-string-quartet'
Fields:
  - id: string (preset ID)
  - installedAt: ISO timestamp
```

**DB Version**: Bump from `1` to `2` — adds the new store alongside existing `staff-paper-presets`.

### New functions in `presetStorage.js`

```js
export async function getInstalledPresetIds()     // → Set<string>
export async function installPreset(presetId)    // → Promise<void>
export async function uninstallPreset(presetId)  // → Promise<void>
export async function installAllPresets(ids)     // → Promise<void>  (batch)
```

### New reactive state in `App.vue`

```js
const installedPresetIds = ref(new Set())   // populated on mount
const showInstallPresetModal = ref(false)
```

### Modified `presetFolders` computed

Filter built-in folder items:

```js
items: (folder.presetIds || [])
  .map((id) => builtInPresetMap.get(id))
  .filter(Boolean)
  .filter((preset) => installedPresetIds.value.has(preset.id))
```

### Install Modal button placement

The "Install Presets" button goes in the `SidebarPresetsPanel` header area, below the existing description text.

---

## Risk Assessment

| Risk | Mitigation |
|------|-----------|
| IndexedDB version bump breaks existing DB | `onupgradeneeded` handles version 1 → 2 migration; existing `staff-paper-presets` store is untouched |
| Uninstalling active preset leaves stale `activePresetId` | Clear `activePresetId` if the active preset is uninstalled; current staff data remains unchanged |
| Modal too slow with many presets | Only ~16 built-in presets; no performance concern |
| `confirm()` dialog is ugly | Acceptable for MVP; can replace with custom confirm later |

## Rollback Plan

If anything breaks: the branch can be abandoned and the original code remains untouched. No database migration is destructive — the version bump is additive only.
