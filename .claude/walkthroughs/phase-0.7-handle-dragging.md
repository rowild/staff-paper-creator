# Phase 0.7: Handle Dragging (Resize) - Walkthrough

## Summary

Implemented handle dragging to resize brackets with stave snapping.

## Changes Made

| File | Changes |
|------|---------|
| [useAppMode.js](file:///Users/robertwildling/Desktop/_WWW/_STAFF-PAPER-CREATOR/staff-paper-creator/src/composables/useAppMode.js) | Added `dragCurrent`, `activeHandle` exports |
| [useCanvasEvents.js](file:///Users/robertwildling/Desktop/_WWW/_STAFF-PAPER-CREATOR/staff-paper-creator/src/composables/useCanvasEvents.js) | Added `onDragEnd` callback, stores active handle during drag |
| [App.vue](file:///Users/robertwildling/Desktop/_WWW/_STAFF-PAPER-CREATOR/staff-paper-creator/src/App.vue) | Added `handleDragEnd` callback with stave snap calculation |

## Key Challenge

XState v5 doesn't expose events on snapshots, so the original plan to watch for `DRAG_END` events failed. Solution: pass a callback to `useCanvasEvents` that App.vue provides.

## Implementation Highlights

```javascript
// useCanvasEvents.js - call callback on drag end
if (onDragEnd && activeHandleDuringDrag) {
  onDragEnd(activeHandleDuringDrag, coords)
}

// App.vue - find nearest stave
for (let i = 0; i < staffCount; i++) {
  const staveY = config.marginTop + i * (config.fullStaffHeight + config.staffGap)
  const staveCenter = staveY + config.spaceAbovePx + config.staffHeight / 2
  const distance = Math.abs(position.y - staveCenter)
  if (distance < minDistance) nearestIndex = i
}
```

## Test Results

All 54 tests pass.
