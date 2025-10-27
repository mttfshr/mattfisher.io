/**
 * Environment Detection Utility
 * 
 * Detects whether code is running in Create mode (dev/local) or Show mode (production build).
 * 
 * Create Mode: Local development server where all features are available
 * - Full CRUD operations
 * - All items visible (public + private)
 * - Admin UI overlay
 * - Spatial canvas editor
 * 
 * Show Mode: Static production build with public content only
 * - Read-only presentation
 * - Public items only
 * - No admin features
 * - Curated collections
 */

/**
 * Check if running in Create mode (local development)
 * @returns {boolean} True if in Create mode, false otherwise
 */
export function isCreateMode() {
  // Check if running in Vite dev server
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return import.meta.env.DEV === true;
  }
  
  // Fallback: check Node environment variable
  if (typeof process !== 'undefined' && process.env) {
    return process.env.NODE_ENV === 'development';
  }
  
  // Default to Show mode if unable to determine
  return false;
}

/**
 * Check if running in Show mode (production build)
 * @returns {boolean} True if in Show mode, false otherwise
 */
export function isShowMode() {
  return !isCreateMode();
}

/**
 * Get the current mode as a string
 * @returns {'create'|'show'} The current mode
 */
export function getCurrentMode() {
  return isCreateMode() ? 'create' : 'show';
}

/**
 * Execute code only in Create mode
 * @param {Function} callback - Function to execute in Create mode
 * @returns {any} Result of callback if in Create mode, undefined otherwise
 */
export function onlyInCreateMode(callback) {
  if (isCreateMode()) {
    return callback();
  }
  return undefined;
}

/**
 * Execute code only in Show mode
 * @param {Function} callback - Function to execute in Show mode
 * @returns {any} Result of callback if in Show mode, undefined otherwise
 */
export function onlyInShowMode(callback) {
  if (isShowMode()) {
    return callback();
  }
  return undefined;
}

/**
 * Get environment-specific configuration
 * @returns {Object} Configuration object
 */
export function getEnvConfig() {
  return {
    mode: getCurrentMode(),
    isCreateMode: isCreateMode(),
    isShowMode: isShowMode(),
    // Add more environment-specific config as needed
  };
}
