# VexFlow Knowledge Base

## Critical Findings: Staff Line Spacing (Spatium)

### The Problem
When implementing staff line spacing controls in VexFlow 5.0, the `spacing_between_lines_px` option appeared to be completely ignored, even though it was being passed correctly to the Stave constructor.

### The Root Cause
**VexFlow uses camelCase property names in TypeScript, but documentation shows snake_case examples.**

The confusion arose from:
1. VexFlow's older documentation and examples use `spacing_between_lines_px` (snake_case)
2. VexFlow 5.0's TypeScript source code uses `spacingBetweenLinesPx` (camelCase)
3. JavaScript's spread operator silently accepts any property name without error
4. The wrong property was added as a new field instead of overriding the default

### The Solution
```javascript
// ❌ WRONG - Does not work
const stave = new Stave(x, y, width, {
  spacing_between_lines_px: 15  // Ignored!
});

// ✅ CORRECT - Works perfectly
const stave = new Stave(x, y, width, {
  spacingBetweenLinesPx: 15  // Overrides default
});
```

### Source Code Evidence
From `vexflow/src/stave.ts` constructor:
```typescript
this.options = {
  verticalBarWidth: 10,
  numLines: 5,
  leftBar: true,
  rightBar: true,
  spacingBetweenLinesPx: Tables.STAVE_LINE_DISTANCE,  // camelCase!
  spaceAboveStaffLn: 4,
  spaceBelowStaffLn: 4,
  topTextPosition: 1,
  bottomTextPosition: 4,
  lineConfig: [],
  ...options,  // User options spread here
};
```

### How VexFlow Draws Staff Lines

1. **The `draw()` method** loops through each line:
   ```typescript
   for (let line = 0; line < numLines; line++) {
     y = this.getYForLine(line);
     if (this.options.lineConfig[line].visible) {
       ctx.beginPath();
       ctx.moveTo(x, y);
       ctx.lineTo(x + width, y);
       ctx.stroke();
     }
   }
   ```

2. **The `getYForLine()` method** calculates vertical position:
   ```typescript
   getYForLine(line: number): number {
     const spacing = this.options.spacingBetweenLinesPx;  // Uses camelCase!
     const headroom = this.options.spaceAboveStaffLn;
     return this.y + line * spacing + headroom * spacing;
   }
   ```

3. **Staff height calculation**:
   ```typescript
   height = (numLines + spaceAboveStaffLn) * spacingBetweenLinesPx
   ```
   - With defaults: (5 + 4) × 10 = 90 pixels
   - With spatium=20: (5 + 4) × 20 = 180 pixels

## VexFlow 5.0 Import Patterns

### Correct Import (ES Modules)
```javascript
import { Renderer, Stave, Barline } from 'vexflow';
```

### What NOT to do
```javascript
// ❌ Default import may not work properly in v5
import VexFlow from 'vexflow';
```

### Named Exports Available
- `Renderer` - Canvas/SVG renderer
- `Stave` - Staff/stave class
- `Barline` - Barline modifier with types
- `StaveNote`, `Voice`, `Formatter` - Note and layout classes
- Many more (see `vexflow/build/esm/src/index.js`)

## Common VexFlow Options (Correct Property Names)

### Stave Options
```javascript
{
  verticalBarWidth: 10,           // Width of bar end-markers
  numLines: 5,                     // Number of staff lines
  leftBar: true,                   // Draw left vertical bar
  rightBar: true,                  // Draw right vertical bar
  spacingBetweenLinesPx: 10,      // ✅ camelCase! Pixels between lines (spatium)
  spaceAboveStaffLn: 4,           // Staff lines of space above (headroom)
  spaceBelowStaffLn: 4,           // Staff lines of space below (footroom)
  topTextPosition: 1,             // Position for top text
  bottomTextPosition: 4,          // Position for bottom text
  lineConfig: []                  // Array of line visibility configs
}
```

### Staff Padding Options (spaceAboveStaffLn / spaceBelowStaffLn)

VexFlow reserves "padding" space above and below each staff for musical elements that extend beyond the 5 staff lines. These are measured in **line-units** (multiples of `spacingBetweenLinesPx`).

#### What They're For

**spaceAboveStaffLn (default: 4):**
- Ledger lines above the staff (high notes)
- Upward note stems
- Articulations above notes (accents, staccato)
- Slurs and ties arcing over the staff
- Dynamics and tempo markings above

**spaceBelowStaffLn (default: 4):**
- Ledger lines below the staff (low notes)
- Downward note stems
- Lyrics under the staff
- Articulations below notes
- Dynamics placed below

#### How They Affect Staff Height

