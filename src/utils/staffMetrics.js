const DEFAULT_SPATIUM_OVERRIDE = 0
const DEFAULT_CLEF_SCALE = 1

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

/**
 * Read the smallest actually rendered global spatium across page layouts.
 * Staffs with a positive individual override are deliberately skipped because
 * moving the global control does not affect them.
 */
export const getMinimumEffectiveGlobalSpatium = (
  renderedStaffMetricSets = [],
  staffDefinitions = [],
  staffCount = staffDefinitions.length
) => {
  const safeCount = Math.max(0, Number(staffCount) || 0)
  const globalStaffIndex = Array.from({ length: safeCount }, (_, index) => index)
    .find((index) => {
      const override = Number(staffDefinitions[index]?.spatiumOverride ?? DEFAULT_SPATIUM_OVERRIDE)
      return !Number.isFinite(override) || override <= 0
    })

  if (globalStaffIndex === undefined) return null

  const renderedValues = renderedStaffMetricSets
    .map((metrics) => Number(metrics?.[globalStaffIndex]?.spacingBetweenLinesPx))
    .filter((value) => Number.isFinite(value) && value > 0)

  return renderedValues.length > 0 ? Math.min(...renderedValues) : null
}

const STAFF_PIXEL_METRIC_KEYS = Object.freeze([
  'spacingBetweenLinesPx',
  'staffHeight',
  'fullStaffHeight',
  'spaceAbovePx',
  'spaceBelowPx',
])

/**
 * Proportionally reduce rendered staff geometry when its natural height cannot
 * fit inside the available page area. Line counts remain unchanged; only their
 * effective pixel scale changes, preserving relative per-staff overrides.
 */
export const fitStaffMetricsToHeight = (staffMetrics = [], maxTotalHeight = 0) => {
  const totalHeight = calculateTotalStaffHeight(staffMetrics)
  const numericLimit = Number(maxTotalHeight)
  const safeLimit = Number.isFinite(numericLimit) ? Math.max(0, numericLimit) : 0

  if (totalHeight <= safeLimit || totalHeight === 0) {
    return staffMetrics
  }

  const scale = safeLimit / totalHeight

  return staffMetrics.map((metrics) => {
    const fittedMetrics = { ...metrics }

    for (const key of STAFF_PIXEL_METRIC_KEYS) {
      fittedMetrics[key] = Math.max(0, Number(metrics?.[key]) || 0) * scale
    }

    return fittedMetrics
  })
}
