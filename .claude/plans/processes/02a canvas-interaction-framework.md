# Canvas Interaction Framework - Implementation Plan

## Executive Summary

This document outlines the foundational architecture for interactive canvas manipulation in the staff paper creator. This framework enables:

- **Interactive tool modes** (Brackets, Text, Annotations)
- **Mode-based sidebars** that swap context based on active tool
- **Hit detection** for clicking on canvas elements
- **Drag-and-drop** with visual feedback
- **Touch/mobile support**
- **Multi-level bracket nesting** (4-5 levels)

**Key Architectural Decisions:**
- **XState** for interaction state machine (not manual refs)
- **Custom geometry utilities** (no physics engine)
- **Mode-based sidebar pattern** (not floating popups)
- **VexFlow StaveConnector** for bracket rendering

---

## Dependencies to Install

```bash
# XState v5 with Vue integration
npm install xstate @xstate/vue

# No physics engine needed
# No additional UI libraries needed (using existing Tailwind)
```

**Bundle Impact:**
- XState: ~15KB gzipped
- Total new dependencies: ~15KB

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         App.vue                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    XState Machine                          │  │
│  │  ┌─────────┐    ┌─────────────┐    ┌─────────────────┐   │  │
│  │  │ CONFIG  │◄──►│  BRACKETS   │◄──►│  TEXT (future)  │   │  │
│  │  │  MODE   │    │    MODE     │    │     MODE        │   │  │
│  │  └─────────┘    └─────────────┘    └─────────────────┘   │  │
│  │                       │                                    │  │
│  │         ┌─────────────┼─────────────┐                     │  │
│  │         ▼             ▼             ▼                     │  │
│  │     idle      ──►  selecting  ──►  dragging               │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌─────────────────────┐    ┌───────────────────────────────┐  │
│  │   Mode Sidebar      │    │         Canvas                 │  │
│  │   ┌─────────────┐   │    │   ┌───────────────────────┐   │  │
│  │   │ ConfigPanel │   │    │   │   Hit Detection       │   │  │
│  │   │ BracketsPanel│   │    │   │   ┌───────────────┐   │   │  │
│  │   │ TextPanel   │   │    │   │   │ ElementRegistry│   │   │  │
│  │   └─────────────┘   │    │   │   └───────────────┘   │   │  │
│  └─────────────────────┘    │   │   Drag System         │   │  │
│                              │   │   Touch Handler       │   │  │
│                              │   └───────────────────────┘   │  │
│                              └───────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Part 1: Mode-Based Sidebar System

### Sidebar Mode Enum

```javascript
// src/composables/useAppMode.js
import { ref, computed } from 'vue'

export const APP_MODES = Object.freeze({
  CONFIG: 'CONFIG',       // Default: configuration panels
  BRACKETS: 'BRACKETS',   // Bracket insertion/editing
  TEXT: 'TEXT',           // Future: text box editing
  ANNOTATIONS: 'ANNOTATIONS' // Future: annotations
})

const currentMode = ref(APP_MODES.CONFIG)

export function useAppMode() {
  const isConfigMode = computed(() => currentMode.value === APP_MODES.CONFIG)
  const isBracketsMode = computed(() => currentMode.value === APP_MODES.BRACKETS)
  
  const enterBracketsMode = () => { currentMode.value = APP_MODES.BRACKETS }
  const exitToConfigMode = () => { currentMode.value = APP_MODES.CONFIG }
  
  return {
    currentMode,
    isConfigMode,
    isBracketsMode,
    enterBracketsMode,
    exitToConfigMode
  }
}
```

### Sidebar Template Structure

```vue
<!-- App.vue sidebar section -->
<aside class="sidebar">
  <!-- Config Mode Sidebar -->
  <ConfigSidebar v-if="isConfigMode" />
  
  <!-- Brackets Mode Sidebar -->
  <BracketsSidebar 
    v-else-if="isBracketsMode"
    @exit="exitToConfigMode"
  />
  
  <!-- Future: Text Mode Sidebar -->
  <TextSidebar v-else-if="isTextMode" @exit="exitToConfigMode" />
</aside>
```

