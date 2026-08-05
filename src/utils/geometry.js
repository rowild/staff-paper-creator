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
