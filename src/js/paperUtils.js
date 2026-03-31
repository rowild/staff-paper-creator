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

export const DPI_OPTIONS = [72, 96, 150, 300];
export const ORIENTATIONS = ["portrait", "landscape"];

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

/**
 * Get the aspect ratio for a given paper size and orientation
 * @param {string} paperSize - paper size key (e.g., 'A4')
 * @param {string} orientation - 'portrait' or 'landscape'
 * @returns {number} width / height ratio
 */
export function getAspectRatio(paperSize, orientation = "portrait") {
  const size = PAPER_SIZES[paperSize];
  if (!size) {
    throw new Error(`Unknown paper size: ${paperSize}`);
  }

  let width = size.width;
  let height = size.height;

  if (orientation === "landscape") {
    [width, height] = [height, width];
  }

  return width / height;
}

/**
 * Calculate optimal staff dimensions for given paper
 * ALL staves MUST fit on ONE page, respecting ALL margins.
 *
 * @param {object} paperDimensions - { width, height } in pixels
 * @param {number} staffCount - number of staves to render
 * @param {number} spatium - spacing between staff lines in pixels (default 10)
 * @param {object} margins - { top, right, bottom, left } in pixels
 * @param {string} verticalAlignment - 'spread' or 'top' (default 'spread')
 * @param {number} spaceAboveLn - VexFlow's spaceAboveStaffLn in line-units (default 4)
 * @param {number} spaceBelowLn - VexFlow's spaceBelowStaffLn in line-units (default 4)
 * @param {number} manualGap - Manual inter-stave gap in pixels, 0 = auto (default 0)
 * @returns {object} staff configuration
 */
export function calculateStaffConfig(
  paperDimensions,
  staffCount = null,
  spatium = 10,
  margins = { top: 50, right: 50, bottom: 50, left: 50 },
  verticalAlignment = "spread",
  spaceAboveLn = 4,
  spaceBelowLn = 4,
  manualGap = 0
) {
  const { width, height } = paperDimensions;
  const usableHeight = height - margins.top - margins.bottom;
  const usableWidth = width - margins.left - margins.right;

  // Use the exact staff count requested
  const calculatedStaffCount = staffCount || 10;

  // Use the provided spatium value (line spacing within a staff)
  const spacingBetweenLines = spatium;

  // Calculate staff heights:
  // - visibleStaffHeight: just the 5 lines (4 spaces between them)
  // - fullStaffHeight: includes VexFlow's above/below padding for ledger lines, stems, lyrics, etc.
  const visibleStaffHeight = 4 * spacingBetweenLines;

  // VexFlow's internal padding in pixels
  const spaceAbovePx = spaceAboveLn * spacingBetweenLines;
  const spaceBelowPx = spaceBelowLn * spacingBetweenLines;

  // Full height that VexFlow considers for each staff's bounding box
  const fullStaffHeight = visibleStaffHeight + spaceAbovePx + spaceBelowPx;

  // Calculate the total height needed for all staves using FULL bounding boxes
  // This accounts for the padding VexFlow needs for musical elements
  // Total = (staffCount * fullStaffHeight) + ((staffCount - 1) * gap)
  // We need to solve for gap such that everything fits within usableHeight

  const numberOfGaps = Math.max(0, calculatedStaffCount - 1);
  const totalStavesHeight = calculatedStaffCount * fullStaffHeight;
  const availableSpaceForGaps = usableHeight - totalStavesHeight;

  let finalStaffGap;

  // Check if manual gap is specified (>= 0 means manual, < 0 means auto)
  if (manualGap >= 0) {
    // Use manual gap value directly (including 0px = no gap)
    finalStaffGap = manualGap;
  } else if (calculatedStaffCount === 1) {
    // Only one staff - no gap needed
    finalStaffGap = 0;
  } else if (verticalAlignment === "top") {
    // ALIGN FROM TOP: Use a comfortable fixed spacing
    // But ensure it doesn't cause overflow - reduce if necessary
    const preferredGap = Math.max(20, visibleStaffHeight * 1.5);
    const maxGapToFit = availableSpaceForGaps / numberOfGaps;
    finalStaffGap = Math.min(preferredGap, Math.max(5, maxGapToFit));
  } else {
    // SPREAD EVENLY: Calculate exact gap to fill the usable height
    // This ensures both top and bottom margins are respected
    const calculatedGap = availableSpaceForGaps / numberOfGaps;

    // Ensure minimum readability (at least 5px gap, or 0 if negative space available)
    finalStaffGap = Math.max(0, calculatedGap);
  }

  // Staff width - use full available width
  const staffWidth = usableWidth;

  return {
    staffCount: calculatedStaffCount,
    staffWidth,
    staffHeight: visibleStaffHeight, // Height of just the 5 lines (for backward compatibility)
    fullStaffHeight, // VexFlow's complete bounding box including padding
    staffGap: finalStaffGap,
    spacingBetweenLines,
    spaceAboveLn, // in line-units (for passing to VexFlow)
    spaceBelowLn, // in line-units (for passing to VexFlow)
    spaceAbovePx, // in pixels (for debug overlay)
    spaceBelowPx, // in pixels (for debug overlay)
    marginTop: margins.top,
    marginRight: margins.right,
    marginBottom: margins.bottom,
    marginLeft: margins.left,
    topSpacing: 0, // Top staff starts at margin, no additional spacing
  };
}
