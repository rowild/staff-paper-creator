/**
 * Application Mode Composable
 * 
 * Manages the high-level mode of the application:
 * - CONFIG: Default mode for configuration settings
 * - BRACKETS: Interactive bracket placement mode
 */

import { computed } from 'vue'
import { useMachine } from '@xstate/vue'
import { interactionMachine } from '../machines/interactionMachine'

/**
 * Composable for managing application mode and interaction state
 * 
 * @returns {object} Mode state and transition methods
 */
export function useAppMode() {
  // Create the XState machine instance
  const { snapshot, send } = useMachine(interactionMachine)
  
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
  
  const isBracketsMode = computed(() => matches('bracketsMode'))
  
  // Bracket mode sub-states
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
  
  const setBracketType = (type) => send({ type: 'SET_BRACKET_TYPE', bracketType: type })
  
  return {
    // Raw XState
    snapshot,
    send,
    isBracketsMode,
    
    // Bracket sub-states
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
  }
}
