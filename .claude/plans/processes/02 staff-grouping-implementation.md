# Staff Grouping Feature - Implementation Plan

## Executive Summary

This document outlines a comprehensive implementation plan for **Feature 1: Staff Grouping** as specified in `02 advanced-staff-features-plan.md`. Staff grouping enables the visual connection of multiple staves using brackets and braces—essential for orchestral, chamber music, and piano/keyboard layouts.

**Key Findings:**
- ✅ VexFlow **natively supports** staff grouping via the `StaveConnector` class
- ✅ 11 connector types available (BRACKET, BRACE, SINGLE, DOUBLE, etc.)
- ✅ Current `staves` array can be extended to support grouping metadata
- ⚠️ Nested groups add architectural complexity—recommend flat groups for Phase 1

---

## Research Summary

### VexFlow StaveConnector API

VexFlow provides the `StaveConnector` class to visually connect multiple staves:

```javascript
import { StaveConnector } from 'vexflow'

// Create a connector between two staves
const connector = new StaveConnector(topStave, bottomStave)
connector.setType(StaveConnector.type.BRACKET)
connector.setContext(context).draw()
```

### Available Connector Types

| Type | Visual | Typical Use Case |
|------|--------|------------------|
| `BRACKET` | `[` | Orchestral sections (strings, winds, brass) |
| `BRACE` | `{` | Piano/keyboard, harp, grand staff |
| `SINGLE_LEFT` | `│` | Simple grouping, left side |
| `SINGLE_RIGHT` | `│` | Right side connection |
| `DOUBLE` | `║` | Double line connector |
| `BOLD_DOUBLE_LEFT` | `▐│` | Bold double, left |
| `BOLD_DOUBLE_RIGHT` | `│▌` | Bold double, right |
| `THIN_DOUBLE_LEFT` | `││` | Thin double, left |
| `THIN_DOUBLE_RIGHT` | `││` | Thin double, right |
| `SINGLE` | `│` | Simple single line |
| `NONE` | ` ` | No visual connection |

**Conclusion:** VexFlow has everything needed for visual grouping. No custom canvas drawing required.

---

## Architecture Analysis

### Current State

```javascript
// Current data structure (App.vue)
const staves = ref([
  { id: 'staff-0', fullName: 'Violin I', abbreviation: 'Vl. I', ... },
  { id: 'staff-1', fullName: 'Violin II', abbreviation: 'Vl. II', ... },
  // ...
])
```

- Staves are a flat array
- Each staff has individual metadata (name, abbreviation, etc.)
- No concept of grouping or relationships between staves

### Required Changes

We need to add a **separate groups data structure** that references staves by ID or index:

```javascript
// New data structure for groups
const groups = ref([
  {
    id: 'group-1',
    name: 'Strings',           // Group name (optional, shown on first system)
    abbreviation: 'Str.',      // Group abbreviation
    connectorType: 'BRACKET',  // VexFlow StaveConnector type
    startStaffIndex: 0,        // First staff in group (0-indexed)
    endStaffIndex: 3,          // Last staff in group (inclusive)
    showGroupName: true,       // Whether to display group label
  },
  {
    id: 'group-2',
    name: 'Woodwinds',
    abbreviation: 'WW',
    connectorType: 'BRACKET',
    startStaffIndex: 4,
    endStaffIndex: 7,
  },
  // ...
])
```

**Design Decision: Reference by Index, Not ID**

Using indices (0, 1, 2...) instead of staff IDs offers:
- Simpler UI: drag-and-drop reordering updates indices automatically
- Clearer semantics: "staves 0-3" is unambiguous
- VexFlow compatibility: draws staves by position anyway

**Tradeoff:** If staves are reordered, groups need index recalculation. This is handled by watchers.

---

## Feature Requirements Analysis

### ✅ Implementable in Phase 1

1. **Group Definition**
   - [x] Define groups with start/end staff indices
   - [x] Groups can overlap (same staff in multiple groups) - but discouraged
   - [x] Groups can be created, edited, deleted via UI

2. **Visual Representation**
   - [x] Draw StaveConnector between grouped staves
   - [x] Support BRACKET, BRACE, and SINGLE line types
   - [x] Connector extends from top of first staff to bottom of last

3. **Group Names**
   - [x] Groups have `name` and `abbreviation` fields
   - [x] Names render similarly to instrument names (left of bracket)
   - [x] Respects `nameDisplayMode` (full/abbreviated)