```
Full Staff Height = (4 + spaceAboveLn + spaceBelowLn) × spatium

With defaults (spatium=10, above=4, below=4):
Full Height = (4 + 4 + 4) × 10 = 120 pixels
```

#### Visual Diagram

```
Position (y) passed to VexFlow Stave constructor
     │
     ▼
     ├─────────────────────────────── (y + 0)      ┐
     │  spaceAboveStaffLn × spatium                │ Headroom (40px default)
     │  Reserved for ledger lines, stems, etc.    │
     ├─────────────────────────────── (y + 40px)  ─┤ ← Top line (line 0)
     │  spatium                                    │
     ├─────────────────────────────── (y + 50px)   │
     │  spatium                                    │ The 5 visible
     ├─────────────────────────────── (y + 60px)   │ staff lines
     │  spatium                                    │ (4 × spatium = 40px)
     ├─────────────────────────────── (y + 70px)   │
     │  spatium                                    │
     ├─────────────────────────────── (y + 80px)  ─┤ ← Bottom line (line 4)
     │  spaceBelowStaffLn × spatium                │ Footroom (40px default)
     │  Reserved for ledger lines, lyrics         │
     └─────────────────────────────── (y + 120px) ┘
```

#### Setting Custom Values

```javascript
// Reduce headroom (tighter spacing above)
const stave = new Stave(x, y, width, {
  spacingBetweenLinesPx: 10,
  spaceAboveStaffLn: 2,  // Reduced from 4
  spaceBelowStaffLn: 4
});

// Increase footroom (more space for lyrics)
const stave = new Stave(x, y, width, {
  spacingBetweenLinesPx: 10,
  spaceAboveStaffLn: 4,
  spaceBelowStaffLn: 6  // Increased from 4
});

// Minimal padding (dense staff paper, no notes)
const stave = new Stave(x, y, width, {
  spacingBetweenLinesPx: 10,
  spaceAboveStaffLn: 0,  // No headroom
  spaceBelowStaffLn: 0   // No footroom
});
```


## Barline Control

### Setting Barline Types
```javascript
import { Barline, BarlineType } from 'vexflow';

// Show barlines (default)
stave.setBegBarType(BarlineType.SINGLE);
stave.setEndBarType(BarlineType.SINGLE);

// Hide barlines
stave.setBegBarType(BarlineType.NONE);
stave.setEndBarType(BarlineType.NONE);
```

### Available Barline Types
- `BarlineType.SINGLE` - Single vertical line
- `BarlineType.DOUBLE` - Double vertical lines
- `BarlineType.END` - Final barline (thin + thick)
- `BarlineType.REPEAT_BEGIN` - Repeat start
- `BarlineType.REPEAT_END` - Repeat end
- `BarlineType.REPEAT_BOTH` - Both repeat signs
- `BarlineType.NONE` - No barline

## Debugging Tips

### 1. Check Option Names
Always verify property names match TypeScript source, not documentation examples.

### 2. Inspect Options After Creation
```javascript
const stave = new Stave(x, y, width, { spacingBetweenLinesPx: 20 });
console.log(stave.options.spacingBetweenLinesPx);  // Should be 20
console.log(stave.getSpacingBetweenLines());       // Should be 20
```

### 3. Use TypeScript Definitions
Check `vexflow/build/types/` for accurate type definitions and property names.

### 4. Browser DevTools
VexFlow objects are inspectable - check the `options` property directly.

## Performance Notes

### Canvas vs SVG
- **Canvas**: Faster for complex scores, better for printing
- **SVG**: Scalable, easier to style with CSS, better for web display

### Re-rendering
When options change, create a new Stave instance. VexFlow doesn't support updating options after construction.

## Music Notation Terminology

### Spatium
- **Definition**: The vertical distance between two consecutive staff lines
- **Standard value**: 10 pixels (VexFlow default)
- **Range**: Typically 4-20 pixels for readability
- **Effect**: Larger spatium = more space for notes, easier to read

