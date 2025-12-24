# Advanced Staff Features Plan

This document outlines four major feature areas for enhancing the staff paper creator with professional music notation capabilities.

---

## Feature 1: Staff Grouping

**Purpose:** Enable grouping of staves for ensemble, chamber music, and orchestral layouts with proper bracketing and bracing.

### Requirements

1. **Group Definition**
   - [ ] Define a group with a name and list of member staves
   - [ ] Support nested groups (e.g., Woodwinds containing Flutes, Oboes, Clarinets)
   - [ ] Groups should be orderable/reorderable

2. **Visual Representation**
   - [ ] Draw bracket lines connecting grouped staves on the left side
   - [ ] Support different bracket types:
     - Square bracket (orchestral sections like strings, winds)
     - Curly brace (piano/keyboard, harp, or instruments sharing a grand staff)
     - Straight line (simple grouping)
   - [ ] Brackets should extend from top of first staff to bottom of last staff in group

3. **Spacing Considerations**
   - [ ] Groups may have different inter-staff spacing than ungrouped staves
   - [ ] Space between groups should be configurable (larger than intra-group spacing)

4. **Technical Questions to Research**
   - Does VexFlow have native support for brackets/braces?
   - How to draw custom brackets if VexFlow lacks native support?
   - Should grouping data persist in a separate data structure or be embedded in staff definitions?

---

## Feature 2: Instrument Names ✅ COMPLETED

**Purpose:** Display instrument names before each staff, with full names on the first system and abbreviations on subsequent systems.

**Status:** Fully implemented with additional enhancements.

### Requirements

1. **Instrument Data Model**
   - [x] Each staff should have associated metadata:
     - `fullName`: Full instrument name (e.g., "Violin I", "Clarinet in Bb")
     - `abbreviation`: Short name (e.g., "Vl. I", "Cl.")
     - Optional: transposition info, MIDI channel, etc. (future)
   - [x] **BONUS:** `secondLine` and `secondLineAbbr` fields for two-line names (e.g., "Clarinet" + "in Bb")

2. **Group Names**
   - [ ] Groups should also have `fullName` and `abbreviation`
   - [ ] Example: `{ fullName: "Violins I", abbreviation: "Vl. I" }`
   - Note: Deferred to Feature 1 (Staff Grouping)

3. **Automatic Display Logic**
   - [x] First system of a piece/page: Display full names
   - [x] Subsequent systems: Display abbreviations
   - [x] User toggle: "Full names" / "Abbreviated" (via `nameDisplayMode`)

4. **Positioning**
   - [x] Names appear to the left of the staff
   - [x] Names should be vertically centered relative to the staff
   - [x] Right-aligned text for cleaner appearance
   - [x] **BONUS:** Configurable distance from staff in spatium units (`nameDistanceSpatium`)

5. **Typography**
   - [x] Font family, size, weight should be configurable
   - [x] Default: serif font as per engraving conventions
   - [x] **BONUS:** Separate typography controls for first and second line
   - [x] **BONUS:** Font style (normal/italic) for each line

