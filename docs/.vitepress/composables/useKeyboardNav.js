/**
 * Keyboard Navigation Composable
 * Provides keyboard shortcuts for Workbook and Idea-Space views
 *
 * Supported keys:
 * - Arrow Right (→): Next item
 * - Arrow Left (←): Previous item
 * - Escape: Exit/close
 * - Space: Play/pause media
 *
 * Usage:
 *   useKeyboardNav({
 *     onNext: () => navigateNext(),
 *     onPrevious: () => navigatePrev(),
 *     onEscape: () => close(),
 *     onPlayPause: () => togglePlay()
 *   })
 */

import { onMounted, onUnmounted } from 'vue'

export function useKeyboardNav(options = {}) {
  const {
    onNext,
    onPrevious,
    onEscape,
    onPlayPause,
    onHelp,
    enabled = true
  } = options

  /**
   * Handle keydown events
   * @param {KeyboardEvent} event
   */
  function handleKeyDown(event) {
    // Don't intercept if typing in an input/textarea
    const activeElement = document.activeElement
    const isInputFocused = activeElement &&
      (activeElement.tagName === 'INPUT' ||
       activeElement.tagName === 'TEXTAREA' ||
       activeElement.isContentEditable)

    if (isInputFocused) return
    if (!enabled) return

    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault()
        onNext?.()
        break

      case 'ArrowLeft':
        event.preventDefault()
        onPrevious?.()
        break

      case 'Escape':
        event.preventDefault()
        onEscape?.()
        break

      case ' ':
        // Space key
        event.preventDefault()
        onPlayPause?.()
        break

      case '?':
        // Show keyboard shortcuts help
        event.preventDefault()
        onHelp?.()
        break
    }
  }

  // Attach keyboard listener on mount
  onMounted(() => {
    window.addEventListener('keydown', handleKeyDown)
  })

  // Remove keyboard listener on unmount
  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown)
  })

  return {
    handleKeyDown
  }
}
