// Inline SVG so the picker can show shapes no text character provides.
// viewBox is 24x24; strokes are drawn as filled rects for crisp edges.
const wrap = (inner) =>
  `<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">${inner}</svg>`

export const BARLINE_STYLE_ICONS = Object.freeze({
  // Dashed outline so the slot reads as "nothing is drawn" rather than as a
  // blank button that might be broken.
  invisible: wrap(
    '<rect x="8" y="3" width="8" height="18" fill="none" stroke="currentColor"'
    + ' stroke-width="1" stroke-dasharray="2 2" opacity="0.55"/>'
  ),
  tick: wrap('<rect x="11" y="3" width="2" height="7" fill="currentColor"/>'),
  single: wrap('<rect x="11" y="3" width="2" height="18" fill="currentColor"/>'),
  double: wrap(
    '<rect x="8" y="3" width="2" height="18" fill="currentColor"/>'
    + '<rect x="14" y="3" width="2" height="18" fill="currentColor"/>'
  ),
  final: wrap(
    '<rect x="8" y="3" width="2" height="18" fill="currentColor"/>'
    + '<rect x="13" y="3" width="4" height="18" fill="currentColor"/>'
  ),
})
