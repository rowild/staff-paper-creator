/**
 * WCAG 2.x contrast helpers.
 *
 * Kept dependency-free and pure so the token spec can assert every colour
 * pair in tokens.css without a browser or a build step.
 */

const AA_NORMAL = 4.5
const AA_LARGE = 3
const NON_TEXT = 3

const toChannels = (hex) => {
  const normalized = hex.replace('#', '')

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Expected a 6-digit hex colour, received "${hex}"`)
  }

  return [0, 2, 4].map((offset) => parseInt(normalized.slice(offset, offset + 2), 16) / 255)
}

export const relativeLuminance = (hex) => {
  const [r, g, b] = toChannels(hex).map((channel) => (
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ))

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const contrastRatio = (foreground, background) => {
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)]
    .sort((a, b) => b - a)

  return (lighter + 0.05) / (darker + 0.05)
}

export const meetsAA = (foreground, background, isLargeText = false) => (
  contrastRatio(foreground, background) >= (isLargeText ? AA_LARGE : AA_NORMAL)
)

export const meetsNonText = (foreground, background) => (
  contrastRatio(foreground, background) >= NON_TEXT
)
