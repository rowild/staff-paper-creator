/**
 * Application Mode Composable
 * 
 * Manages the high-level mode of the application:
 * - CONFIG: Default mode for configuration settings
 * - BRACKETS: Interactive bracket placement mode
 * - TEXT: Future text editing mode
 * - ANNOTATIONS: Future annotations mode
 */

import { computed } from 'vue'
import { useMachine } from '@xstate/vue'
import { interactionMachine } from '../machines/interactionMachine'

/**
 * Application mode constants
 */
export const APP_MODES = Object.freeze({
  CONFIG: 'configMode',
  BRACKETS: 'bracketsMode',
  TEXT: 'textMode',
  ANNOTATIONS: 'annotationsMode'
})

/**
 * Composable for managing application mode and interaction state
 * 
 * @returns {object} Mode state and transition methods
 */
export function useAppMode() {
  // Create the XState machine instance
  // In XState v5 + @xstate/vue, useMachine returns { snapshot, send, actorRef }
  const { snapshot, send, actorRef } = useMachine(interactionMachine)
  
  // Helper to safely check state matches
  const matches = (stateValue) => {
    const s = snapshot.value
    return s && typeof s.matches === 'function' ? s.matches(stateValue) : false
  }
  
  // Helper to safely get context
  const getContext = () => {
    const s = snapshot.value
    return s?.context || {}
  }
  
  // Mode computed properties
  const currentMode = computed(() => {
    if (matches('configMode')) return APP_MODES.CONFIG
    if (matches('bracketsMode')) return APP_MODES.BRACKETS
    if (matches('textMode')) return APP_MODES.TEXT
    if (matches('annotationsMode')) return APP_MODES.ANNOTATIONS
    return APP_MODES.CONFIG
  })
  
  const isConfigMode = computed(() => matches('configMode'))
  const isBracketsMode = computed(() => matches('bracketsMode'))
  
  // Bracket mode sub-states
  const isBracketsIdle = computed(() => matches('bracketsMode.idle'))
  const isSelectingEnd = computed(() => matches('bracketsMode.selectingEnd'))
  const isBracketSelected = computed(() => matches('bracketsMode.bracketSelected'))
  const isDraggingHandle = computed(() => matches('bracketsMode.draggingHandle'))
  
  // Context accessors
  const selectedElement = computed(() => getContext().selectedElement)
  const hoveredElement = computed(() => getContext().hoveredElement)
  const hoveredBracket = computed(() => getContext().hoveredBracket)
  const bracketPreview = computed(() => getContext().bracketPreview)
  const selectedBracketType = computed(() => getContext().selectedBracketType)
  const dragCurrent = computed(() => getContext().dragCurrent)
  const activeHandle = computed(() => getContext().activeHandle)
  
  // Mode transitions
  const enterBracketsMode = () => send({ type: 'ENTER_BRACKETS_MODE' })
  const exitToConfigMode = () => send({ type: 'EXIT_MODE' })
  
  // Bracket mode actions
  const setBracketType = (type) => send({ type: 'SET_BRACKET_TYPE', bracketType: type })
  const hoverStave = (stave) => send({ type: 'HOVER_STAVE', stave })
  const hoverLeave = () => send({ type: 'HOVER_LEAVE' })
  const clickStave = (stave) => send({ type: 'CLICK_STAVE', stave })
  const clickBracket = (bracket) => send({ type: 'CLICK_BRACKET', bracket })
  const clickElsewhere = () => send({ type: 'CLICK_ELSEWHERE' })
  const startDragHandle = (position, handle) => send({ type: 'START_DRAG_HANDLE', position, handle })
  const dragMove = (position) => send({ type: 'DRAG_MOVE', position })
  const dragEnd = (position) => send({ type: 'DRAG_END', position })
  const cancel = () => send({ type: 'CANCEL' })
  const deleteBracket = () => send({ type: 'DELETE_BRACKET' })
  
  return {
    // Raw XState
    snapshot,
    send,
    actorRef,
    
    // Mode state
    currentMode,
    isConfigMode,
    isBracketsMode,
    
    // Bracket sub-states
    isBracketsIdle,
    isSelectingEnd,
    isBracketSelected,
    isDraggingHandle,
    
    // Context
    selectedElement,
    hoveredElement,
    hoveredBracket,
    bracketPreview,
    selectedBracketType,
    dragCurrent,
    activeHandle,
    
    // Mode transitions
    enterBracketsMode,
    exitToConfigMode,
    
    // Bracket actions
    setBracketType,
    hoverStave,
    hoverLeave,
    clickStave,
    clickBracket,
    clickElsewhere,
    startDragHandle,
    dragMove,
    dragEnd,
    cancel,
    deleteBracket
  }
}
