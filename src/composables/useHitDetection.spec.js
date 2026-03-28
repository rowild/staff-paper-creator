/**
 * Hit Detection Composable - Unit Tests
 * 
 * Tests for element registration and hit detection functions.
 */

import { describe, it, expect, beforeEach } from 'vitest'
import {
  ELEMENT_TYPES,
  registerElement,
  clearRegistry,
  getRegistrySize,
  findElementAt,
  findElementAtByType
} from './useHitDetection'

describe('useHitDetection', () => {
  // Clear registry before each test
  beforeEach(() => {
    clearRegistry()
  })

  describe('clearRegistry', () => {
    it('empties the registry', () => {
      registerElement({ type: ELEMENT_TYPES.STAVE, index: 0, bounds: { x: 0, y: 0, width: 100, height: 50 } })
      expect(getRegistrySize()).toBe(1)
      
      clearRegistry()
      expect(getRegistrySize()).toBe(0)
    })
  })

  describe('registerElement', () => {
    it('adds elements to the registry', () => {
      expect(getRegistrySize()).toBe(0)
      
      registerElement({ type: ELEMENT_TYPES.STAVE, index: 0, bounds: { x: 0, y: 0, width: 100, height: 50 } })
      expect(getRegistrySize()).toBe(1)
      
      registerElement({ type: ELEMENT_TYPES.STAVE, index: 1, bounds: { x: 0, y: 100, width: 100, height: 50 } })
      expect(getRegistrySize()).toBe(2)
    })
  })

  describe('findElementAt', () => {
    it('returns null when registry is empty', () => {
      expect(findElementAt(50, 50)).toBe(null)
    })

    it('finds a stave by rectangular bounds', () => {
      const stave = {
        type: ELEMENT_TYPES.STAVE,
        index: 0,
        bounds: { x: 100, y: 200, width: 500, height: 40 },
        centerY: 220
      }
      registerElement(stave)
      
      // Point inside stave bounds
      const found = findElementAt(300, 220)
      expect(found).not.toBe(null)
      expect(found.type).toBe(ELEMENT_TYPES.STAVE)
      expect(found.index).toBe(0)
    })

    it('returns null when point is outside all elements', () => {
      registerElement({
        type: ELEMENT_TYPES.STAVE,
        index: 0,
        bounds: { x: 100, y: 200, width: 500, height: 40 }
      })
      
      // Point outside stave bounds
      expect(findElementAt(50, 50)).toBe(null)
    })

    it('returns the topmost (last registered) element when overlapping', () => {
      // Register stave first (bottom layer)
      registerElement({
        type: ELEMENT_TYPES.STAVE,
        index: 0,
        bounds: { x: 100, y: 100, width: 200, height: 50 }
      })
      
      // Register handle on top (overlapping)
      const handle = {
        type: ELEMENT_TYPES.HANDLE,
        handleType: 'TOP',
        bracketId: 'group-1',
        center: { x: 150, y: 125 },
        radius: 10
      }
      registerElement(handle)
      
      // Point at handle center - should return handle (topmost)
      const found = findElementAt(150, 125)
      expect(found).not.toBe(null)
      expect(found.type).toBe(ELEMENT_TYPES.HANDLE)
    })

    it('can find a specific type even when another element is topmost', () => {
      registerElement({
        type: ELEMENT_TYPES.STAVE,
        index: 0,
        bounds: { x: 100, y: 100, width: 200, height: 50 }
      })

      registerElement({
        type: ELEMENT_TYPES.BRACKET,
        id: 'group-1',
        bounds: {
          lineX: 110,
          lineTop: 100,
          lineBottom: 150
        }
      })

      const topmost = findElementAt(110, 120)
      expect(topmost).not.toBe(null)
      expect(topmost.type).toBe(ELEMENT_TYPES.BRACKET)

      const stave = findElementAtByType(110, 120, ELEMENT_TYPES.STAVE)
      expect(stave).not.toBe(null)
      expect(stave.type).toBe(ELEMENT_TYPES.STAVE)
      expect(stave.index).toBe(0)
    })

    it('finds a handle by circular bounds', () => {
      registerElement({
        type: ELEMENT_TYPES.HANDLE,
        handleType: 'BOTTOM',
        center: { x: 50, y: 300 },
        radius: 8
      })
      
      // Point inside circle
      expect(findElementAt(52, 302)).not.toBe(null)
      
      // Point outside circle
      expect(findElementAt(70, 300)).toBe(null)
    })

    it('finds a bracket by vertical line proximity', () => {
      registerElement({
        type: ELEMENT_TYPES.BRACKET,
        id: 'group-1',
        bounds: {
          lineX: 80,
          lineTop: 100,
          lineBottom: 400
        }
      })
      
      // Point near the vertical line (within 10px tolerance)
      expect(findElementAt(85, 250)).not.toBe(null)
      
      // Point on the line
      expect(findElementAt(80, 250)).not.toBe(null)
      
      // Point too far from line
      expect(findElementAt(100, 250)).toBe(null)
      
      // Point above bracket
      expect(findElementAt(80, 50)).toBe(null)
    })
  })

  describe('ELEMENT_TYPES', () => {
    it('defines expected types', () => {
      expect(ELEMENT_TYPES.STAVE).toBe('STAVE')
      expect(ELEMENT_TYPES.BRACKET).toBe('BRACKET')
      expect(ELEMENT_TYPES.HANDLE).toBe('HANDLE')
    })

    it('is frozen (immutable)', () => {
      expect(Object.isFrozen(ELEMENT_TYPES)).toBe(true)
    })
  })
})
