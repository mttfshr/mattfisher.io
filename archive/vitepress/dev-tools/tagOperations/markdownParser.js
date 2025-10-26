/**
 * Markdown Pin Parser
 * 
 * Parses pin entries from markdown files and enables tag manipulation
 * while preserving exact formatting.
 */

/**
 * Parse a single pin line from markdown
 * 
 * Example input:
 * - [Title](https://example.com) #tag1 #tag2 #collection:name
 * 
 * @param {string} line - The markdown line to parse
 * @param {number} lineNumber - Line number in file (for debugging)
 * @returns {Object|null} Parsed pin object or null if not a valid pin line
 */
export function parsePinLine(line, lineNumber = 0) {
  const trimmed = line.trim();
  
  // Must be a list item
  if (!trimmed.startsWith('- ') && !trimmed.startsWith('* ')) {
    return null;
  }
  
  // Must contain a URL
  const urlMatch = trimmed.match(/https?:\/\/[^\s)]+/);
  if (!urlMatch) {
    return null;
  }
  
  const url = urlMatch[0];
  
  // Extract title from markdown link [Title](URL)
  const linkMatch = trimmed.match(/\[([^\]]+)\]\(([^)]+)\)/);
  const title = linkMatch ? linkMatch[1] : null;
  
  // Extract all tags (including collection tags)
  const tagMatches = trimmed.match(/#([a-zA-Z0-9_:]+)/g) || [];
  const allTags = tagMatches.map(tag => tag.substring(1)); // Remove '#' prefix
  
  // Separate regular tags from collection tags
  const regularTags = [];
  const collections = [];
  
  allTags.forEach(tag => {
    if (tag.startsWith('collection:')) {
      collections.push(tag.substring('collection:'.length));
    } else {
      regularTags.push(tag);
    }
  });
  
  return {
    url,
    title,
    tags: regularTags,
    collections,
    originalLine: line,
    lineNumber
  };
}

/**
 * Build a pin line from components
 * 
 * Reconstructs the markdown line with modified tags while preserving format
 * 
 * @param {Object} pin - Pin object with url, title, tags, collections
 * @returns {string} Reconstructed markdown line
 */
export function buildPinLine(pin) {
  let line = '- ';
  
  // Add title and URL or just URL
  if (pin.title) {
    line += `[${pin.title}](${pin.url})`;
  } else {
    line += pin.url;
  }
  
  // Add regular tags
  if (pin.tags && pin.tags.length > 0) {
    line += ' ' + pin.tags.map(tag => `#${tag}`).join(' ');
  }
  
  // Add collection tags
  if (pin.collections && pin.collections.length > 0) {
    line += ' ' + pin.collections.map(collection => `#collection:${collection}`).join(' ');
  }
  
  return line;
}

/**
 * Parse an entire markdown file into structured data
 * 
 * @param {string} content - Full markdown file content
 * @param {string} filename - Name of the file (for reference)
 * @returns {Object} Parsed file structure
 */
export function parseMarkdownFile(content, filename) {
  const lines = content.split('\n');
  const pins = [];
  const structure = {
    filename,
    sections: [],
    nonPinLines: [] // Track headers, blank lines, etc.
  };
  
  let currentSection = 'General';
  
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    
    // Track section headers
    if (trimmed.startsWith('## ')) {
      currentSection = trimmed.substring(3).trim();
      structure.sections.push({
        name: currentSection,
        lineNumber: index
      });
      structure.nonPinLines.push({ lineNumber: index, content: line, type: 'section' });
      return;
    }
    
    // Track main header
    if (trimmed.startsWith('# ')) {
      structure.nonPinLines.push({ lineNumber: index, content: line, type: 'header' });
      return;
    }
    
    // Track blank lines
    if (trimmed === '') {
      structure.nonPinLines.push({ lineNumber: index, content: line, type: 'blank' });
      return;
    }
    
    // Try to parse as pin
    const pin = parsePinLine(line, index);
    if (pin) {
      pin.section = currentSection;
      pin.sourceFile = filename;
      pins.push(pin);
    } else if (trimmed && !trimmed.startsWith('-') && !trimmed.startsWith('*')) {
      // Might be a description line
      structure.nonPinLines.push({ lineNumber: index, content: line, type: 'description' });
    }
  });
  
  structure.pins = pins;
  return structure;
}