### BracketsSidebar Component

```vue
<!-- src/components/BracketsSidebar.vue -->
<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold text-gray-800">🔧 Brackets Mode</h2>
      <button @click="$emit('exit')" class="text-gray-500 hover:text-gray-700">
        ✕ Exit
      </button>
    </div>
    
    <div class="border-b border-gray-200 pb-4 mb-4">
      <p class="text-sm text-gray-600 mb-3">Select bracket type:</p>
      <div class="space-y-2">
        <label v-for="type in bracketTypes" :key="type.value" 
               class="flex items-center p-2 rounded cursor-pointer hover:bg-gray-50"
               :class="{ 'bg-blue-50 ring-2 ring-blue-500': selectedType === type.value }">
          <input type="radio" v-model="selectedType" :value="type.value" class="sr-only" />
          <span class="text-2xl mr-3">{{ type.icon }}</span>
          <span class="text-sm">{{ type.label }}</span>
        </label>
      </div>
    </div>
    
    <div class="text-sm text-gray-600 space-y-2">
      <p><strong>How to use:</strong></p>
      <ol class="list-decimal list-inside space-y-1">
        <li>Select a bracket type above</li>
        <li>Click on the first staff to start</li>
        <li>Click on the last staff to complete</li>
        <li>Drag handles to adjust</li>
      </ol>
    </div>
    
    <div v-if="groups.length > 0" class="mt-6 border-t border-gray-200 pt-4">
      <h3 class="text-sm font-medium text-gray-700 mb-2">Existing Groups</h3>
      <div v-for="group in groups" :key="group.id" 
           class="flex items-center justify-between p-2 bg-gray-50 rounded mb-2">
        <span class="text-sm">{{ group.name || 'Unnamed' }} ({{ group.startStaffIndex + 1 }}-{{ group.endStaffIndex + 1 }})</span>
        <button @click="deleteGroup(group.id)" class="text-red-500 text-xs">Delete</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const emit = defineEmits(['exit'])

const bracketTypes = [
  { value: 'BRACKET', label: 'Bracket', icon: '[' },
  { value: 'BRACE', label: 'Brace', icon: '{' },
  { value: 'SINGLE', label: 'Single Line', icon: '│' },
  { value: 'DOUBLE', label: 'Double Line', icon: '‖' },
]

const selectedType = ref('BRACKET')
const groups = ref([]) // Will be connected to main state
</script>
```

---

## Part 2: XState Interaction Machine

### Machine Definition

