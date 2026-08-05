# Fix Canvas Sizing on Initial Load and Paper Format Changes

> Status: completed and refined through v0.2.6. Fitted pages now center vertically with automatic cross-axis margins; overflowing pages retain a reachable top origin for high-zoom scrolling and drag-to-pan.

## Problem Summary

The staff paper canvas is too large on:
1. Initial page load (when sidebar is open)
2. After changing paper format/orientation

The canvas correctly resizes only when the sidebar close button is clicked.

## Root Cause (Deep Analysis)

### Issue 1: Calculating from Boolean State vs Actual DOM

The original `calculateContainerSize()` calculated available space using:

```javascript
const drawerWidth = drawerOpen.value ? 400 : 0
const availableWidth = window.innerWidth - drawerWidth - padding
```

This uses the **boolean state** `drawerOpen`, which changes **instantly**. However, the main content area has `transition-all duration-300`, meaning the actual layout animates over 300ms. The calculation was out of sync with reality.

### Issue 2: Canvas Buffer Size Overriding CSS

The first fix added `renderStaffPaper()` to the drawer watcher, which calls `drawStaves()`:

```javascript
canvas.width = dimensions.width   // Sets buffer to ~1240px
canvas.height = dimensions.height // Sets buffer to ~1754px
```

**Setting `canvas.width`/`canvas.height` programmatically can clear CSS sizing** and causes the canvas to display at its intrinsic buffer dimensions, not the CSS-controlled dimensions.

## Solution: ResizeObserver + DOM Measurement

1. **Use ResizeObserver** to detect actual container size changes automatically
2. **Measure real DOM dimensions** via `getBoundingClientRect()` instead of calculating from boolean state
3. **Remove `renderStaffPaper()` from drawer watcher** - only CSS sizing should change when drawer toggles, not redrawing

### Key Changes

- `calculateContainerSize()` now measures `staffContainer.getBoundingClientRect().width`
- Added `ResizeObserver` in `onMounted()` to watch container size
- Drawer watcher only calls `calculateContainerSize()`, no redraw
- Cleanup `ResizeObserver` in `onUnmounted()`

## Verification

1. Initial load: Canvas should fit within viewport with sidebar open
2. Toggle sidebar: Canvas should smoothly resize during animation
3. Change paper format: Canvas should immediately fit to available space
4. Window resize: Canvas should adjust after debounce

---

## Issue 3: VexFlow's resize() Overwrites Vue's Reactive Style Bindings (December 2024)

### Problem

After implementing the above fixes, the canvas **still** displayed at full resolution (1240×1754px) on initial load, but correctly scaled when clicking the sidebar toggle.

Console logging revealed:
- `calculateContainerSize()` correctly calculated scaled values (e.g., 677×958px)
- The refs `canvasDisplayWidth` and `canvasDisplayHeight` were updated correctly
- But the canvas DOM style showed `1240px × 1754px` after `drawStaves()` ran

### Root Cause

VexFlow's `Renderer.resize()` method (called inside `drawStaves()`) sets **both** the canvas buffer attributes **AND** the inline style:

```javascript
// Inside drawStaves():
vexflowRenderer = new Renderer(canvas, Renderer.Backends.CANVAS)
vexflowRenderer.resize(dimensions.width, dimensions.height)
// ↑ VexFlow internally does:
//   canvas.style.width = width + 'px'   ← Overwrites Vue's binding!
//   canvas.style.height = height + 'px'
```

This overwrote Vue's reactive `:style` binding with the full-resolution paper dimensions.

### Why Sidebar Toggle Worked

When toggling the sidebar:
1. The `drawerOpen` watcher only called `calculateContainerSize()`
2. Vue updated the DOM with the new style values
3. **No `drawStaves()` was called** → VexFlow never overwrote the style
4. Correct scaling appeared!

### Solution

At the end of `drawStaves()`, after VexFlow is done, manually re-apply the correct display dimensions:

```javascript
// FIX: VexFlow's resize() overwrites the canvas style with full resolution values.
// We must manually re-apply the correct display dimensions after VexFlow is done.
if (canvas && canvasDisplayWidth.value > 0 && canvasDisplayHeight.value > 0) {
  canvas.style.width = canvasDisplayWidth.value + 'px'
  canvas.style.height = canvasDisplayHeight.value + 'px'
}
```

This ensures our calculated display size always wins, regardless of what VexFlow does internally.

### Key Takeaway

When using libraries that directly manipulate DOM elements (like VexFlow), be aware they may override Vue's reactive bindings. The solution is to re-apply your desired values **after** the library has finished its work.