6. **Technical Questions to Research** → All resolved
   - ✅ VexFlow: Custom canvas text rendering (not using VexFlow's text API)
   - ✅ Positioning: Calculated from staff coordinates with configurable distance
   - ✅ Rendering: Native canvas 2D text with proper font strings

### Additional Features Implemented (Beyond Original Plan)

- **Preset Instruments:** 40+ common orchestral/ensemble instruments with auto-fill
- **Auto-Abbreviation:** Generates abbreviations from full names using common patterns
- **Two-Line Names:** Support for instruments needing second line (e.g., transposition)
- **Global Distance Control:** Spatium-based distance between name and staff
- **Auto-Indent:** Automatic left margin adjustment for longest name
- **Second Line Visibility Options:** Show/hide in abbreviated mode, move to first line
- **Accordion UI:** Collapsible section in sidebar for instrument names

---

## Feature 3: First Staff/Group Special Handling

**Purpose:** Apply special formatting to the first staff or first group on the first page, such as indentation for titles and full instrument names.

### Requirements

1. **First System Indentation**
   - [ ] Configurable left indentation for the first system only
   - [ ] Indentation should accommodate:
     - Full instrument names (longer than abbreviations)
     - Tempo markings, title text
   - [ ] Option: "Auto-calculate based on longest instrument name"

2. **Title Area**
   - [ ] Dedicated space above the first staff for:
     - Piece title (centered, large)
     - Subtitle (centered, smaller)
     - Composer/Arranger name (right-aligned)
     - Dedication or other metadata (optional)
   - [ ] Title area height should be configurable  

3. **First System Detection**
   - [ ] Logic to determine "first system" context:
     - Single-page mode: first system on the page
     - Multi-page mode (future): first system of the entire piece

4. **Technical Questions to Research**
   - How to conditionally apply different margins/indents per staff?
   - Where to store title/subtitle text?
   - Text rendering with proper typography (canvas text limitations?)

---

## Feature 4: Per-Staff Layout Overrides

**Purpose:** Allow individual staves to have custom layout settings that override or add to global settings, persisting even when global settings change.

### Requirements

1. **Override-able Properties**
   - [ ] Top margin/spacing (distance from staff above)
   - [ ] Bottom margin/spacing (distance to staff below)
   - [ ] Spatium (line spacing within this staff)
   - [ ] Left indentation
   - [ ] Right indentation
   - [ ] Staff visibility (hide/show)

2. **Data Model**
   - [ ] Each staff should have an `overrides` object:
     ```javascript
     {
       id: 'staff-1',
       overrides: {
         topSpacing: { value: 40, isSet: true },
         bottomSpacing: { value: null, isSet: false }, // uses global
         spatium: { value: 12, isSet: true },
         // ...
       }
     }
     ```
   - [ ] `isSet: true` means override is active; `isSet: false` means use global
   - [ ] Explicitly storing `isSet` allows distinguishing "set to default value" from "not set"

3. **UI: Per-Staff Settings Modal**
   - [ ] Small icon below each staff (right side) to open the modal
   - [ ] Modal should be semi-transparent to see changes in real-time
   - [ ] Each setting in modal has:
     - Label
     - Current value (input or slider)
     - "Clear" / "Reset to Global" button
   - [ ] Modal shows which settings are overridden vs using global

4. **Computation Logic**
   - [ ] When rendering, for each property:
     ```javascript
     const effectiveValue = staff.overrides.property.isSet 
       ? staff.overrides.property.value 
       : globalSettings.property
     ```
   - [ ] Overrides should survive global setting changes

5. **Persistence**
   - [ ] Overrides must be stored in the staff data structure
   - [ ] Consider localStorage or export/import for session persistence

6. **Technical Questions to Research**
   - How to render a modal overlay on top of the canvas?
   - Real-time preview: redraw only affected staff or full redraw?
   - Performance implications of per-staff custom values

---

## Feature 5: Marginalia & Text Boxes

**Purpose:** Add text elements for titles, dedications, composer credits, lyrics, page numbers, copyright, and other annotations with pre-formatted and custom styling options.

### Requirements

1. **Pre-formatted Text Types**
   Each type has default positioning, font, size, and alignment:

   | Type | Default Position | Alignment | Typography |
   |------|-----------------|-----------|------------|
   | Dedication | Top center, above title | Center | Italic, small |
   | Title | Top center | Center | Bold, large |
   | Subtitle | Below title | Center | Regular, medium |
   | Composer | Top right | Right | Regular, medium |
   | Lyricist | Below composer | Right | Regular, small |
   | Instrumentation | Below title area | Center | Regular, small (e.g., "for String Quartet") |
   | Page Number | Bottom outside corner | Mirrored | Regular, small |
   | Copyright | Bottom center | Center | Regular, tiny |

   - [ ] Each pre-formatted type has a formatting button that opens a modal
   - [ ] Modal allows customization of: font, size, weight, style, color, position offsets

2. **General Text Box**
   - [ ] Freely placeable text box with generic default formatting
   - [ ] Can be positioned anywhere on the page (click to place or drag)
   - [ ] Full formatting controls in modal:
     - Font family, size, weight, style
     - Alignment (left/center/right)
     - Color
     - Background (optional)
     - Border (optional)
     - Position (x, y coordinates or margin-based)

3. **Text Editing**
   - [ ] Click on placed text to edit inline
   - [ ] Double-click or context menu to open formatting modal
   - [ ] Delete button/key to remove

4. **Technical Questions to Research**
   - Canvas text rendering limitations (kerning, rich text?)
   - Should text be rendered on canvas or as HTML overlay?
   - How to handle text selection/editing on canvas?
   - Font loading for custom fonts

---

## Feature 6: Multi-Page Support

**Purpose:** Allow creation of multi-page documents with different layouts for first vs subsequent pages, page numbering, and running headers/footers.

### Requirements

1. **Page Management**
   - [ ] Add/remove pages (user-defined count, e.g., 1-20 pages)
   - [ ] Page navigation UI (thumbnails or page number selector)
   - [ ] Each page rendered as separate canvas or single scrollable view

2. **First Page vs Subsequent Pages**
   - [ ] First page layout:
     - Title area with larger top margin
     - Full instrument names
     - Potentially fewer staves to accommodate title block
   - [ ] Subsequent pages layout:
     - Normal margins
     - Abbreviated instrument names
     - Standard staff count

3. **Page Numbers**
   - [ ] Position options: bottom-outside, bottom-center, top-outside
   - [ ] Mirroring for book-style printing:
     - Odd pages (recto): number on right
     - Even pages (verso): number on left
   - [ ] First page number configurable (e.g., start at 1 or skip numbering on page 1)
   - [ ] Format options: "1", "- 1 -", "Page 1", Roman numerals

4. **Running Header/Footer**
   - [ ] Configurable text appearing on every page (or pages 2+):
     - Piece title (small, centered or left)
     - Composer name
     - Instrument/Part name
   - [ ] Position: top center, bottom center, or corners

5. **Print/Export Considerations**
   - [ ] PDF export should produce multi-page document
   - [ ] Print should handle page breaks correctly
   - [ ] Consider bleed/crop marks for professional printing

6. **Technical Questions to Research**
   - Render all pages simultaneously or on-demand?
   - Memory implications of many high-resolution canvases
   - PDF generation library (jsPDF? pdf-lib?)
   - How to handle page navigation in the UI?

---

## Feature 7: Save/Load & Templates

**Purpose:** Persist staff paper configurations for later retrieval, support templates, and provide pre-built example layouts.

### Requirements

1. **Storage Mechanism**
   - [ ] Save to IndexedDB (preferred for larger data, structured storage)
   - [ ] Fallback or alternative: localStorage (simpler, smaller limit)
   - [ ] Each saved configuration as a named document

2. **Save Functionality**
   - [ ] "Save" button (overwrite current document)
   - [ ] "Save As" dialog (new name)
   - [ ] Auto-save option (debounced, every N seconds of inactivity)
   - [ ] What to save:
     - All global settings (paper size, orientation, margins, spatium, etc.)
     - Staff definitions (names, groupings, overrides)
     - Text elements (titles, marginalia)
     - Page count and per-page settings

3. **Load Functionality**
   - [ ] "Open" / "Load" button opens document browser
   - [ ] List saved documents with:
     - Name
     - Last modified date
     - Preview thumbnail (optional)
   - [ ] Confirm before loading (unsaved changes warning)

4. **Templates**
   - [ ] "Save as Template" option (stored separately from documents)
   - [ ] Templates appear in "New from Template" menu
   - [ ] Templates are read-only starting points; modifications create a new document

5. **Pre-built Example Templates**
   - [ ] Ship with the app, loaded on first run or always available:

   | Template Name | Description |
   |---------------|-------------|
   | Blank (12 staves) | Simple 12-staff A4 paper, no instrument names |
   | Solo Instrument | 10 staves with title area, single instrument name |
   | Piano | Grand staff (treble + bass, braced), 6 systems |
   | String Quartet | 4 staves (Vl I, Vl II, Vla, Vc), bracketed |
   | Vocal + Piano | 3 staves (Voice, Piano grand staff) |
   | Chamber Orchestra | Woodwinds, Brass, Strings sections with brackets |
   | Full Orchestra | Complete orchestral layout |

6. **Import/Export**
   - [ ] Export configuration as JSON file (download)
   - [ ] Import JSON file to load configuration
   - [ ] Enables sharing templates between users

7. **Technical Questions to Research**
   - IndexedDB API usage patterns (idb library?)
   - Versioning: what if data structure changes between app versions?
   - How to bundle pre-built templates (JSON in assets folder?)

---

## Feature 8: Background Raster Grid

**Purpose:** Provide optional background guide lines that help with precise vertical and horizontal alignment during handwritten notation.

### Requirements

1. **Grid Appearance**
   - [ ] Horizontal lines at regular intervals matching spatium
   - [ ] Lines extend edge-to-edge of the paper (not just notation area)
   - [ ] Line style: dashed, dotted, or solid (user choice)
   - [ ] Line color: light gray or user-configurable (subtle, non-distracting)
   - [ ] Line weight: very thin (0.5px or less)

2. **Vertical Grid (Optional)**
   - [ ] Vertical lines at configurable intervals
   - [ ] Useful for rhythmic alignment in handwriting
   - [ ] May be less common; make this an advanced option

3. **Grid Spacing Options**
   - [ ] "Match Spatium" (default): grid lines at staff line spacing intervals
   - [ ] Custom interval: user-defined pixel or mm spacing
   - [ ] Offset: allow shifting grid up/down to align with staff lines

4. **Visibility Control**
   - [ ] Toggle: Show/Hide grid
   - [ ] Print option: Include grid in print / Exclude from print
   - [ ] Grid should render behind staff lines (z-order)

5. **Rendering**
   - [ ] Draw grid before drawing staves
   - [ ] Grid covers entire canvas, ignoring margins (for full-page coverage)
   - [ ] Consider performance: pre-render grid pattern or draw on each render?

6. **Technical Questions to Research**
   - Performance of drawing many thin lines across large canvas
   - Canvas pattern fill vs individual line drawing
   - Should grid be separate layer/canvas for easy toggle?

---

## Implementation Priority (Suggested)

| Priority | Feature | Reason |
|----------|---------|--------|
| 1 | Instrument Names | Foundation for identifying staves; needed before grouping makes sense |
| 2 | Staff Grouping | Builds on instrument names; essential for orchestral layouts |
| 3 | First Staff Handling | Enhances presentation; depends on grouping for full effect |
| 4 | Marginalia & Text Boxes | Core professional feature; titles and credits |
| 5 | Background Raster Grid | Relatively simple; enhances usability for handwriting |
| 6 | Multi-Page Support | Major architecture change; enables full score creation |
| 7 | Save/Load & Templates | Depends on stable data model; add after features settle |
| 8 | Per-Staff Overrides | Most complex; can be added incrementally after core features |

---

## Next Steps

For each feature, conduct research to answer the technical questions, then produce a detailed implementation plan with:

1. Data structures required
2. UI changes needed
3. VexFlow API usage (or custom drawing if needed)
4. Step-by-step implementation tasks
