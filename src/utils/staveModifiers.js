import { Stave } from 'vexflow'

const normalizeModifierValue = (value = '') =>
  typeof value === 'string' ? value.trim() : ''

const DEFAULT_SPATIUM_PX = 10

export const applyStaffModifiersToStave = (
  stave,
  {
    clef = '',
    clefAnnotation = '',
    clefScale = 1,
    clefOffsetX = 0,
    clefOffsetY = 0,
    timeSignature = '',
  } = {}
) => {
  if (!stave) return stave

  const resolvedClef = normalizeModifierValue(clef)
  const resolvedClefAnnotation = normalizeModifierValue(clefAnnotation)
  const resolvedTimeSignature = normalizeModifierValue(timeSignature)
  const resolvedClefScale = Number.isFinite(Number(clefScale)) ? Math.max(0.1, Number(clefScale)) : 1
  const resolvedClefOffsetX = Number.isFinite(Number(clefOffsetX)) ? Number(clefOffsetX) : 0
  const resolvedClefOffsetY = Number.isFinite(Number(clefOffsetY)) ? Number(clefOffsetY) : 0

  if (resolvedClef) {
    stave.addClef(
      resolvedClef,
      undefined,
      resolvedClefAnnotation || undefined
    )

    const clefModifier = stave.getModifiers(undefined, 'Clef')[0]
    if (clefModifier) {
      const spacingBetweenLines = typeof stave.getSpacingBetweenLines === 'function'
        ? stave.getSpacingBetweenLines()
        : DEFAULT_SPATIUM_PX
      const defaultFontSize = clefModifier.fontSizeInPoints
      const clefScale = (spacingBetweenLines / DEFAULT_SPATIUM_PX) * resolvedClefScale

      clefModifier.setFontSize(
        Math.max(1, Math.round(defaultFontSize * clefScale * 100) / 100)
      )
      clefModifier.setXShift(resolvedClefOffsetX)
      clefModifier.setYShift(resolvedClefOffsetY)
    }
  }

  if (resolvedTimeSignature) {
    stave.addTimeSignature(resolvedTimeSignature)
  }

  return stave
}

export const alignSystemStaveModifiers = (staves = []) => {
  const validStaves = staves.filter(
    (stave) =>
      stave &&
      typeof stave.getModifiers === 'function' &&
      typeof stave.setNoteStartX === 'function'
  )

  if (validStaves.length > 1) {
    Stave.formatBegModifiers(validStaves)
  }

  return validStaves
}