```javascript
// src/machines/interactionMachine.js
import { createMachine, assign } from 'xstate'

export const interactionMachine = createMachine({
  id: 'interaction',
  initial: 'configMode',
  
  context: {
    selectedElement: null,      // Currently selected stave/bracket
    hoveredElement: null,       // Element under cursor (for highlighting)
    dragOrigin: null,           // Starting point of drag
    dragCurrent: null,          // Current drag position
    bracketPreview: null,       // Preview bracket during creation
    selectedBracketType: 'BRACKET'
  },
  
  states: {
    // ═══════════════════════════════════════════
    // CONFIG MODE - Default state, no canvas interaction
    // ═══════════════════════════════════════════
    configMode: {
      on: {
        ENTER_BRACKETS_MODE: 'bracketsMode'
      }
    },
    
    // ═══════════════════════════════════════════
    // BRACKETS MODE - Interactive bracket placement
    // ═══════════════════════════════════════════
    bracketsMode: {
      initial: 'idle',
      on: {
        EXIT_MODE: 'configMode'
      },
      states: {
        // Waiting for user to click on a stave
        idle: {
          on: {
            HOVER_STAVE: {
              actions: assign({ hoveredElement: (_, event) => event.stave })
            },
            HOVER_LEAVE: {
              actions: assign({ hoveredElement: null })
            },
            CLICK_STAVE: {
              target: 'selectingEnd',
              actions: assign({ 
                selectedElement: (_, event) => event.stave,
                bracketPreview: (_, event) => ({
                  startIndex: event.stave.index,
                  endIndex: event.stave.index
                })
              })
            },
            CLICK_BRACKET: {
              target: 'bracketSelected',
              actions: assign({ selectedElement: (_, event) => event.bracket })
            }
          }
        },
        
        // First stave selected, waiting for end stave
        selectingEnd: {
          on: {
            HOVER_STAVE: {
              actions: assign({ 
                hoveredElement: (_, event) => event.stave,
                bracketPreview: (ctx, event) => ({
                  startIndex: ctx.bracketPreview.startIndex,
                  endIndex: event.stave.index
                })
              })
            },
            CLICK_STAVE: {
              target: 'idle',
              actions: ['createBracket', assign({ 
                selectedElement: null,
                bracketPreview: null 
              })]
            },
            CANCEL: {
              target: 'idle',
              actions: assign({ 
                selectedElement: null,
                bracketPreview: null 
              })
            }
          }
        },
        
        // A bracket is selected (show handles)
        bracketSelected: {
          on: {
            CLICK_ELSEWHERE: {
              target: 'idle',
              actions: assign({ selectedElement: null })
            },
            START_DRAG_HANDLE: {
              target: 'draggingHandle',
              actions: assign({ 
                dragOrigin: (_, event) => event.position,
                dragCurrent: (_, event) => event.position
              })
            },
            DELETE_BRACKET: {
              target: 'idle',
              actions: ['deleteBracket', assign({ selectedElement: null })]
            }
          }
        },
        
        // Dragging a handle to resize bracket
        draggingHandle: {
          on: {
            DRAG_MOVE: {
              actions: assign({ dragCurrent: (_, event) => event.position })
            },
            DRAG_END: {
              target: 'bracketSelected',
              actions: ['updateBracketFromDrag', assign({ 
                dragOrigin: null,
                dragCurrent: null 
              })]
            },
            CANCEL: {
              target: 'bracketSelected',
              actions: assign({ dragOrigin: null, dragCurrent: null })
            }
          }
        }
      }
    }
  }
})
```

### Vue Integration

```javascript
// In App.vue or composable
import { useMachine } from '@xstate/vue'
import { interactionMachine } from './machines/interactionMachine'

const { state, send } = useMachine(interactionMachine, {
  actions: {
    createBracket: (ctx) => {
      const { startIndex, endIndex } = ctx.bracketPreview
      groups.value.push(createGroupDefinition(
        Math.min(startIndex, endIndex),
        Math.max(startIndex, endIndex),
        ctx.selectedBracketType
      ))
    },
    deleteBracket: (ctx) => {
      groups.value = groups.value.filter(g => g.id !== ctx.selectedElement.id)
    },
    updateBracketFromDrag: (ctx) => {
      // Update bracket bounds based on drag
    }
  }
})

// Computed state helpers
const isIdle = computed(() => state.value.matches('bracketsMode.idle'))
const isSelectingEnd = computed(() => state.value.matches('bracketsMode.selectingEnd'))
const isBracketSelected = computed(() => state.value.matches('bracketsMode.bracketSelected'))
```

---

## Part 3: Hit Detection System

### Element Registry

