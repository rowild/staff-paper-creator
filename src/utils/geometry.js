/**
 * Geometry Utilities for Canvas Interaction
 * 
 * Pure functions for hit detection, collision testing, and spatial calculations.
 * These are the foundation of the interactive canvas system.
 */

/**
 * Check if a point is inside a rectangle
 * @param {number} px - Point X coordinate
 * @param {number} py - Point Y coordinate
 * @param {object} rect - Rectangle with { x, y, width, height }
 * @returns {boolean}
 */
export function isPointInRect(px, py, rect) {
  return px >= rect.x && 
         px <= rect.x + rect.width &&
         py >= rect.y && 
         py <= rect.y + rect.height
}

/**
 * Check if a point is inside a circle
 * @param {number} px - Point X coordinate
 * @param {number} py - Point Y coordinate
 * @param {object} center - Circle center { x, y }
 * @param {number} radius - Circle radius
 * @returns {boolean}
 */
export function isPointInCircle(px, py, center, radius) {
  const dx = px - center.x
  const dy = py - center.y
  return (dx * dx + dy * dy) <= (radius * radius)
}

/**
 * Check if a point is near a vertical line (for bracket detection)
 * @param {number} px - Point X coordinate
 * @param {number} py - Point Y coordinate
 * @param {number} lineX - X coordinate of the vertical line
 * @param {number} lineTop - Top Y coordinate of the line
 * @param {number} lineBottom - Bottom Y coordinate of the line
 * @param {number} tolerance - Pixels of tolerance on either side (default 10)
 * @returns {boolean}
 */
export function isPointNearVerticalLine(px, py, lineX, lineTop, lineBottom, tolerance = 10) {
  return px >= lineX - tolerance &&
         px <= lineX + tolerance &&
         py >= lineTop &&
         py <= lineBottom
}

/**
 * Check if two numerical ranges overlap
 * @param {number} a1 - Start of range A
 * @param {number} a2 - End of range A
 * @param {number} b1 - Start of range B
 * @param {number} b2 - End of range B
 * @returns {boolean}
 */
export function doRangesOverlap(a1, a2, b1, b2) {
  const aMin = Math.min(a1, a2)
  const aMax = Math.max(a1, a2)
  const bMin = Math.min(b1, b2)
  const bMax = Math.max(b1, b2)
  return aMax >= bMin && aMin <= bMax
}

/**
 * Snap a Y coordinate to the nearest stave index
 * @param {number} y - Y coordinate to snap
 * @param {Array} stavePositions - Array of { index, centerY } objects
 * @returns {number} The index of the nearest stave
 */
export function snapToStaveIndex(y, stavePositions) {
  if (!stavePositions || stavePositions.length === 0) {
    return 0
  }
  
  let closestIndex = 0
  let closestDistance = Infinity
  
  stavePositions.forEach((pos) => {
    const distance = Math.abs(y - pos.centerY)
    if (distance < closestDistance) {
      closestDistance = distance
      closestIndex = pos.index
    }
  })
  
  return closestIndex
}

/**
 * Calculate the bounding box that contains two points
 * Useful for drag selection or bracket bounds
 * @param {object} p1 - First point { x, y }
 * @param {object} p2 - Second point { x, y }
 * @returns {object} Bounding box { x, y, width, height }
 */
export function boundingBoxFromPoints(p1, p2) {
  const minX = Math.min(p1.x, p2.x)
  const minY = Math.min(p1.y, p2.y)
  const maxX = Math.max(p1.x, p2.x)
  const maxY = Math.max(p1.y, p2.y)
  
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY
  }
}

/**
 * Clamp a value between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}
