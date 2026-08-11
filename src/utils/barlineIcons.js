// Inline SVG so the picker can show shapes no text character provides.
// viewBox is 24x24; strokes are drawn as filled rects for crisp edges.
const wrap = (inner) =>
  `<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">${inner}</svg>`

export const BARLINE_STYLE_ICONS = Object.freeze({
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