```javascript
// src/composables/useHitDetection.js
import { ref } from 'vue'

// Registry of interactive elements on canvas
const elementRegistry = ref([])

/**
 * Element types that can be registered
 */
export const ELEMENT_TYPES = {
  STAVE: 'STAVE',
  BRACKET: 'BRACKET',
  HANDLE: 'HANDLE'
}

/**
 * Register an element for hit detection
 * Called during canvas render
 */
export function registerElement(element) {
  elementRegistry.value.push(element)
}

/**
 * Clear all registered elements (before re-render)
 */
export function clearRegistry() {
  elementRegistry.value = []
}

/**
 * Find element at given canvas coordinates
 * Returns the topmost (last registered) element at point
 */
export function findElementAt(x, y) {
  // Iterate in reverse (last rendered = on top)
  for (let i = elementRegistry.value.length - 1; i >= 0; i--) {
    const el = elementRegistry.value[i]
    if (isPointInElement(x, y, el)) {
      return el
    }
  }
  return null
}

/**
 * Point-in-element test
 */
function isPointInElement(px, py, element) {
  switch (element.type) {
    case ELEMENT_TYPES.STAVE:
      return isPointInRect(px, py, element.bounds)
    case ELEMENT_TYPES.BRACKET:
      return isPointInBracketZone(px, py, element)
    case ELEMENT_TYPES.HANDLE:
      return isPointInCircle(px, py, element.center, element.radius)
    default:
      return false
  }
}
```

### Geometry Utilities

```javascript
// src/utils/geometry.js

/**
 * Check if point is inside rectangle
 */
export function isPointInRect(px, py, rect) {
  return px >= rect.x && 
         px <= rect.x + rect.width &&
         py >= rect.y && 
         py <= rect.y + rect.height
}

/**
 * Check if point is inside circle
 */
export function isPointInCircle(px, py, center, radius) {
  const dx = px - center.x
  const dy = py - center.y
  return (dx * dx + dy * dy) <= (radius * radius)
}

/**
 * Check if point is near a vertical line (for bracket detection)
 * @param tolerance - pixels of tolerance on either side
 */
export function isPointNearVerticalLine(px, py, lineX, lineTop, lineBottom, tolerance = 10) {
  return px >= lineX - tolerance &&
         px <= lineX + tolerance &&
         py >= lineTop &&
         py <= lineBottom
}

/**
 * Check if two ranges overlap (for bracket overlap detection)
 */
export function doRangesOverlap(a1, a2, b1, b2) {
  const aMin = Math.min(a1, a2)
  const aMax = Math.max(a1, a2)
  const bMin = Math.min(b1, b2)
  const bMax = Math.max(b1, b2)
  return aMax >= bMin && aMin <= bMax
}

/**
 * Snap a Y coordinate to the nearest stave index
 */
export function snapToStaveIndex(y, stavePositions) {
  let closestIndex = 0
  let closestDistance = Infinity
  
  stavePositions.forEach((pos, index) => {
    const distance = Math.abs(y - pos.centerY)
    if (distance < closestDistance) {
      closestDistance = distance
      closestIndex = index
    }
  })
  
  return closestIndex
}
```

---

## Part 4: Canvas Event Handling

### Mouse/Touch Event Handler

