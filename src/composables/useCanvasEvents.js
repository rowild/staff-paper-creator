/**
 * Canvas Events Composable
 * 
 * Handles mouse, touch, and keyboard events on the canvas.
 * Converts screen coordinates to canvas coordinates and sends
 * events to the XState interaction machine.
 * 
 * Only active when in brackets mode.
 */

import { ref, watch, onMounted, onUnmounted } from 'vue'
import { findElementAt, ELEMENT_TYPES } from './useHitDetection'

/**
 * Convert screen/page coordinates to canvas coordinates
 * Accounts for canvas scaling (display size vs buffer size)
 * 
 * @param {Event} e - Mouse or touch event
 * @param {HTMLCanvasElement} canvas - The canvas element
 * @returns {object} { x, y } in canvas coordinate space
 */
function toCanvasCoords(e, canvas) {
  const rect = canvas.getBoundingClientRect()
  
  // Canvas may be displayed at different size than its buffer
  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height
  
  // Handle both mouse and touch events
  const clientX = e.touches ? e.touches[0].clientX : e.clientX
  const clientY = e.touches ? e.touches[0].clientY : e.clientY
  
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY
  }
}

/**
 * Canvas events composable
 * 
 * @param {Ref} canvasRef - Vue ref to the canvas element
 * @param {Function} send - XState send function
 * @param {Ref<boolean>} isActive - Whether events should be processed (brackets mode)
 * @param {Ref<string|null>} selectedBracketType - Currently selected bracket type (null = none)
 * @param {Object} options - Optional callbacks
 * @param {Function} options.onDragEnd - Callback when handle drag ends: (handle, position) => void
 * @returns {object} Event handling API
 */