### ⚠️ Deferred to Future Phases

1. **Nested Groups**
   - Complex UI/UX for defining hierarchy
   - Requires recursive rendering logic
   - Recommend: Start with flat groups, add nesting later

2. **Inter-Group Spacing**
   - Groups having different spacing than ungrouped staves
   - Requires modifying `calculateStaffConfig()` significantly
   - Recommend: Even spacing first, custom per-group spacing later

3. **Drag-and-Drop Reordering**
   - Reordering staves within groups
   - Moving staves between groups
   - Recommend: Start with simple index-based assignment

---

## Data Model

### Group Definition Object

```javascript
/**
 * @typedef {Object} StaffGroup
 * @property {string} id - Unique identifier (e.g., 'group-1')
 * @property {string} name - Full group name (e.g., 'Woodwinds')
 * @property {string} abbreviation - Short name (e.g., 'WW')
 * @property {'BRACKET'|'BRACE'|'SINGLE'} connectorType - Visual connector style
 * @property {number} startStaffIndex - First staff index (0-based, inclusive)
 * @property {number} endStaffIndex - Last staff index (0-based, inclusive)
 * @property {boolean} showGroupName - Whether to display the group label
 */
```

### State Variables to Add

```javascript
// ============================================================================
// STAFF GROUPING FEATURE
// ============================================================================

// Groups array
const groups = ref([])

// UI accordion state for grouping section
const groupingAccordionOpen = ref(false)

// Connector type options for UI dropdown
const CONNECTOR_TYPES = Object.freeze([
  { value: 'BRACKET', label: 'Bracket [' },
  { value: 'BRACE', label: 'Brace {' },
  { value: 'SINGLE', label: 'Single Line │' },
])
```

### Helper Functions

```javascript
/**
 * Create a new empty group definition
 */
const createGroupDefinition = (id, startIndex = 0, endIndex = 0) => ({
  id: `group-${Date.now()}`,
  name: '',
  abbreviation: '',
  connectorType: 'BRACKET',
  startStaffIndex: startIndex,
  endStaffIndex: Math.max(startIndex, endIndex),
  showGroupName: true,
})

/**
 * Validate groups array - ensure indices are in bounds
 * Called when staffCount changes
 */
const validateGroups = (groups, staffCount) => {
  return groups.filter(g => {
    // Remove groups that reference out-of-bounds staves
    return g.startStaffIndex < staffCount && g.endStaffIndex < staffCount
  }).map(g => ({
    ...g,
    // Clamp indices to valid range
    startStaffIndex: Math.min(g.startStaffIndex, staffCount - 1),
    endStaffIndex: Math.min(g.endStaffIndex, staffCount - 1),
  }))
}
```

---

## UI Design

### Sidebar Accordion Structure

```
┌─────────────────────────────────────────┐
│ Configuration                            │
├─────────────────────────────────────────┤
│ ► Page Settings                          │
│ ► Staves                                 │
│ ► Instrument Names                       │
│ ▼ Staff Grouping                         │
│   ┌─────────────────────────────────────┐│
│   │ [+ Add Group]                       ││
│   │                                     ││
│   │ ┌─ Group 1 ────────────────────────┐││
│   │ │ Name:   [Strings          ] [x] │││
│   │ │ Abbr:   [Str.             ]     │││
│   │ │ Type:   [Bracket ▼]             │││
│   │ │ Staves: [1 ▼] to [4 ▼]          │││
│   │ │ Show name: [●]                   │││
│   │ │ [Delete Group]                   │││
│   │ └──────────────────────────────────┘││
│   │                                     ││
│   │ ┌─ Group 2 ────────────────────────┐││
│   │ │ ...                              │││
│   │ └──────────────────────────────────┘││
│   └─────────────────────────────────────┘│
└─────────────────────────────────────────┘
```

### UI Components Needed

1. **Grouping Accordion** - Collapsible section containing all group controls
2. **Add Group Button** - Creates new group with defaults
3. **Group Card** - Card for each group with:
   - Name input (text)
   - Abbreviation input (text)
   - Connector type dropdown (BRACKET/BRACE/SINGLE)
   - Start staff dropdown (1 to staffCount)
   - End staff dropdown (startStaff to staffCount)
   - Show name toggle
   - Delete button

### Visual Feedback

- Groups with invalid ranges (start > end) show warning indicator
- Overlapping groups show info text (allowed but discouraged)
- Empty name groups still render bracket (just no label)

