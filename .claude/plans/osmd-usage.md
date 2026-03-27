# OSMD Usage Notes

Date: 2026-03-26

## Summary

OpenSheetMusicDisplay (OSMD) is a better fit than the current low-level VexFlow canvas approach if the goal is to render predefined staff-paper variants authored in Dorico and exported as MusicXML.

It is not automatically a better fit for interactive editing. In particular, the current "click together" bracket/brace workflow would still require custom interaction code and a persistence/update model on top of OSMD.

## Assessment

### Where OSMD Helps

- OSMD is designed to render MusicXML and sits above VexFlow.
- Dorico-authored templates could define many layout decisions up front:
  - staff count
  - part names
  - braces / brackets
  - clefs
  - barlines
  - system breaks
- OSMD exposes XML preprocessing hooks and a graphical model, so post-import cleanup and lightweight customization are possible.
- Using the SVG backend would make DOM-level hit testing easier than the current canvas-only model.

### Where OSMD Does Not Help Much

- OSMD is fundamentally a renderer, not an editor.
- A user-driven workflow like:
  - click first staff
  - click last staff
  - create bracket/brace
  - drag handles to resize
  still has to be built manually.
- Structural edits would likely require updating MusicXML or maintaining separate overlay metadata, then re-rendering.

## Comparison To Current App

The current implementation is already tailored to interactive empty-staff editing:

- `src/App.vue` draws raw VexFlow `Stave` instances and connectors.
- `src/composables/useHitDetection.js` registers staves, brackets, and handles for click/hover detection.
- `src/composables/useCanvasEvents.js` converts pointer input into interaction state-machine events.

That means the current stack is better suited to freeform editing of empty staff paper, while OSMD is better suited to rendering predefined MusicXML templates.

## Recommendation

### Best case for OSMD

Use OSMD if:

- templates are mostly predefined in Dorico
- browser-side editing is light
- interaction can be treated as an overlay

### Best case for current VexFlow implementation

Stay with the current approach if:

- the main feature is interactive assembly/editing of blank staves
- stave grouping is user-driven
- page layout remains highly editable in-browser

### Likely best long-term compromise

Hybrid approach:

- use Dorico + MusicXML + OSMD for predefined templates
- keep custom interaction logic for click-together behavior
- prefer SVG backend in OSMD if this path is explored

## Caveat

Truly empty staves depend on the exported MusicXML. If Dorico exports visible rests, labels, or other score semantics, OSMD will render them unless they are suppressed in Dorico or transformed before load.

## Sources

- https://github.com/opensheetmusicdisplay/opensheetmusicdisplay
- https://github.com/opensheetmusicdisplay/opensheetmusicdisplay/wiki/Getting-Started
- https://opensheetmusicdisplay.github.io/classdoc/classes/OpenSheetMusicDisplay.html
- https://opensheetmusicdisplay.github.io/classdoc/classes/SvgVexFlowBackend.html
- https://github.com/opensheetmusicdisplay/opensheetmusicdisplay/wiki/Exploring-the-Demo
- https://github.com/opensheetmusicdisplay/opensheetmusicdisplay/wiki/Music-Sheet-Object-Model
