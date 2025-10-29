/**
 * Development Mode Detection Composable
 * Spec: 007-collection-visibility-model
 * 
 * Provides consistent environment detection across the application.
 * 
 * In data loaders (Node.js context): use process.env.NODE_ENV
 * In components (browser context): use import.meta.env.DEV
 * 
 * Usage:
 * ```js
 * import { useDevMode } from '@composables/useDevMode';
 * 
 * const { isDev, isProduction } = useDevMode();
 * 
 * if (isDev.value) {
 *   // Show dev-only features
 * }
 * ```
 */

import { ref, computed } from 'vue';

/**
 * Check if running in development mode
 * @returns {Object} { isDev, isProduction }
 */
export function useDevMode() {
  // In browser context, import.meta.env.DEV is available
  // This is set by Vite and matches process.env.NODE_ENV in data loaders
  const isDev = ref(import.meta.env.DEV);
  
  const isProduction = computed(() => !isDev.value);
  
  return {
    isDev,
    isProduction
  };
}

/**
 * Check if running in development mode (non-reactive)
 * Use this in setup() when you don't need reactivity
 * @returns {boolean}
 */
export function isDevMode() {
  return import.meta.env.DEV;
}

/**
 * Check if running in production mode (non-reactive)
 * @returns {boolean}
 */
export function isProductionMode() {
  return import.meta.env.PROD;
}
