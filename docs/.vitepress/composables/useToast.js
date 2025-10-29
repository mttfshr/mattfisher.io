/**
 * Toast Notification Composable
 * Spec: 001 - Phase 8
 *
 * Simple toast notification system for success/error/info messages
 */

import { ref, readonly } from 'vue'

const toasts = ref([])
let nextId = 0

/**
 * Add a toast notification
 * @param {string} message - Toast message
 * @param {string} type - Toast type: 'success' | 'error' | 'info' | 'warning'
 * @param {number} duration - Auto-dismiss duration in ms (0 = no auto-dismiss)
 */
function addToast(message, type = 'info', duration = 3000) {
  const id = nextId++
  const toast = {
    id,
    message,
    type,
    visible: true
  }

  toasts.value.push(toast)

  if (duration > 0) {
    setTimeout(() => {
      removeToast(id)
    }, duration)
  }

  return id
}

/**
 * Remove a toast by ID
 */
function removeToast(id) {
  const index = toasts.value.findIndex(t => t.id === id)
  if (index !== -1) {
    toasts.value.splice(index, 1)
  }
}

/**
 * Clear all toasts
 */
function clearToasts() {
  toasts.value = []
}

/**
 * Convenience methods
 */
function success(message, duration = 3000) {
  return addToast(message, 'success', duration)
}

function error(message, duration = 5000) {
  return addToast(message, 'error', duration)
}

function info(message, duration = 3000) {
  return addToast(message, 'info', duration)
}

function warning(message, duration = 4000) {
  return addToast(message, 'warning', duration)
}

/**
 * Composable hook
 */
export function useToast() {
  return {
    toasts: readonly(toasts),
    addToast,
    removeToast,
    clearToasts,
    success,
    error,
    info,
    warning
  }
}
