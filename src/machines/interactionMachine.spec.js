/**
 * Interaction State Machine - Unit Tests
 * 
 * Tests for the XState interaction machine state transitions.
 */

import { describe, it, expect } from 'vitest'
import { createActor } from 'xstate'
import { interactionMachine } from './interactionMachine'

describe('interactionMachine', () => {
  describe('initial state', () => {
    it('starts in configMode', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      
      expect(actor.getSnapshot().matches('configMode')).toBe(true)
      
      actor.stop()
    })
    
    it('has correct initial context', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      
      const context = actor.getSnapshot().context
      expect(context.selectedElement).toBeNull()
      expect(context.hoveredElement).toBeNull()
      expect(context.bracketPreview).toBeNull()
      expect(context.selectedBracketType).toBeNull()
      
      actor.stop()
    })
  })
  
  describe('mode transitions', () => {
    it('transitions from configMode to bracketsMode', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      
      expect(actor.getSnapshot().matches('bracketsMode')).toBe(true)
      expect(actor.getSnapshot().matches('bracketsMode.idle')).toBe(true)
      
      actor.stop()
    })
    
    it('transitions from bracketsMode back to configMode', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      actor.send({ type: 'EXIT_MODE' })
      
      expect(actor.getSnapshot().matches('configMode')).toBe(true)
      
      actor.stop()
    })
    
    it('clears context when exiting brackets mode', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      actor.send({ type: 'CLICK_STAVE', stave: { index: 0 } })
      
      // Should have some context set
      expect(actor.getSnapshot().context.bracketPreview).not.toBeNull()
      
      actor.send({ type: 'EXIT_MODE' })
      
      // Context should be cleared
      const context = actor.getSnapshot().context
      expect(context.selectedElement).toBeNull()
      expect(context.hoveredElement).toBeNull()
      expect(context.bracketPreview).toBeNull()
      
      actor.stop()
    })

    it('can reset bracket creation state without leaving brackets mode', () => {
      const actor = createActor(interactionMachine)
      actor.start()

      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      actor.send({ type: 'SET_BRACKET_TYPE', bracketType: 'BRACE' })
      actor.send({ type: 'CLICK_STAVE', stave: { index: 0 } })

      expect(actor.getSnapshot().matches('bracketsMode.selectingEnd')).toBe(true)
      expect(actor.getSnapshot().context.selectedBracketType).toBe('BRACE')
      expect(actor.getSnapshot().context.bracketPreview).toEqual({
        startIndex: 0,
        endIndex: 0
      })

      actor.send({ type: 'RESET_CREATION_STATE' })

      expect(actor.getSnapshot().matches('bracketsMode.selectingEnd')).toBe(true)
      expect(actor.getSnapshot().context.selectedBracketType).toBe('BRACE')
      expect(actor.getSnapshot().context.selectedElement).toBeNull()
      expect(actor.getSnapshot().context.hoveredElement).toBeNull()
      expect(actor.getSnapshot().context.bracketPreview).toBeNull()

      actor.stop()
    })
  })
  
  describe('bracketsMode.idle', () => {
    it('tracks hovered stave', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      
      const stave = { index: 2, centerY: 200 }
      actor.send({ type: 'HOVER_STAVE', stave })
      
      expect(actor.getSnapshot().context.hoveredElement).toEqual(stave)
      
      actor.send({ type: 'HOVER_LEAVE' })
      
      expect(actor.getSnapshot().context.hoveredElement).toBeNull()
      
      actor.stop()
    })
    
    it('transitions to selectingEnd on stave click', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      
      const stave = { index: 1 }
      actor.send({ type: 'CLICK_STAVE', stave })
      
      expect(actor.getSnapshot().matches('bracketsMode.selectingEnd')).toBe(true)
      expect(actor.getSnapshot().context.selectedElement).toEqual(stave)
      expect(actor.getSnapshot().context.bracketPreview).toEqual({
        startIndex: 1,
        endIndex: 1
      })
      
      actor.stop()
    })
    
    it('transitions to bracketSelected on bracket click', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      
      const bracket = { id: 'bracket-1', startIndex: 0, endIndex: 3 }
      actor.send({ type: 'CLICK_BRACKET', bracket })
      
      expect(actor.getSnapshot().matches('bracketsMode.bracketSelected')).toBe(true)
      expect(actor.getSnapshot().context.selectedElement).toEqual(bracket)
      
      actor.stop()
    })
  })
  
  describe('bracketsMode.selectingEnd', () => {
    it('updates bracketPreview on hover', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      actor.send({ type: 'CLICK_STAVE', stave: { index: 1 } })
      
      actor.send({ type: 'HOVER_STAVE', stave: { index: 4 } })
      
      expect(actor.getSnapshot().context.bracketPreview).toEqual({
        startIndex: 1,
        endIndex: 4
      })
      
      actor.stop()
    })
    
    it('completes bracket on second stave click', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      actor.send({ type: 'CLICK_STAVE', stave: { index: 1 } })
      actor.send({ type: 'CLICK_STAVE', stave: { index: 4 } })
      
      expect(actor.getSnapshot().matches('bracketsMode.idle')).toBe(true)
      expect(actor.getSnapshot().context.bracketPreview).toEqual({
        startIndex: 1,
        endIndex: 4
      })
      
      actor.stop()
    })
    
    it('cancels on CANCEL event', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      actor.send({ type: 'CLICK_STAVE', stave: { index: 1 } })
      actor.send({ type: 'CANCEL' })
      
      expect(actor.getSnapshot().matches('bracketsMode.idle')).toBe(true)
      expect(actor.getSnapshot().context.bracketPreview).toBeNull()
      
      actor.stop()
    })
  })
  
  describe('bracketsMode.bracketSelected', () => {
    it('deselects on click elsewhere', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      actor.send({ type: 'CLICK_BRACKET', bracket: { id: 'b1' } })
      
      expect(actor.getSnapshot().matches('bracketsMode.bracketSelected')).toBe(true)
      
      actor.send({ type: 'CLICK_ELSEWHERE' })
      
      expect(actor.getSnapshot().matches('bracketsMode.idle')).toBe(true)
      expect(actor.getSnapshot().context.selectedElement).toBeNull()
      
      actor.stop()
    })
    
    it('transitions to draggingHandle on handle drag start', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      actor.send({ type: 'CLICK_BRACKET', bracket: { id: 'b1' } })
      
      const position = { x: 100, y: 200 }
      const handle = { type: 'TOP', bracketId: 'b1' }
      actor.send({ type: 'START_DRAG_HANDLE', position, handle })
      
      expect(actor.getSnapshot().matches('bracketsMode.draggingHandle')).toBe(true)
      expect(actor.getSnapshot().context.dragOrigin).toEqual(position)
      expect(actor.getSnapshot().context.activeHandle).toEqual(handle)
      
      actor.stop()
    })
  })
  
  describe('bracketsMode.draggingHandle', () => {
    it('updates drag position on move', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      actor.send({ type: 'CLICK_BRACKET', bracket: { id: 'b1' } })
      actor.send({ type: 'START_DRAG_HANDLE', position: { x: 100, y: 200 }, handle: { type: 'TOP' } })
      
      actor.send({ type: 'DRAG_MOVE', position: { x: 100, y: 300 } })
      
      expect(actor.getSnapshot().context.dragCurrent).toEqual({ x: 100, y: 300 })
      
      actor.stop()
    })
    
    it('completes drag on DRAG_END', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      actor.send({ type: 'CLICK_BRACKET', bracket: { id: 'b1' } })
      actor.send({ type: 'START_DRAG_HANDLE', position: { x: 100, y: 200 }, handle: { type: 'TOP' } })
      actor.send({ type: 'DRAG_END', position: { x: 100, y: 300 } })
      
      expect(actor.getSnapshot().matches('bracketsMode.bracketSelected')).toBe(true)
      expect(actor.getSnapshot().context.dragOrigin).toBeNull()
      expect(actor.getSnapshot().context.activeHandle).toBeNull()
      
      actor.stop()
    })
  })
  
  describe('bracket type selection', () => {
    it('allows changing bracket type in brackets mode', () => {
      const actor = createActor(interactionMachine)
      actor.start()
      actor.send({ type: 'ENTER_BRACKETS_MODE' })
      
      expect(actor.getSnapshot().context.selectedBracketType).toBeNull()
      
      actor.send({ type: 'SET_BRACKET_TYPE', bracketType: 'BRACE' })
      
      expect(actor.getSnapshot().context.selectedBracketType).toBe('BRACE')
      
      actor.stop()
    })
  })
})
