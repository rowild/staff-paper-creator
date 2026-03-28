/**
 * Interaction State Machine
 * 
 * XState v5 machine for managing canvas interaction states.
 * Handles mode switching, element selection, and drag operations.
 */

import { createMachine, assign } from 'xstate'

/**
 * The interaction state machine
 * 
 * States:
 * - configMode: Default, no canvas interaction
 * - bracketsMode: Interactive bracket placement
 *   - idle: Waiting for user action
 *   - selectingEnd: First stave selected, waiting for end stave
 *   - bracketSelected: A bracket is selected (show handles)
 *   - draggingHandle: Resizing a bracket via handle
 * - textMode: (future) Text box editing
 * - annotationsMode: (future) Annotations
 */
export const interactionMachine = createMachine({
  id: 'interaction',
  initial: 'configMode',
  
  context: {
    // Currently selected stave or bracket
    selectedElement: null,
    // Element under cursor (for highlighting)
    hoveredElement: null,
    // Starting point of drag operation
    dragOrigin: null,
    // Current drag position
    dragCurrent: null,
    // Preview bracket during creation
    bracketPreview: null,
    // Currently selected bracket type
    selectedBracketType: null,
    // Handle being dragged (for resize operations)
    activeHandle: null,
    // Bracket being hovered (for hit-area border)
    hoveredBracket: null
  },
  
  states: {
    // ═══════════════════════════════════════════════════════════════════
    // CONFIG MODE - Default state, no canvas interaction
    // ═══════════════════════════════════════════════════════════════════
    configMode: {
      on: {
        ENTER_BRACKETS_MODE: {
          target: 'bracketsMode',
          actions: assign({
            selectedElement: null,
            hoveredElement: null,
            bracketPreview: null
          })
        }
      }
    },
    
    // ═══════════════════════════════════════════════════════════════════
    // BRACKETS MODE - Interactive bracket placement and editing
    // ═══════════════════════════════════════════════════════════════════
    bracketsMode: {
      initial: 'idle',
      
      // Global transitions available from any bracket sub-state
      on: {
        EXIT_MODE: {
          target: 'configMode',
          actions: assign({
            selectedElement: null,
            hoveredElement: null,
            hoveredBracket: null,
            bracketPreview: null,
            dragOrigin: null,
            dragCurrent: null,
            activeHandle: null
          })
        },
        RESET_CREATION_STATE: {
          actions: assign({
            selectedElement: null,
            hoveredElement: null,
            hoveredBracket: null,
            bracketPreview: null,
            dragOrigin: null,
            dragCurrent: null,
            activeHandle: null
          })
        },
        SET_BRACKET_TYPE: {
          actions: assign({
            selectedBracketType: ({ event }) => event.bracketType
          })
        }
      },
      
      states: {
        // Waiting for user to click on a stave or bracket
        idle: {
          on: {
            HOVER_STAVE: {
              actions: assign({
                hoveredElement: ({ event }) => event.stave,
                hoveredBracket: null
              })
            },
            HOVER_BRACKET: {
              actions: assign({
                hoveredElement: null,
                hoveredBracket: ({ event }) => event.bracket
              })
            },
            HOVER_LEAVE: {
              actions: assign({
                hoveredElement: null,
                hoveredBracket: null
              })
            },
            CLICK_STAVE: {
              target: 'selectingEnd',
              actions: assign({
                selectedElement: ({ event }) => event.stave,
                bracketPreview: ({ event }) => ({
                  startIndex: event.stave.index,
                  endIndex: event.stave.index
                })
              })
            },
            CLICK_BRACKET: {
              target: 'bracketSelected',
              actions: assign({
                selectedElement: ({ event }) => event.bracket,
                hoveredElement: null,
                hoveredBracket: null
              })
            }
          }
        },
        
        // First stave selected, waiting for end stave
        selectingEnd: {
          on: {
            HOVER_STAVE: {
              actions: assign({
                hoveredElement: ({ event }) => event.stave,
                bracketPreview: ({ context, event }) => ({
                  startIndex: context.bracketPreview.startIndex,
                  endIndex: event.stave.index
                })
              })
            },
            HOVER_LEAVE: {
              actions: assign({
                hoveredElement: null
              })
            },
            CLICK_STAVE: {
              target: 'idle',
              // Note: The actual bracket creation is handled externally
              // via the onTransition callback or by watching state
              actions: assign({
                selectedElement: null,
                hoveredElement: null,
                // Finalize the preview with the clicked stave so creation
                // does not depend on a preceding hover event.
                bracketPreview: ({ context, event }) => ({
                  startIndex: context.bracketPreview.startIndex,
                  endIndex: event.stave.index
                })
              })
            },
            CANCEL: {
              target: 'idle',
              actions: assign({
                selectedElement: null,
                hoveredElement: null,
                bracketPreview: null
              })
            }
          }
        },
        
        // A bracket is selected (show handles for resizing)
        bracketSelected: {
          on: {
            CLICK_ELSEWHERE: {
              target: 'idle',
              actions: assign({
                selectedElement: null
              })
            },
            CLICK_BRACKET: {
              // Select a different bracket
              actions: assign({
                selectedElement: ({ event }) => event.bracket
              })
            },
            START_DRAG_HANDLE: {
              target: 'draggingHandle',
              actions: assign({
                dragOrigin: ({ event }) => event.position,
                dragCurrent: ({ event }) => event.position,
                activeHandle: ({ event }) => event.handle
              })
            },
            DELETE_BRACKET: {
              target: 'idle',
              // Note: Actual deletion handled externally
              actions: assign({
                selectedElement: null
              })
            }
          }
        },
        
        // Dragging a handle to resize bracket
        draggingHandle: {
          on: {
            DRAG_MOVE: {
              actions: assign({
                dragCurrent: ({ event }) => event.position
              })
            },
            DRAG_END: {
              target: 'bracketSelected',
              // Note: Actual bracket update handled externally
              actions: assign({
                dragOrigin: null,
                dragCurrent: null,
                activeHandle: null
              })
            },
            CANCEL: {
              target: 'bracketSelected',
              actions: assign({
                dragOrigin: null,
                dragCurrent: null,
                activeHandle: null
              })
            }
          }
        }
      }
    },
    
    // ═══════════════════════════════════════════════════════════════════
    // TEXT MODE - (Future) Text box editing
    // ═══════════════════════════════════════════════════════════════════
    textMode: {
      on: {
        EXIT_MODE: 'configMode'
      }
    },
    
    // ═══════════════════════════════════════════════════════════════════
    // ANNOTATIONS MODE - (Future) Annotations
    // ═══════════════════════════════════════════════════════════════════
    annotationsMode: {
      on: {
        EXIT_MODE: 'configMode'
      }
    }
  }
})