---

## Rendering Implementation

### Updated drawStaves() Function

```javascript
const drawStaves = () => {
  // ... existing code ...

  // Store stave references for connectors
  const staveInstances = []
  
  for (let index = 0; index < config.staffCount; index += 1) {
    const y = config.marginTop + config.topSpacing + index * (config.fullStaffHeight + config.staffGap)
    
    const stave = new Stave(effectiveMarginLeft, y, effectiveStaffWidth, {
      spacingBetweenLinesPx: spatiumValue.value,
      spaceAboveStaffLn: config.spaceAboveLn,
      spaceBelowStaffLn: config.spaceBelowLn
    })
    
    // ... barline and name rendering ...
    
    stave.setContext(context).draw()
    staveInstances.push(stave) // Store reference for connectors
  }
  
  // STEP: Draw group connectors AFTER all staves are drawn
  drawGroupConnectors(staveInstances, context, twoDContext)
  
  // ... debug overlay ...
}

/**
 * Draw connectors for all defined groups
 */
const drawGroupConnectors = (staveInstances, vexContext, ctx2d) => {
  if (groups.value.length === 0) return
  
  for (const group of groups.value) {
    const { startStaffIndex, endStaffIndex, connectorType } = group
    
    // Validate indices
    if (startStaffIndex >= staveInstances.length || 
        endStaffIndex >= staveInstances.length ||
        startStaffIndex > endStaffIndex) {
      continue // Skip invalid groups
    }
    
    const topStave = staveInstances[startStaffIndex]
    const bottomStave = staveInstances[endStaffIndex]
    
    // Create and draw connector
    const connector = new StaveConnector(topStave, bottomStave)
    connector.setType(getVexFlowConnectorType(connectorType))
    connector.setContext(vexContext).draw()
    
    // Draw group name if enabled
    if (group.showGroupName && (group.name || group.abbreviation)) {
      drawGroupName(group, topStave, bottomStave, ctx2d)
    }
  }
}

/**
 * Map our connector type string to VexFlow's enum
 */
const getVexFlowConnectorType = (typeString) => {
  const typeMap = {
    'BRACKET': StaveConnector.type.BRACKET,
    'BRACE': StaveConnector.type.BRACE,
    'SINGLE': StaveConnector.type.SINGLE_LEFT,
    'DOUBLE': StaveConnector.type.DOUBLE,
  }
  return typeMap[typeString] || StaveConnector.type.BRACKET
}

/**
 * Draw the group name to the left of the bracket
 */
const drawGroupName = (group, topStave, bottomStave, ctx2d) => {
  const displayMode = nameDisplayMode.value
  const displayName = displayMode === 'abbreviated' 
    ? group.abbreviation 
    : group.name
    
  if (!displayName || displayName.trim() === '') return
  
  // Calculate vertical center between top and bottom staves
  const topY = topStave.getYForLine(0)
  const bottomY = bottomStave.getYForLine(4)
  const centerY = (topY + bottomY) / 2
  
  // Position to the left of the bracket
  // Bracket is drawn at topStave.getX() - some offset
  const bracketOffset = 15 // Approximate bracket width
  const textX = topStave.getX() - bracketOffset - (nameDistanceSpatium.value * spatiumValue.value)
  
  // Use same font settings as instrument names
  const fontString = `${nameFontStyle.value} ${nameFontWeight.value} ${nameFontSize.value}px ${nameFontFamily.value}`
  ctx2d.font = fontString
  ctx2d.fillStyle = '#000000'
  ctx2d.textAlign = 'right'
  ctx2d.textBaseline = 'middle'
  ctx2d.fillText(displayName, textX, centerY)
}
```

### Required Imports

```javascript
import { Renderer, Stave, Barline, StaveConnector } from 'vexflow'
```

---

## Edge Cases & Considerations

### 1. Staff Count Changes

**Problem:** User reduces staffCount from 10 to 4, but a group references staves 7-9.

**Solution:** Watch `staffCount` and call `validateGroups()` to clamp/remove invalid groups:

```javascript
watch(staffCount, (newCount) => {
  groups.value = validateGroups(groups.value, newCount)
})
```

### 2. Group Spanning Single Staff

**Problem:** User sets start=2, end=2 (single staff group).

**Decision:** This is valid. A bracket around one staff is rare but allowed.

