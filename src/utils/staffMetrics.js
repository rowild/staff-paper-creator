export const DEFAULT_SPATIUM_OVERRIDE = 0
export const DEFAULT_CLEF_SCALE = 1

export const resolveStaffSpatiumValue = (
  staffDefinition = {},
  defaultSpatium = 10
) => {
  const override = Number(staffDefinition?.spatiumOverride ?? DEFAULT_SPATIUM_OVERRIDE)
  if (Number.isFinite(override) && override > 0) return override

  const fallback = Number(defaultSpatium)
  return Number.isFinite(fallback) && fallback > 0 ? fallback : 10
}

export const resolveStaffClefScale = (staffDefinition = {}) => {
  const scale = Number(staffDefinition?.clefScale ?? DEFAULT_CLEF_SCALE)
  return Number.isFinite(scale) && scale > 0 ? scale : DEFAULT_CLEF_SCALE
}

export const calculateStaffMetrics = (
  spacingBetweenLinesPx = 10,
  spaceAboveLn = 4,
  spaceBelowLn = 4
) => {
  const spacing = Number.isFinite(Number(spacingBetweenLinesPx))
    ? Math.max(1, Number(spacingBetweenLinesPx))
    : 10
  const aboveLn = Number.isFinite(Number(spaceAboveLn)) ? Math.max(0, Number(spaceAboveLn)) : 4
  const belowLn = Number.isFinite(Number(spaceBelowLn)) ? Math.max(0, Number(spaceBelowLn)) : 4
  const staffHeight = 4 * spacing
  const spaceAbovePx = aboveLn * spacing
  const spaceBelowPx = belowLn * spacing

  return {
    spacingBetweenLinesPx: spacing,
    spaceAboveLn: aboveLn,
    spaceBelowLn: belowLn,
    staffHeight,
    fullStaffHeight: staffHeight + spaceAbovePx + spaceBelowPx,
    spaceAbovePx,
    spaceBelowPx,
  }
}

export const buildStaffMetrics = (
  count,
  staffDefinitions = [],
  defaultSpatium = 10,
  spaceAboveLn = 4,
  spaceBelowLn = 4
) =>
  Array.from({ length: Math.max(0, count) }, (_, index) =>
    calculateStaffMetrics(
      resolveStaffSpatiumValue(staffDefinitions[index], defaultSpatium),
      spaceAboveLn,
      spaceBelowLn
    )
  )

export const calculateTotalStaffHeight = (staffMetrics = []) =>
  staffMetrics.reduce(
    (sum, metrics) => sum + Math.max(0, Number(metrics?.fullStaffHeight) || 0),
    0
  )