```javascript
// src/composables/useCanvasEvents.js
import { ref, onMounted, onUnmounted } from 'vue'

export function useCanvasEvents(canvasRef, send) {
  const isDragging = ref(false)
  
  // Convert page coordinates to canvas coordinates
  function toCanvasCoords(e, canvas) {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    
    // Handle both mouse and touch
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    }
  }
  
  function handlePointerDown(e) {
    const canvas = canvasRef.value
    if (!canvas) return
    
    const coords = toCanvasCoords(e, canvas)
    const element = findElementAt(coords.x, coords.y)
    
    if (element) {
      if (element.type === ELEMENT_TYPES.STAVE) {
        send({ type: 'CLICK_STAVE', stave: element })
      } else if (element.type === ELEMENT_TYPES.BRACKET) {
        send({ type: 'CLICK_BRACKET', bracket: element })
      } else if (element.type === ELEMENT_TYPES.HANDLE) {
        isDragging.value = true
        send({ type: 'START_DRAG_HANDLE', position: coords, handle: element })
      }
    } else {
      send({ type: 'CLICK_ELSEWHERE' })
    }
    
    // Prevent scrolling on touch
    if (e.touches) {
      e.preventDefault()
    }
  }
  
  function handlePointerMove(e) {
    const canvas = canvasRef.value
    if (!canvas) return
    
    const coords = toCanvasCoords(e, canvas)
    
    if (isDragging.value) {
      send({ type: 'DRAG_MOVE', position: coords })
    } else {
      // Hover detection
      const element = findElementAt(coords.x, coords.y)
      if (element && element.type === ELEMENT_TYPES.STAVE) {
        send({ type: 'HOVER_STAVE', stave: element })
      } else {
        send({ type: 'HOVER_LEAVE' })
      }
    }
  }
  
  function handlePointerUp(e) {
    if (isDragging.value) {
      const canvas = canvasRef.value
      const coords = toCanvasCoords(e, canvas)
      send({ type: 'DRAG_END', position: coords })
      isDragging.value = false
    }
  }
  
  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      send({ type: 'CANCEL' })
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      send({ type: 'DELETE_BRACKET' })
    }
  }
  
  onMounted(() => {
    const canvas = canvasRef.value
    if (canvas) {
      // Mouse events
      canvas.addEventListener('mousedown', handlePointerDown)
      canvas.addEventListener('mousemove', handlePointerMove)
      canvas.addEventListener('mouseup', handlePointerUp)
      canvas.addEventListener('mouseleave', handlePointerUp)
      
      // Touch events
      canvas.addEventListener('touchstart', handlePointerDown, { passive: false })
      canvas.addEventListener('touchmove', handlePointerMove, { passive: false })
      canvas.addEventListener('touchend', handlePointerUp)
      
      // Keyboard
      document.addEventListener('keydown', handleKeyDown)
    }
  })
  
  onUnmounted(() => {
    const canvas = canvasRef.value
    if (canvas) {
      canvas.removeEventListener('mousedown', handlePointerDown)
      canvas.removeEventListener('mousemove', handlePointerMove)
      canvas.removeEventListener('mouseup', handlePointerUp)
      canvas.removeEventListener('mouseleave', handlePointerUp)
      canvas.removeEventListener('touchstart', handlePointerDown)
      canvas.removeEventListener('touchmove', handlePointerMove)
      canvas.removeEventListener('touchend', handlePointerUp)
      document.removeEventListener('keydown', handleKeyDown)
    }
  })
}
```

---

## Part 5: Bracket Rendering

### Enhanced drawStaves() Function

```javascript
const drawStaves = () => {
  // ... existing setup ...
  
  // Clear hit detection registry before re-render
  clearRegistry()
  
  // Store stave instances and positions
  const staveInstances = []
  const stavePositions = []
  
  for (let index = 0; index < config.staffCount; index += 1) {
    const y = config.marginTop + config.topSpacing + index * (config.fullStaffHeight + config.staffGap)
    
    const stave = new Stave(effectiveMarginLeft, y, effectiveStaffWidth, {
      spacingBetweenLinesPx: spatiumValue.value,
      spaceAboveStaffLn: config.spaceAboveLn,
      spaceBelowStaffLn: config.spaceBelowLn
    })
    
    // ... barline setup ...
    
    stave.setContext(context).draw()
    staveInstances.push(stave)
    
    // Register stave for hit detection
    const staveTop = y + config.spaceAbovePx
    const staveBottom = staveTop + config.staffHeight
    const staveCenterY = (staveTop + staveBottom) / 2
    
    registerElement({
      type: ELEMENT_TYPES.STAVE,
      index,
      bounds: {
        x: effectiveMarginLeft,
        y: staveTop,
        width: effectiveStaffWidth,
        height: config.staffHeight
      },
      centerY: staveCenterY
    })
    
    stavePositions.push({ index, y, staveTop, staveBottom, centerY: staveCenterY })
    
    // Draw instrument name
    // ... existing name rendering ...
  }
  
  // Draw brackets (groups)
  drawGroupConnectors(staveInstances, stavePositions, context, twoDContext)
  
  // Draw bracket preview if in selectingEnd state
  if (state.value.matches('bracketsMode.selectingEnd')) {
    drawBracketPreview(staveInstances, stavePositions, twoDContext)
  }
  
  // Draw selection handles if bracket is selected
  if (state.value.matches('bracketsMode.bracketSelected')) {
    drawSelectionHandles(state.context.selectedElement, stavePositions, twoDContext)
  }
  
  // Draw hover highlight
  if (state.value.matches('bracketsMode') && state.context.hoveredElement) {
    drawStaveHighlight(state.context.hoveredElement, twoDContext)
  }
  
  // ... existing debug overlay ...
}
```

