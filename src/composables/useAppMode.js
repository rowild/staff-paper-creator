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
  const { state, send, actorRef } = useMachine(interactionMachine)
  
  // Mode computed properties
  const currentMode = computed(() => {
    if (state.value.matches('configMode')) return APP_MODES.CONFIG
    if (state.value.matches('bracketsMode')) return APP_MODES.BRACKETS
    if (state.value.matches('textMode')) return APP_MODES.TEXT
    if (state.value.matches('annotationsMode')) return APP_MODES.ANNOTATIONS
    return APP_MODES.CONFIG
  })
  
  const isConfigMode = computed(() => state.value.matches('configMode'))
  const isBracketsMode = computed(() => state.value.matches('bracketsMode'))
  
  // Bracket mode sub-states
  const isBracketsIdle = computed(() => state.value.matches('bracketsMode.idle'))
  const isSelectingEnd = computed(() => state.value.matches('bracketsMode.selectingEnd'))
  const isBracketSelected = computed(() => state.value.matches('bracketsMode.bracketSelected'))
  const isDraggingHandle = computed(() => state.value.matches('bracketsMode.draggingHandle'))
  
  // Context accessors
  const selectedElement = computed(() => state.value.context.selectedElement)
  const hoveredElement = computed(() => state.value.context.hoveredElement)
  const bracketPreview = computed(() => state.value.context.bracketPreview)
  const selectedBracketType = computed(() => state.value.context.selectedBracketType)
  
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
    state,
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
    bracketPreview,
    selectedBracketType,
    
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
