/**
 * Type-Specific Validators
 * Spec: 010-multi-type-creative-work
 * Task: T010-005
 * 
 * Validates item data structure based on content type.
 * Each type has specific required fields and data structures.
 */

/**
 * Validation result
 * @typedef {Object} ValidationResult
 * @property {boolean} valid - Whether validation passed
 * @property {Array<string>} errors - Array of error messages
 */

/**
 * Type-specific validators
 */
export const validators = {
  /**
   * Validate video data
   * Required: vimeo_id, duration, thumbnail
   */
  video(data) {
    const errors = [];
    
    if (!data.vimeo_id) {
      errors.push('vimeo_id required');
    }
    
    if (typeof data.duration !== 'number') {
      errors.push('duration must be number');
    }
    
    if (!data.thumbnail) {
      errors.push('thumbnail URL required');
    }
    
    return { valid: errors.length === 0, errors };
  },
  
  /**
   * Validate image data
   * Required: image_url, width, height
   */
  image(data) {
    const errors = [];
    
    if (!data.image_url) {
      errors.push('image_url required');
    }
    
    if (typeof data.width !== 'number') {
      errors.push('width must be number');
    }
    
    if (typeof data.height !== 'number') {
      errors.push('height must be number');
    }
    
    return { valid: errors.length === 0, errors };
  },
  
  /**
   * Validate sound data
   * Required: audio_url, duration
   */
  sound(data) {
    const errors = [];
    
    if (!data.audio_url) {
      errors.push('audio_url required');
    }
    
    if (typeof data.duration !== 'number') {
      errors.push('duration must be number');
    }
    
    return { valid: errors.length === 0, errors };
  },
  
  /**
   * Validate interactive data
   * Required: embed_url, interaction_type
   */
  interactive(data) {
    const errors = [];
    
    if (!data.embed_url) {
      errors.push('embed_url required');
    }
    
    if (!data.interaction_type) {
      errors.push('interaction_type required');
    }
    
    return { valid: errors.length === 0, errors };
  },
  
  /**
   * Validate post data
   * Required: content
   */
  post(data) {
    const errors = [];
    
    if (!data.content) {
      errors.push('content required');
    }
    
    return { valid: errors.length === 0, errors };
  },
  
  /**
   * Validate note data
   * Required: content
   */
  note(data) {
    const errors = [];
    
    if (!data.content) {
      errors.push('content required');
    }
    
    return { valid: errors.length === 0, errors };
  },
  
  /**
   * Validate pin data
   * Required: source_url
   */
  pin(data) {
    const errors = [];
    
    if (!data.source_url) {
      errors.push('source_url required');
    }
    
    return { valid: errors.length === 0, errors };
  },
  
  /**
   * Validate log data
   * Required: content
   */
  log(data) {
    const errors = [];
    
    if (!data.content) {
      errors.push('content required');
    }
    
    return { valid: errors.length === 0, errors };
  },
  
  /**
   * Validate item before save
   * @param {string} type - Item type
   * @param {Object} data - Item data
   * @returns {ValidationResult} Validation result with errors
   */
  validateItem(type, data) {
    if (!validators[type]) {
      return { valid: false, errors: [`Unknown type: ${type}`] };
    }
    
    return validators[type](data);
  }
};