### Bracket Rendering with Handles

```javascript
const drawGroupConnectors = (staveInstances, stavePositions, vexContext, ctx2d) => {
  if (groups.value.length === 0) return
  
  // Sort groups by nesting depth (outer groups first)
  const sortedGroups = [...groups.value].sort((a, b) => {
    const aSpan = a.endStaffIndex - a.startStaffIndex
    const bSpan = b.endStaffIndex - b.startStaffIndex
    return bSpan - aSpan // Larger spans first (outer brackets)
  })
  
  // Calculate horizontal offset for each group based on nesting
  const groupOffsets = calculateGroupOffsets(sortedGroups)
  
  sortedGroups.forEach((group, i) => {
    const { startStaffIndex, endStaffIndex, connectorType, id } = group
    
    if (startStaffIndex >= staveInstances.length || endStaffIndex >= staveInstances.length) {
      return
    }
    
    const topStave = staveInstances[startStaffIndex]
    const bottomStave = staveInstances[endStaffIndex]
    const offset = groupOffsets[id] || 0
    
    // Draw VexFlow connector
    const connector = new StaveConnector(topStave, bottomStave)
    connector.setType(getVexFlowConnectorType(connectorType))
    connector.setXShift(-offset) // Move left for nested brackets
    connector.setContext(vexContext).draw()
    
    // Register bracket for hit detection
    const bracketX = topStave.getX() - offset - 10
    const topY = stavePositions[startStaffIndex].staveTop
    const bottomY = stavePositions[endStaffIndex].staveBottom
    
    registerElement({
      type: ELEMENT_TYPES.BRACKET,
      id,
      group,
      bounds: {
        lineX: bracketX,
        lineTop: topY,
        lineBottom: bottomY
      }
    })
    
    // Draw group name if enabled
    if (group.showGroupName && group.name) {
      drawGroupName(group, topY, bottomY, bracketX, ctx2d)
    }
  })
}

/**
 * Calculate horizontal offsets to prevent bracket overlap
 * Inner brackets get more offset (further left)
 */
const calculateGroupOffsets = (sortedGroups) => {
  const offsets = {}
  const BRACKET_SPACING = 20 // pixels between nested brackets
  
  sortedGroups.forEach((group, index) => {
    // Find how many brackets this one nests inside
    let nestingLevel = 0
    sortedGroups.slice(0, index).forEach(outerGroup => {
      if (group.startStaffIndex >= outerGroup.startStaffIndex &&
          group.endStaffIndex <= outerGroup.endStaffIndex) {
        nestingLevel++
      }
    })
    offsets[group.id] = nestingLevel * BRACKET_SPACING
  })
  
  return offsets
}
```

### Selection Handles

```javascript
const drawSelectionHandles = (bracket, stavePositions, ctx2d) => {
  if (!bracket || !bracket.bounds) return
  
  const { lineX, lineTop, lineBottom } = bracket.bounds
  const HANDLE_RADIUS = 8
  
  // Top handle
  ctx2d.fillStyle = '#3b82f6' // blue-500
  ctx2d.beginPath()
  ctx2d.arc(lineX, lineTop, HANDLE_RADIUS, 0, Math.PI * 2)
  ctx2d.fill()
  
  registerElement({
    type: ELEMENT_TYPES.HANDLE,
    handleType: 'TOP',
    bracketId: bracket.id,
    center: { x: lineX, y: lineTop },
    radius: HANDLE_RADIUS
  })
  
  // Bottom handle
  ctx2d.beginPath()
  ctx2d.arc(lineX, lineBottom, HANDLE_RADIUS, 0, Math.PI * 2)
  ctx2d.fill()
  
  registerElement({
    type: ELEMENT_TYPES.HANDLE,
    handleType: 'BOTTOM',
    bracketId: bracket.id,
    center: { x: lineX, y: lineBottom },
    radius: HANDLE_RADIUS
  })
}

const drawStaveHighlight = (stave, ctx2d) => {
  if (!stave || !stave.bounds) return
  
  ctx2d.fillStyle = 'rgba(59, 130, 246, 0.15)' // blue with transparency
  ctx2d.fillRect(
    stave.bounds.x,
    stave.bounds.y,
    stave.bounds.width,
    stave.bounds.height
  )
}
```

