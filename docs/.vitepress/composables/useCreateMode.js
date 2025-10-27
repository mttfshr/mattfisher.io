/**
 * Create Mode Detection
 * 
 * Composable for detecting whether we're in Create mode (dev) or Show mode (production).
 * Used for conditional rendering of admin UI elements (Admin Overlay pattern).
 */

import { computed } from 'vue';

/**
 * Check if currently in Create mode (development)
 * @returns {Object} Object with isCreateMode boolean
 */
export function useCreateMode() {
  const isCreateMode = computed(() => import.meta.env.DEV);
  
  return {
    isCreateMode
  };
}
