/**
 * Hit Detection Composable
 *
 * Manages a registry of interactive canvas elements and provides
 * hit detection for clicks/hovers in bracket mode.
 *
 * The registry is rebuilt on every canvas render (ephemeral pattern):
 * 1. clearRegistry() is called at start of drawStaves()
 * 2. registerElement() is called for each stave/bracket/handle
 * 3. findElementAt() is used for click/hover detection
 */

import { ref } from "vue";
import {
  isPointInRect,
  isPointInCircle,
  isPointNearVerticalLine,
} from "../utils/geometry";

/**
 * Element types that can be registered for hit detection
 */
export const ELEMENT_TYPES = Object.freeze({
  STAVE: "STAVE",
  BRACKET: "BRACKET",
  HANDLE: "HANDLE",
});

/**
 * Registry of interactive elements on the canvas
 * Rebuilt on every render cycle
 */
const elementRegistry = ref([]);

/**
 * Register an element for hit detection
 * Called during canvas render for each interactive element
 *
 * @param {object} element - Element to register
 * @param {string} element.type - One of ELEMENT_TYPES
 * @param {number} [element.index] - Stave index (for STAVE type)
 * @param {object} [element.bounds] - Bounding box { x, y, width, height } or bracket bounds
 * @param {number} [element.centerY] - Center Y coordinate (for STAVE type)
 * @param {string} [element.id] - Unique identifier (for BRACKET type)
 * @param {object} [element.center] - Circle center { x, y } (for HANDLE type)
 * @param {number} [element.radius] - Circle radius (for HANDLE type)
 */
export function registerElement(element) {
  elementRegistry.value.push(element);
}

/**
 * Clear all registered elements
 * Must be called at the start of each render cycle
 */
export function clearRegistry() {
  elementRegistry.value = [];
}

/**
 * Get the current number of registered elements
 * Useful for debugging and testing
 * @returns {number}
 */
export function getRegistrySize() {
  return elementRegistry.value.length;
}

/**
 * Find the topmost element at the given canvas coordinates
 * Returns the last registered element at the point (highest z-order)
 *
 * @param {number} x - Canvas X coordinate
 * @param {number} y - Canvas Y coordinate
 * @returns {object|null} The element at the point, or null if none
 */
export function findElementAt(x, y) {
  // Iterate in reverse (last registered = on top = highest priority)
  for (let i = elementRegistry.value.length - 1; i >= 0; i--) {
    const element = elementRegistry.value[i];
    if (isPointInElement(x, y, element)) {
      return element;
    }
  }
  return null;
}

/**
 * Find the topmost element of a specific type at the given coordinates.
 * Useful when interaction mode should prioritize a specific element type
 * over normal z-ordering.
 *
 * @param {number} x
 * @param {number} y
 * @param {string} type
 * @returns {object|null}
 */
export function findElementAtByType(x, y, type) {
  for (let i = elementRegistry.value.length - 1; i >= 0; i--) {
    const element = elementRegistry.value[i];
    if (element.type === type && isPointInElement(x, y, element)) {
      return element;
    }
  }
  return null;
}

/**
 * Test if a point is inside an element based on its type
 *
 * @param {number} px - Point X coordinate
 * @param {number} py - Point Y coordinate
 * @param {object} element - Element to test
 * @returns {boolean}
 */
function isPointInElement(px, py, element) {
  switch (element.type) {
    case ELEMENT_TYPES.STAVE:
      // Staves use rectangular bounds
      return isPointInRect(px, py, element.bounds);

    case ELEMENT_TYPES.BRACKET:
      // Brackets use vertical line detection with tolerance
      if (element.bounds && element.bounds.lineX !== undefined) {
        return isPointNearVerticalLine(
          px,
          py,
          element.bounds.lineX,
          element.bounds.lineTop,
          element.bounds.lineBottom,
          10 // 10px tolerance
        );
      }
      return false;

    case ELEMENT_TYPES.HANDLE:
      // Handles use circular hit area
      if (element.center && element.radius) {
        return isPointInCircle(px, py, element.center, element.radius);
      }
      return false;

    default:
      return false;
  }
}

/**
 * Composable hook for hit detection
 * Provides access to registry functions and element types
 *
 * @returns {object} Hit detection API
 */
export function useHitDetection() {
  return {
    ELEMENT_TYPES,
    registerElement,
    clearRegistry,
    getRegistrySize,
    findElementAt,
    findElementAtByType,
  };
}
