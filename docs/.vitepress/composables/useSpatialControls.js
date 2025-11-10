/**
 * useSpatialControls - Composable for managing spatial canvas controls
 *
 * Provides a communication bridge between the SpatialControlsFAB in the global
 * FABStack and the IdeaSpaceCanvas component. This allows the toolbar to remain
 * in the unified FABStack while controlling the canvas.
 */

import { ref, readonly } from 'vue'

// Global state for spatial controls
const handlers = ref({
  zoomIn: null,
  zoomOut: null,
  resetView: null,
  zoomTo: null,
  search: null,
  toggleHelp: null
})

const scale = ref(1.0)
const showKeyboardHelp = ref(false)

/**
 * Register control handlers from IdeaSpaceCanvas
 */
export function useSpatialControls() {
  function registerHandlers(newHandlers) {
    handlers.value = { ...newHandlers }
  }

  function updateScale(newScale) {
    scale.value = newScale
  }

  function updateHelpVisibility(visible) {
    showKeyboardHelp.value = visible
  }

  // Action triggers (called from FAB)
  function zoomIn() {
    if (handlers.value.zoomIn) {
      handlers.value.zoomIn()
    }
  }

  function zoomOut() {
    if (handlers.value.zoomOut) {
      handlers.value.zoomOut()
    }
  }

  function resetView() {
    if (handlers.value.resetView) {
      handlers.value.resetView()
    }
  }

  function zoomTo(newScale) {
    if (handlers.value.zoomTo) {
      handlers.value.zoomTo(newScale)
    }
  }

  function search(query) {
    if (handlers.value.search) {
      handlers.value.search(query)
    }
  }

  function toggleHelp() {
    if (handlers.value.toggleHelp) {
      handlers.value.toggleHelp()
    }
  }

  return {
    // Registration (for IdeaSpaceCanvas)
    registerHandlers,
    updateScale,
    updateHelpVisibility,

    // State (readonly for FAB)
    scale: readonly(scale),
    showKeyboardHelp: readonly(showKeyboardHelp),

    // Actions (for FAB to trigger)
    zoomIn,
    zoomOut,
    resetView,
    zoomTo,
    search,
    toggleHelp
  }
}