### 3. Overlapping Groups

**Problem:** Group A: staves 0-4, Group B: staves 3-6 (overlaps on 3-4).

**Decision:** Allow but show warning. Multiple brackets can overlay. User can manage complexity.

### 4. Bracket + Brace Combinations

**Problem:** Orchestral scores have section brackets AND piano braces.

**Solution:** Multiple groups with different connector types render independently. A piano grand staff (brace) can exist within a keyboard section (bracket).

### 5. Group Name Indent

**Problem:** Group names and instrument names compete for left margin space.

**Solution:** 
- Calculate maximum width of BOTH group names and instrument names
- Use the larger value for auto-indent
- Group names render further left than instrument names

```javascript
const calculateTotalNameIndent = (ctx, displayMode) => {
  const instrumentIndent = calculateNameIndent(ctx, displayMode)
  const groupIndent = calculateGroupNameIndent(ctx, displayMode)
  return Math.max(instrumentIndent, groupIndent)
}
```

### 6. Print Rendering

**Consideration:** Connectors must appear in print output.

**Non-issue:** VexFlow draws connectors on the same canvas context. They will automatically be included in print.

---

## Implementation Phases

### Phase 1: Core Grouping (This Implementation)

**Scope:**
1. [x] Data model for groups
2. [x] UI for creating/editing groups
3. [x] StaveConnector rendering
4. [x] Group name rendering
5. [x] Staff count sync (validation)
6. [x] Watch for reactive updates

**Estimated Time:** 4-5 hours

### Phase 2: Enhanced UX (Future)

**Scope:**
- Drag-and-drop staff reordering
- Visual group preview in sidebar
- Undo/redo for group operations
- Group templates (String Quartet, Piano, etc.)

### Phase 3: Nested Groups (Future)

**Scope:**
- Parent-child group relationships
- Hierarchical bracket rendering
- Complex orchestral layouts

---

## Implementation Steps

### Step 1: Data Model & State [30 min]

1. Add `StaveConnector` to VexFlow imports
2. Create `groups` ref array
3. Add `groupingAccordionOpen` state
4. Create `CONNECTOR_TYPES` constant
5. Implement `createGroupDefinition()` helper
6. Implement `validateGroups()` helper

### Step 2: Watchers & Reactivity [20 min]

1. Add `groups` to the main watch array for re-rendering
2. Add watcher for `staffCount` to validate groups
3. Add watcher for `groupingAccordionOpen` (optional, for nesting behavior)

### Step 3: Rendering Logic [45 min]

1. Create `getVexFlowConnectorType()` helper
2. Create `drawGroupConnectors()` function
3. Create `drawGroupName()` function
4. Update `drawStaves()` to store stave instances
5. Call `drawGroupConnectors()` after staff rendering
6. Update `calculateNameIndent()` to consider group names

### Step 4: UI Implementation [1.5 hr]

1. Add "Staff Grouping" accordion to sidebar (after Instrument Names)
2. Create "Add Group" button
3. Create group card component structure:
   - Name input
   - Abbreviation input
   - Connector type dropdown
   - Start/end staff dropdowns
   - Show name toggle
   - Delete button
4. Style using existing accordion/card patterns
5. Add validation visual feedback (invalid ranges)

### Step 5: Integration Testing [45 min]

1. Test adding single group
2. Test adding multiple groups
3. Test group deletion
4. Test staff count reduction (group validation)
5. Test different connector types
6. Test group names with display modes
7. Test print output includes connectors

### Step 6: Polish & Edge Cases [30 min]

1. Ensure no JS errors with empty groups array
2. Test overlapping groups visual
3. Add console logging for debug mode
4. Update debug overlay to show group boundaries (optional)

---

## Verification Plan

### Manual Testing (Primary Method)

Since this project does not have an existing test suite, all verification will be done manually via the browser.

**Prerequisites:**
1. Run `npm run dev` (or `pnpm dev`) to start the Vite dev server
2. Open `http://localhost:5173` in the browser

**Test Cases:**

#### TC1: Basic Group Creation
1. Open the sidebar (click hamburger button)
2. Expand "Staff Grouping" accordion
3. Click "Add Group"
4. Verify a new group card appears with default values
5. Set connector type to "Bracket"
6. Set staves from 1 to 3
7. Verify bracket appears on canvas connecting staves 1-3

