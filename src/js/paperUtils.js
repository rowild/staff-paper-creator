// Paper size utilities for staff paper creator

export const PAPER_SIZES = {
  A4: { width: 210, height: 297 }, // mm
  A3: { width: 297, height: 420 }, // mm
  A5: { width: 148, height: 210 }, // mm
  B3: { width: 353, height: 500 }, // mm
  B4: { width: 250, height: 353 }, // mm
  B5: { width: 176, height: 250 }, // mm
  Letter: { width: 216, height: 279 }, // mm
  Legal: { width: 216, height: 356 }, // mm
  Tabloid: { width: 279, height: 432 }, // mm
};

/**
 * Convert millimeters to pixels based on DPI
 * @param {number} mm - millimeters
 * @param {number} dpi - dots per inch
 * @returns {number} pixels
 */
function mmToPixels(mm, dpi) {
  const inchesPerMm = 0.0393701;
  return Math.round(mm * inchesPerMm * dpi);
}

/**
 * Calculate paper dimensions in pixels
 * @param {string} paperSize - paper size key (e.g., 'A4')
 * @param {number} dpi - dots per inch
 * @param {string} orientation - 'portrait' or 'landscape'
 * @returns {object} { width, height } in pixels
 */
export function calculatePaperDimensions(
  paperSize,
  dpi,
  orientation = "portrait"
) {
  const size = PAPER_SIZES[paperSize];
  if (!size) {
    throw new Error(`Unknown paper size: ${paperSize}`);
  }

  let width = mmToPixels(size.width, dpi);
  let height = mmToPixels(size.height, dpi);

  if (orientation === "landscape") {
    [width, height] = [height, width];
  }

  return { width, height };
}