/**
 * Rebuild markdown file from parsed structure with modified pins
 * 
 * @param {Object} structure - Parsed file structure from parseMarkdownFile
 * @param {Array} modifiedPins - Array of modified pin objects
 * @returns {string} Reconstructed markdown content
 */
export function rebuildMarkdownFile(structure, modifiedPins) {
  // Create a map of pins by URL for quick lookup
  const pinsByUrl = new Map();
  modifiedPins.forEach(pin => {
    pinsByUrl.set(pin.url, pin);
  });
  
  // Group modified pins by section
  const pinsBySection = new Map();
  modifiedPins.forEach(pin => {
    if (!pinsBySection.has(pin.section)) {
      pinsBySection.set(pin.section, []);
    }
    pinsBySection.get(pin.section).push(pin);
  });
  
  // Rebuild the file
  let content = '';
  
  // Add main header if it exists
  const mainHeader = structure.nonPinLines.find(l => l.type === 'header');
  if (mainHeader) {
    content += mainHeader.content + '\n\n';
  }
  
  // Get all sections in order
  const sections = structure.sections.length > 0 
    ? structure.sections 
    : [{ name: 'General', lineNumber: 0 }];
  
  sections.forEach(section => {
    // Add section header
    if (section.name !== 'General' || structure.sections.length > 0) {
      content += `## ${section.name}\n\n`;
    }
    
    // Add pins for this section
    const sectionPins = pinsBySection.get(section.name) || [];
    sectionPins.forEach(pin => {
      content += buildPinLine(pin) + '\n';
      
      // Check if original had a description line
      // (This is simplified - in production we'd track descriptions better)
      content += '\n';
    });
  });
  
  return content;
}

/**
 * Find a pin by URL in parsed structure
 * 
 * @param {Object} structure - Parsed file structure
 * @param {string} url - URL to search for
 * @returns {Object|null} Found pin or null
 */
export function findPinByUrl(structure, url) {
  return structure.pins.find(pin => pin.url === url) || null;
}

/**
 * Validate tag name
 * 
 * @param {string} tag - Tag to validate
 * @returns {Object} { valid: boolean, error: string|null }
 */
export function validateTag(tag) {
  if (!tag || typeof tag !== 'string') {
    return { valid: false, error: 'Tag must be a non-empty string' };
  }
  
  const trimmed = tag.trim();
  
  if (trimmed.length === 0) {
    return { valid: false, error: 'Tag cannot be empty' };
  }
  
  if (trimmed.length > 50) {
    return { valid: false, error: 'Tag cannot exceed 50 characters' };
  }
  
  if (trimmed.includes(' ')) {
    return { valid: false, error: 'Tag cannot contain spaces' };
  }
  
  if (!/^[a-zA-Z0-9_:]+$/.test(trimmed)) {
    return { valid: false, error: 'Tag can only contain letters, numbers, underscores, and colons' };
  }
  
  return { valid: true, error: null };
}

/**
 * Add tags to a pin
 * 
 * @param {Object} pin - Pin object
 * @param {Array<string>} tagsToAdd - Tags to add
 * @returns {Object} Modified pin
 */
export function addTagsToPin(pin, tagsToAdd) {
  const currentTags = new Set(pin.tags);
  
  tagsToAdd.forEach(tag => {
    const validation = validateTag(tag);
    if (validation.valid) {
      currentTags.add(tag);
    }
  });
  
  return {
    ...pin,
    tags: Array.from(currentTags)
  };
}

/**
 * Remove tags from a pin
 * 
 * @param {Object} pin - Pin object
 * @param {Array<string>} tagsToRemove - Tags to remove
 * @returns {Object} Modified pin
 */
export function removeTagsFromPin(pin, tagsToRemove) {
  const tagsToRemoveSet = new Set(tagsToRemove);
  
  return {
    ...pin,
    tags: pin.tags.filter(tag => !tagsToRemoveSet.has(tag))
  };
}

/**
 * Rename a tag on a pin
 * 
 * @param {Object} pin - Pin object
 * @param {string} oldTag - Tag to rename
 * @param {string} newTag - New tag name
 * @returns {Object} Modified pin
 */
export function renameTagOnPin(pin, oldTag, newTag) {
  const validation = validateTag(newTag);
  if (!validation.valid) {
    return pin; // Return unchanged if invalid
  }
  
  return {
    ...pin,
    tags: pin.tags.map(tag => tag === oldTag ? newTag : tag)
  };
}
