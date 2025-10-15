// Paper size utilities for staff paper creator

export const PAPER_SIZES = {
  'A4': { width: 210, height: 297 }, // mm
  'A3': { width: 297, height: 420 }, // mm
  'A5': { width: 148, height: 210 }, // mm
  'Letter': { width: 216, height: 279 }, // mm
  'Legal': { width: 216, height: 356 }, // mm
  'Tabloid': { width: 279, height: 432 } // mm
};

export const DPI_OPTIONS = [72, 96, 150, 300];
export const ORIENTATIONS = ['portrait', 'landscape'];

/**
 * Convert millimeters to pixels based on DPI
 * @param {number} mm - millimeters
 * @param {number} dpi - dots per inch
 * @returns {number} pixels
 */
export function mmToPixels(mm, dpi) {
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
export function calculatePaperDimensions(paperSize, dpi, orientation = 'portrait') {
  const size = PAPER_SIZES[paperSize];
  if (!size) {
    throw new Error(`Unknown paper size: ${paperSize}`);
  }
  
  let width = mmToPixels(size.width, dpi);
  let height = mmToPixels(size.height, dpi);
  
  if (orientation === 'landscape') {
    [width, height] = [height, width];
  }
  
  return { width, height };
}

/**
 * Calculate optimal staff dimensions for given paper
 * @param {object} paperDimensions - { width, height } in pixels
 * @param {number} staffCount - number of staves to render
 * @param {number} spatium - spacing between staff lines in pixels (default 10)
 * @param {number} interStaveSpacing - spacing between different staves in pixels (default 60)
 * @param {object} margins - { top, right, bottom, left } in pixels
 * @returns {object} staff configuration
 */
export function calculateStaffConfig(paperDimensions, staffCount = null, spatium = 10, interStaveSpacing = 60, margins = { top: 50, right: 50, bottom: 50, left: 50 }) {
  const { width, height } = paperDimensions;
  const usableHeight = height - margins.top - margins.bottom;
  const usableWidth = width - margins.left - margins.right;

  // Use the exact staff count requested
  const calculatedStaffCount = staffCount || Math.max(1, 10); // Default to 10 if not specified

  // Use the provided spatium value (line spacing within a staff)
  const spacingBetweenLines = spatium;

  // Calculate actual staff height based on spatium
  // VexFlow formula: height = (num_lines + space_above_staff_ln) * spacing_between_lines_px
  // Default: (5 lines + 4 space above) * spatium = 9 * spatium
  // This accounts for the 4 spaces between 5 lines plus headroom above
  const actualStaffHeight = 9 * spacingBetweenLines;

  // Use the provided inter-stave spacing
  let actualStaffGap = interStaveSpacing;

  // Calculate total required height
  const totalRequiredHeight = (calculatedStaffCount * actualStaffHeight) + ((calculatedStaffCount - 1) * actualStaffGap);

  // Base spacing to ensure minimum readability
  const minSpacing = Math.max(10, actualStaffHeight * 0.5);

  // Calculate compact spacing if needed
  let compactSpacingBetweenStaves = actualStaffGap;
  if (totalRequiredHeight > usableHeight) {
    // We need to compress the spacing to fit
    const maxAllowedPerStaff = usableHeight / calculatedStaffCount;
    compactSpacingBetweenStaves = Math.max(minSpacing, maxAllowedPerStaff - actualStaffHeight);
  }

  // Staff width - use full available width
  const staffWidth = usableWidth;

  return {
    staffCount: calculatedStaffCount,
    staffWidth,
    staffHeight: actualStaffHeight,
    staffGap: compactSpacingBetweenStaves,
    spacingBetweenLines,
    marginTop: margins.top,
    marginRight: margins.right,
    marginBottom: margins.bottom,
    marginLeft: margins.left,
    topSpacing: 0 // Top staff starts at margin, no additional spacing
  };
}