### Staff vs Stave
Both terms are correct and interchangeable:
- **Staff** (American English)
- **Stave** (British English, VexFlow's choice)

## References

- [VexFlow GitHub Repository](https://github.com/vexflow/vexflow)
- [VexFlow TypeScript Source](https://github.com/vexflow/vexflow/tree/main/src)
- [VexFlow Tests](https://github.com/vexflow/vexflow/tree/main/tests)
- [VexFlow 5.0 Release](https://github.com/vexflow/vexflow/releases)

## Margin System and Auto-Spacing (v0.0.2)

### The Problem
Users need independent control over page margins (top, right, bottom, left) while ensuring all configured staves always fit on the page. Manual inter-stave spacing control conflicts with this requirement.

### The Solution: Auto-Recalculating Inter-Stave Spacing

When margins change, the system automatically recalculates inter-stave spacing to fit all staves within the available space.

#### Formula
```javascript
// Calculate usable height
const usableHeight = pageHeight - marginTop - marginBottom;

// Calculate total height of all staves (without gaps)
const totalStavesHeight = staffCount × staffHeight;

// Calculate remaining space for gaps
const availableSpaceForGaps = usableHeight - totalStavesHeight;

// Number of gaps = number of staves - 1
const numberOfGaps = staffCount - 1;

// Calculate spacing to fill the page exactly
const interStaveSpacing = availableSpaceForGaps / numberOfGaps;

// Apply minimum spacing for readability
const minSpacing = Math.max(5, staffHeight × 0.2);
const finalSpacing = Math.max(minSpacing, interStaveSpacing);
```

#### Key Behaviors
1. **Increasing top margin** → Top staff moves down, inter-stave spacing adjusts, bottom margin stays fixed
2. **Increasing bottom margin** → Bottom space grows, inter-stave spacing adjusts, top staff stays fixed
3. **Increasing both margins** → Staves compress with smaller spacing, all staves still fit
4. **Decreasing margins** → Staves spread out with larger spacing

#### Implementation Details
- Top staff anchored at `marginTop` (topSpacing = 0)
- Staff Y position: `marginTop + index × (staffHeight + staffGap)`
- Minimum spacing prevents overlapping: `max(5px, staffHeight × 0.2)`
- Both top and bottom margins always respected

### Visual Margin Guides

To make margins clearly visible, especially the bottom margin:

```javascript
// Draw dashed blue rectangle showing content area
twoDContext.strokeStyle = '#93c5fd'; // light blue
twoDContext.lineWidth = 1;
twoDContext.setLineDash([5, 5]); // dashed line
twoDContext.strokeRect(
  marginLeft,
  marginTop,
  pageWidth - marginLeft - marginRight,
  pageHeight - marginTop - marginBottom
);
twoDContext.setLineDash([]); // reset to solid line
```

**Visual indicators:**
- Grey solid border = Page edge
- Blue dashed border = Content area (inside margins)
- White space between = Margins (top/right/bottom/left)
- Staves = Rendered inside blue dashed area

### Margin Controls UI

**Features added in v0.0.2:**
- Input fields for direct value entry with `v-model.number`
- Minimum: 0px (no lower limit)
- Maximum: unlimited (removed 200px cap)
- +/- buttons for 10px increments
- Real-time auto-update on input change

```vue
<input
  type="number"
  v-model.number="marginTop"
  min="0"
  class="w-16 rounded-md border border-gray-300 px-2 py-1 text-center text-sm"
/>
```

### Print Functionality Enhancements

#### Dynamic @page Size Injection

```javascript
// Create dynamic style element
const printStyleElement = document.createElement('style');
printStyleElement.setAttribute('media', 'print');
printStyleElement.textContent = `
  @page {
    size: ${selectedPaperSize.value} ${selectedOrientation.value};
    margin: 0;
  }
`;
document.head.appendChild(printStyleElement);
```

#### Vue Lifecycle Integration
```javascript
onMounted(() => {
  updatePrintStyles();
});

onUnmounted(() => {
  if (printStyleElement && printStyleElement.parentNode) {
    printStyleElement.parentNode.removeChild(printStyleElement);
  }
});

// Watch for changes
watch([selectedPaperSize, selectedOrientation], () => {
  if (printStyleElement) {
    updatePrintStyles();
  }
});
```

#### Print CSS Enhancements
- Set `@page` size dynamically based on user selection
- Remove all margins, padding, and decorative elements
- Canvas scales to `width: 100%`, `height: auto`
- Hide all UI controls with `.print-hidden` class
- `page-break-inside: avoid` keeps canvas on single page

## Lessons Learned

1. **Always check TypeScript source** when documentation seems outdated
2. **Property name mismatches are silent** - no errors, just ignored options
3. **camelCase is the standard** for VexFlow 5.0+ (TypeScript convention)
4. **Test with minimal examples** to isolate issues
5. **VexFlow documentation lags behind** the TypeScript source code
6. **Auto-spacing maintains consistency** - Remove manual controls that conflict with layout requirements
7. **Visual feedback is critical** - Margin guides make changes immediately obvious
8. **Input validation matters** - Use `v-model.number` for type safety with number inputs
9. **Dynamic styles need cleanup** - Always remove injected DOM elements in onUnmounted
