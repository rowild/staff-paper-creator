export const TEXT_STYLE_ORDER = Object.freeze(['bold', 'italic', 'underline', 'strikethrough'])
export const TEXT_DECORATION_STYLES = Object.freeze(['underline', 'strikethrough'])

export const TEXT_STYLE_OPTIONS = Object.freeze([
  { value: 'bold', label: 'Bold', tooltip: 'Bold' },
  { value: 'italic', label: 'Italic', tooltip: 'Italic' },
  { value: 'underline', label: 'Underline', tooltip: 'Underline' },
  { value: 'strikethrough', label: 'Strikethrough', tooltip: 'Strikethrough' },
])

const isBoldWeight = (value) => {
  if (typeof value === 'number') return value >= 600
  if (typeof value !== 'string') return false

  if (value === 'bold') return true

  const numericWeight = Number.parseInt(value, 10)
  return Number.isFinite(numericWeight) && numericWeight >= 600
}

export const normalizeTextStyles = (styles = []) => {
  const source = Array.isArray(styles) ? styles : []

  return TEXT_STYLE_ORDER.filter((style) => source.includes(style))
}

export const resolveTextStyles = ({
  styles,
  fontWeight = 'normal',
  fontStyle = 'normal',
  decorations = [],
} = {}) => {
  if (Array.isArray(styles)) {
    return normalizeTextStyles(styles)
  }

  return normalizeTextStyles([
    isBoldWeight(fontWeight) ? 'bold' : null,
    fontStyle === 'italic' ? 'italic' : null,
    ...(Array.isArray(decorations) ? decorations : []),
  ])
}

export const getTextDecorations = (styles = []) =>
  normalizeTextStyles(styles).filter((style) => TEXT_DECORATION_STYLES.includes(style))

export const buildCanvasFontString = ({ fontFamily, fontSize, textStyles = [] }) => {
  const normalized = normalizeTextStyles(textStyles)
  const fontWeight = normalized.includes('bold') ? 'bold' : 'normal'
  const fontStyle = normalized.includes('italic') ? 'italic' : 'normal'

  return `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`
}
