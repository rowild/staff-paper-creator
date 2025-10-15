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
  spacingBetweenLinesPx: 10,      // ✅ camelCase! Pixels between lines
  spaceAboveStaffLn: 4,           // Staff lines of space above
  spaceBelowStaffLn: 4,           // Staff lines of space below
  topTextPosition: 1,             // Position for top text
  bottomTextPosition: 4,          // Position for bottom text
  lineConfig: []                  // Array of line visibility configs
}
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

## Lessons Learned

1. **Always check TypeScript source** when documentation seems outdated
2. **Property name mismatches are silent** - no errors, just ignored options
3. **camelCase is the standard** for VexFlow 5.0+ (TypeScript convention)
4. **Test with minimal examples** to isolate issues
5. **VexFlow documentation lags behind** the TypeScript source code
