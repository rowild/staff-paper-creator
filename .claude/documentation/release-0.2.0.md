# Release 0.2.0

## Summary

This release focuses on the sidebar becoming a proper application shell instead of a growing inline control stack. It also stabilizes preset saving after the sidebar componentization work.

## Included Changes

### Sidebar shell

- Sidebar rebuilt as a full-height layout with:
  - fixed header
  - fixed tab bar
  - scrollable body
  - fixed footer
- Save, print, and debug actions moved into the sidebar header
- Zoom and render mode moved into footer drawers
- One fixed global sidebar toggle retained on the main page

### Sidebar UI cleanup

- Utility buttons and drawers tightened for desktop and mobile
- Footer buttons made square and right-aligned
- Drawer padding reduced
- Button corner radii reduced
- Debug borders switched to orange dashed rendering
- Modal close button switched to SVG

### Sidebar componentization

- `SidebarPanelContent.vue` reduced to a mode switch
- New mode components:
  - `SidebarConfigPanel.vue`
  - `SidebarMarginaliaPanel.vue`
  - `SidebarPresetsPanel.vue`
- New reusable UI components:
  - `SidebarAccordionSection.vue`
  - `SidebarFieldRow.vue`
  - `SidebarToggleRow.vue`
  - `StepperControl.vue`
  - `DirectionalMarginControl.vue`
  - `AxisOffsetRow.vue`
  - `StaffSymbolsPanel.vue`
  - `StaffPresetPicker.vue`
  - `StaffAssignmentCard.vue`
  - `NameSymbolButtonRow.vue`
- Sidebar context access centralized through `sidebarPanelContext.js`
- Shared sidebar input classes introduced in `src/css/app.css`

### Marginalia

- Marginalia fields made collapsible
- Marginalia accordions styled like configuration accordions
- Only one marginalia field editor stays open at a time

### Preset saving

- Fixed `structuredClone` failure when saving presets by cloning staff/system arrays before persistence

## Verification

- `pnpm test`
- `pnpm build`