---

## Part 6: Multi-Level Nesting (4-5 Levels)

### Data Model for Nested Groups

```javascript
/**
 * StaffGroup with optional parent reference
 * Nesting is implicit - groups that contain other groups are parents
 */
const createGroupDefinition = (startIndex, endIndex, connectorType = 'BRACKET') => ({
  id: `group-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  name: '',
  abbreviation: '',
  connectorType, // 'BRACKET' | 'BRACE' | 'SINGLE' | 'DOUBLE'
  startStaffIndex: Math.min(startIndex, endIndex),
  endStaffIndex: Math.max(startIndex, endIndex),
  showGroupName: true,
  // Spacing for this group (future Phase 2)
  customSpacing: null // { before: number, after: number } or null for default
})
```

### Nesting Detection

```javascript
/**
 * Determine nesting relationships between groups
 * A group is "inside" another if its range is fully contained
 */
const getGroupNestingLevel = (group, allGroups) => {
  let level = 0
  allGroups.forEach(other => {
    if (other.id === group.id) return
    // Is this group fully inside 'other'?
    if (group.startStaffIndex >= other.startStaffIndex &&
        group.endStaffIndex <= other.endStaffIndex) {
      level++
    }
  })
  return level
}

/**
 * Maximum nesting depth allowed
 */
const MAX_NESTING_DEPTH = 5

/**
 * Check if adding a group would exceed max nesting
 */
const wouldExceedNesting = (newGroup, existingGroups) => {
  const level = getGroupNestingLevel(newGroup, existingGroups)
  return level >= MAX_NESTING_DEPTH
}
```

---

## Part 7: File Structure

```
src/
├── App.vue                      # Main component
├── components/
│   ├── ConfigSidebar.vue        # [NEW] Extracted from App.vue
│   ├── BracketsSidebar.vue      # [NEW] Brackets mode UI
│   └── TextSidebar.vue          # [FUTURE] Text mode UI
├── composables/
│   ├── useAppMode.js            # [NEW] Mode switching
│   ├── useHitDetection.js       # [NEW] Element registry
│   ├── useCanvasEvents.js       # [NEW] Mouse/touch handling
│   └── useGroups.js             # [NEW] Group state management
├── machines/
│   └── interactionMachine.js    # [NEW] XState machine
├── utils/
│   └── geometry.js              # [NEW] Geometry utilities
└── js/
    └── paperUtils.js            # [EXISTING] Paper calculations