#### TC2: Group Name Display
1. Create a group as in TC1
2. Enter "Woodwinds" as name and "WW" as abbreviation
3. Verify name appears to the left of the bracket
4. Toggle display mode to "Abbreviated"
5. Verify "WW" now displays instead of "Woodwinds"

#### TC3: Brace Connector (Piano)
1. Add a new group
2. Set connector type to "Brace"
3. Set staves from 1 to 2 (grand staff)
4. Verify curly brace `{` appears connecting the two staves

#### TC4: Staff Count Reduction
1. Create a group spanning staves 8-10
2. Reduce total staves from 10 to 6
3. Verify the group is either removed or clamped to valid range
4. No JavaScript errors in console

#### TC5: Multiple Groups
1. Create Group A: staves 1-4, type Bracket, name "Strings"
2. Create Group B: staves 5-7, type Bracket, name "Woodwinds"
3. Create Group C: staves 8-9, type Brace, name "Piano"
4. Verify all three connectors render correctly
5. Verify all names display

#### TC6: Print Verification
1. Create at least one group with a visible connector
2. Click Print button (or Cmd+P)
3. In print preview, verify connectors and group names are visible
4. Cancel print (no need to actually print)

#### TC7: Empty State
1. Ensure no groups are defined
2. Verify canvas renders normally without errors
3. Expand Staff Grouping accordion
4. Verify "Add Group" button is visible

### Error Monitoring

During all tests, keep the browser Developer Tools Console open:
- No JavaScript errors should appear
- Console warnings about invalid groups are acceptable during edge case testing

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| StaveConnector positioning incorrect | Medium | Medium | Test with debug overlay; adjust positioning by trial and error |
| Performance with many groups | Low | Low | Most scores have <10 groups; VexFlow handles this well |
| UI complexity overwhelming | Medium | Medium | Start simple; single accordion with cards; enhance later |
| Bracket overlaps instrument names | Medium | High | Ensure proper indent calculation considers both |
| VexFlow version compatibility | Low | High | Currently using VexFlow 5.0; StaveConnector API is stable |

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/App.vue` | Add groups state, UI accordion, rendering logic |
| `src/js/paperUtils.js` | No changes needed (grouping is visual, not layout) |
| `Knowledgebase.md` | Add StaveConnector documentation (optional) |
| `FEATURES.md` | Update with Staff Grouping progress |
| `CHANGELOG.md` | Add entry for grouping feature |

---

## Dependencies on Other Features

### Blocked By
- **Instrument Names (Feature 2)** ✅ COMPLETED
  - Group names use same font settings
  - Auto-indent must consider both

### Blocks
- **First Staff/Group Handling (Feature 3)** - Partially
  - First system indent should account for group brackets
  - Title area needs to know about group structure

---

## Success Criteria

1. ✅ User can create, edit, and delete groups via sidebar UI
2. ✅ Groups render with correct connector type (BRACKET, BRACE, SINGLE)
3. ✅ Group names display to the left of connectors
4. ✅ Names respect display mode (full/abbreviated)
5. ✅ Reducing staff count removes or adjusts invalid groups
6. ✅ Multiple groups render without interference
7. ✅ Connectors and names appear in print output
8. ✅ No JavaScript errors during normal operation

---

## Appendix: VexFlow Import Reference

```javascript
// Current imports
import { Renderer, Stave, Barline, StaveModifier } from 'vexflow'

// After grouping implementation
import { Renderer, Stave, Barline, StaveModifier, StaveConnector } from 'vexflow'
```

---

## Appendix: Honest Assessment

### What IS Possible ✅

- Basic flat grouping with brackets and braces
- Group names (full and abbreviated)
- Multiple independent groups
- All VexFlow connector types
- Print output includes all connectors

### What Requires More Work ⚠️

- **Nested groups**: Requires complex recursive rendering and UI
- **Custom spacing per group**: Requires significant changes to `calculateStaffConfig()`
- **Drag-and-drop reordering**: Requires sortable library integration
- **Group templates**: Nice-to-have, adds UI complexity

### What Is NOT Possible ❌

- Dynamically resizing brackets based on staff content (VexFlow doesn't support this)
- Smooth animations for group changes (canvas redraws are discrete)
- Per-group fonts (would require significant refactoring)

---

**Ready for Phase 1 Implementation**

This plan provides a complete roadmap for implementing basic staff grouping. The feature is fully achievable with VexFlow's native `StaveConnector` API and follows patterns established by the Instrument Names feature.