export function useCanvasEvents(canvasRef, send, isActive, selectedBracketType, options = {}) {
  const { onDragEnd } = options
  const isDragging = ref(false)
  
  // Track last hovered element to avoid redundant events
  let lastHoveredIndex = null
  let lastHoveredBracketId = null
  
  // Store active handle during drag so we can pass it in DRAG_END
  let activeHandleDuringDrag = null
  
  function handlePointerDown(e) {
    if (!isActive.value) return
    
    const canvas = canvasRef.value
    if (!canvas) return
    
    const coords = toCanvasCoords(e, canvas)
    const element = findElementAt(coords.x, coords.y)
    
    if (element) {
      if (element.type === ELEMENT_TYPES.STAVE) {
        // Only allow stave clicks if a bracket type is selected
        const bracketType = selectedBracketType?.value
        if (bracketType) {
          send({ type: 'CLICK_STAVE', stave: element })
        }
      } else if (element.type === ELEMENT_TYPES.BRACKET) {
        send({ type: 'CLICK_BRACKET', bracket: element })
      } else if (element.type === ELEMENT_TYPES.HANDLE) {
        isDragging.value = true
        activeHandleDuringDrag = element // Store for DRAG_END
        send({ type: 'START_DRAG_HANDLE', position: coords, handle: element })
      }
    } else {
      send({ type: 'CLICK_ELSEWHERE' })
    }
    
    // Prevent scrolling on touch devices
    if (e.touches) {
      e.preventDefault()
    }
  }
  
  function handlePointerMove(e) {
    if (!isActive.value) return
    
    const canvas = canvasRef.value
    if (!canvas) return
    
    const coords = toCanvasCoords(e, canvas)
    
    if (isDragging.value) {
      send({ type: 'DRAG_MOVE', position: coords })
    } else {
      // Hover detection
      const element = findElementAt(coords.x, coords.y)
      if (element && element.type === ELEMENT_TYPES.STAVE) {
        // Only send if different from last hover
        if (lastHoveredIndex !== element.index) {
          lastHoveredIndex = element.index
          lastHoveredBracketId = null
          canvas.style.cursor = 'default'
          send({ type: 'HOVER_STAVE', stave: element })
        }
      } else if (element && element.type === ELEMENT_TYPES.BRACKET) {
        // Bracket hover - change cursor and notify
        if (lastHoveredBracketId !== element.id) {
          lastHoveredBracketId = element.id
          lastHoveredIndex = null
          canvas.style.cursor = 'pointer'
          send({ type: 'HOVER_BRACKET', bracket: element })
        }
      } else if (element && element.type === ELEMENT_TYPES.HANDLE) {
        // Handle hover - different cursor based on handle type
        if (element.handleType === 'HORIZONTAL') {
          canvas.style.cursor = 'ew-resize'
        } else {
          canvas.style.cursor = 'ns-resize'
        }
        lastHoveredIndex = null
        lastHoveredBracketId = null
      } else {
        // Nothing hovered
        if (lastHoveredIndex !== null || lastHoveredBracketId !== null) {
          lastHoveredIndex = null
          lastHoveredBracketId = null
          canvas.style.cursor = 'default'
          send({ type: 'HOVER_LEAVE' })
        }
      }
    }
  }
  
  function handlePointerUp(e) {
    if (!isActive.value) return
    
    console.log('[useCanvasEvents] handlePointerUp, isDragging:', isDragging.value)
    
    if (isDragging.value) {
      const canvas = canvasRef.value
      if (canvas) {
        const coords = toCanvasCoords(e, canvas)
        console.log('[useCanvasEvents] Sending DRAG_END, handle:', activeHandleDuringDrag)
        send({ type: 'DRAG_END', position: coords, handle: activeHandleDuringDrag })
        
        // Call the callback for App.vue to handle bracket resize
        if (onDragEnd && activeHandleDuringDrag) {
          console.log('[useCanvasEvents] Calling onDragEnd callback')
          onDragEnd(activeHandleDuringDrag, coords)
        }
      }
      isDragging.value = false
      activeHandleDuringDrag = null // Clear after use
      console.log('[useCanvasEvents] Drag ended, isDragging now:', isDragging.value)
    }
  }
  
  function handlePointerLeave() {
    if (!isActive.value) return
    
    // Clear hover state when leaving canvas
    if (lastHoveredIndex !== null || lastHoveredBracketId !== null) {
      lastHoveredIndex = null
      lastHoveredBracketId = null
      send({ type: 'HOVER_LEAVE' })
    }
    
    // End any drag operation - send CANCEL to reset state machine
    if (isDragging.value) {
      console.log('[useCanvasEvents] handlePointerLeave during drag - sending CANCEL')
      send({ type: 'CANCEL' })
      isDragging.value = false
      activeHandleDuringDrag = null
    }
  }
  
  function handleKeyDown(e) {
    if (!isActive.value) return
    
    if (e.key === 'Escape') {
      console.log('[useCanvasEvents] CANCEL (Escape)')
      send({ type: 'CANCEL' })
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      // Only handle if not in an input field
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        console.log('[useCanvasEvents] DELETE_BRACKET')
        send({ type: 'DELETE_BRACKET' })
        e.preventDefault()
      }
    }
  }
  
  // Set up event listeners
  function attachListeners() {
    const canvas = canvasRef.value
    if (!canvas) return
    
    // Mouse events
    canvas.addEventListener('mousedown', handlePointerDown)
    canvas.addEventListener('mousemove', handlePointerMove)
    canvas.addEventListener('mouseup', handlePointerUp)
    canvas.addEventListener('mouseleave', handlePointerLeave)
    
    // Touch events
    canvas.addEventListener('touchstart', handlePointerDown, { passive: false })
    canvas.addEventListener('touchmove', handlePointerMove, { passive: false })
    canvas.addEventListener('touchend', handlePointerUp)
    
    // Keyboard (document level for Escape)
    document.addEventListener('keydown', handleKeyDown)
  }
  
  function detachListeners() {
    const canvas = canvasRef.value
    if (!canvas) return
    
    canvas.removeEventListener('mousedown', handlePointerDown)
    canvas.removeEventListener('mousemove', handlePointerMove)
    canvas.removeEventListener('mouseup', handlePointerUp)
    canvas.removeEventListener('mouseleave', handlePointerLeave)
    canvas.removeEventListener('touchstart', handlePointerDown)
    canvas.removeEventListener('touchmove', handlePointerMove)
    canvas.removeEventListener('touchend', handlePointerUp)
    document.removeEventListener('keydown', handleKeyDown)
  }
  
  onMounted(() => {
    attachListeners()
  })
  
  onUnmounted(() => {
    detachListeners()
  })
  
  // Re-attach if canvas ref changes
  watch(canvasRef, (newCanvas, oldCanvas) => {
    if (oldCanvas) {
      detachListeners()
    }
    if (newCanvas) {
      attachListeners()
    }
  })
  
  return {
    isDragging,
    toCanvasCoords
  }
}