```

---

## Implementation Phases

### Phase 0.0: Testing Infrastructure ✅ COMPLETE [30 min]
1. ✅ Installed `vitest`, `@vue/test-utils`, `happy-dom`
2. ✅ Created `vitest.config.js` for Vue testing
3. ✅ Created `src/utils/geometry.js` with 7 utility functions
4. ✅ Created `src/utils/geometry.spec.js` with 28 tests
5. ✅ All tests passing

### Phase 0.1: XState Setup [2 hours]
1. Install `xstate` and `@xstate/vue`
2. Create `interactionMachine.js` with basic states
3. Integrate with App.vue using `useMachine()`
4. Test state transitions in console

### Phase 0.2: Mode-Based Sidebar [2 hours]
1. Extract current sidebar to `ConfigSidebar.vue`
2. Create `BracketsSidebar.vue` with placeholder content
3. Implement mode switching with `useAppMode.js`
4. Add "Enter Brackets Mode" button to ConfigSidebar
5. Add "Exit" button to BracketsSidebar

### Phase 0.3: Geometry & Hit Detection [2 hours]
1. Create `geometry.js` with utility functions
2. Create `useHitDetection.js` with element registry
3. Register staves during `drawStaves()`
4. Test hit detection with console logging

### Phase 0.4: Canvas Events [3 hours]
1. Create `useCanvasEvents.js`
2. Connect events to XState `send()`
3. Implement hover highlighting
4. Implement touch support
5. Test on mobile device/emulator

### Phase 0.5: Bracket Placement [3 hours]
1. Implement click-to-start bracket creation
2. Implement bracket preview during selection
3. Implement click-to-complete bracket
4. Store created brackets in groups array
5. Render brackets with VexFlow StaveConnector

### Phase 0.6: Bracket Handles [3 hours]
1. Draw selection handles on selected bracket
2. Implement handle drag detection
3. Update bracket bounds during drag
4. Snap to stave positions

### Phase 0.7: Multi-Level Nesting [2 hours]
1. Implement nesting level calculation
2. Calculate horizontal offsets for nested brackets
3. Render 4-5 levels of nesting
4. Test complex orchestral layouts

**Total Estimated Time: ~17 hours**

---

## Verification Plan

### Unit Tests (vitest)

Since the project has **no existing test suite**, we will create one:

```bash
# Install vitest
npm install -D vitest @vue/test-utils happy-dom
```

**Test Files to Create:**

1. `src/utils/__tests__/geometry.spec.js`
   - Test `isPointInRect()`, `isPointInCircle()`, `doRangesOverlap()`
   - These are pure functions, easy to test

2. `src/composables/__tests__/useHitDetection.spec.js`
   - Test `registerElement()`, `findElementAt()`, `clearRegistry()`

3. `src/machines/__tests__/interactionMachine.spec.js`
   - Test state transitions
   - Verify impossible states are prevented

**Run Tests:**
```bash
npm run test        # Run once
npm run test:watch  # Watch mode
```

### Manual Testing Checklist

Since visual verification is critical for canvas rendering:

| Test | Steps | Expected Result |
|------|-------|-----------------|
| **Mode Switch** | Click "Add Brackets" in sidebar | Sidebar changes to Brackets Mode |
| **Exit Mode** | Click "Exit" in Brackets sidebar | Returns to Config sidebar |
| **Hover Highlight** | In Brackets mode, hover over stave | Stave shows blue highlight |
| **Create Bracket** | Click stave 1, click stave 3 | Bracket appears connecting staves 1-3 |
| **Select Bracket** | Click on bracket | Blue handles appear at top/bottom |
| **Resize Bracket** | Drag handle to stave 5 | Bracket extends to stave 5 |
| **Delete Bracket** | Select bracket, press Delete | Bracket removed |
| **Touch Create** | On mobile, tap stave 1, tap stave 3 | Bracket created |
| **Nested Brackets** | Create bracket 1-5, then 2-4 | Inner bracket offset left |

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| XState learning curve | Start with simple states, add complexity gradually |
| Touch coordinates wrong | Test on actual devices early, not just emulator |
| VexFlow connector positioning | Use debug overlay to visualize bounds |
| Performance with many brackets | Limit to 20 groups initially, optimize if needed |
| State machine complexity | Use XState visualizer to debug |

---

## Success Criteria

1. ✅ XState manages all interaction states
2. ✅ Mode-based sidebars swap correctly
3. ✅ Staves highlight on hover in Brackets mode
4. ✅ Click-to-create brackets works
5. ✅ Handles allow resizing brackets
6. ✅ 4-5 levels of nesting render correctly
7. ✅ Touch support works on tablets
8. ✅ Unit tests pass for geometry utilities
9. ✅ No console errors during normal operation
