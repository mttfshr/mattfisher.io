// Tag Operations Module - Markdown parsing and tag manipulation
// Handles all tag-related operations with markdown preservation

import fs from 'fs/promises'
import path from 'path'

/**
 * Parse a pin line from markdown
 * Format: - [Title](URL) #tag1 #tag2 #collection:name
 * 
 * @param {string} line - The markdown line to parse
 * @returns {Object|null} Parsed pin object or null if invalid
 */
export function parsePinLine(line) {
  const trimmed = line.trim()
  
  // Must start with list marker
  if (!trimmed.startsWith('- ') && !trimmed.startsWith('* ')) {
    return null
  }
  
  // Remove list marker
  const content = trimmed.substring(2).trim()
  
  // Extract URL (required)
  const urlMatch = content.match(/https?:\/\/[^\s)]+/)
  if (!urlMatch) {
    return null
  }
  const url = urlMatch[0]
  
  // Extract title from markdown link [Title](URL)
  const linkMatch = content.match(/\[([^\]]+)\]\(([^)]+)\)/)
  const title = linkMatch ? linkMatch[1] : null
  
  // Extract all tags (hashtags)
  const tagMatches = content.match(/#([a-zA-Z0-9_:]+)/g) || []
  const allTags = tagMatches.map(tag => tag.substring(1)) // Remove #
  
  // Separate collections from regular tags
  const collections = allTags
    .filter(tag => tag.startsWith('collection:'))
    .map(tag => tag.substring('collection:'.length))
  
  const tags = allTags.filter(tag => !tag.startsWith('collection:'))
  
  // Extract description (optional italics on next line handled separately)
  
  return {
    url,
    title,
    tags,
    collections,
    originalLine: line,
    listMarker: trimmed.startsWith('- ') ? '- ' : '* '
  }
}

/**
 * Rebuild a pin line from parsed data
 * Maintains original formatting style
 * 
 * @param {Object} pin - Parsed pin object
 * @returns {string} Rebuilt markdown line
 */
export function buildPinLine(pin) {
  let line = pin.listMarker
  
  // Add title and URL
  if (pin.title) {
    line += `[${pin.title}](${pin.url})`
  } else {
    line += pin.url
  }
  
  // Add regular tags (sorted for consistency)
  if (pin.tags && pin.tags.length > 0) {
    const sortedTags = [...pin.tags].sort()
    line += ' ' + sortedTags.map(tag => `#${tag}`).join(' ')
  }
  
  // Add collection tags (sorted for consistency)
  if (pin.collections && pin.collections.length > 0) {
    const sortedCollections = [...pin.collections].sort()
    line += ' ' + sortedCollections.map(c => `#collection:${c}`).join(' ')
  }
  
  return line
}

/**
 * Find all pins in a markdown file
 * 
 * @param {string} filePath - Path to markdown file
 * @returns {Promise<Array>} Array of pin objects with metadata
 */
export async function findPinsInFile(filePath) {
  const content = await fs.readFile(filePath, 'utf8')
  const lines = content.split('\n')
  const pins = []
  
  let currentSection = 'General'
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    
    if (!line.trim()) continue
    
    // Track sections (## Header)
    if (line.trim().startsWith('## ')) {
      currentSection = line.trim().substring(3).trim()
      continue
    }
    
    // Skip other headers
    if (line.trim().startsWith('#')) continue
    
    // Parse pin line
    const pin = parsePinLine(line)
    if (pin) {
      // Check for description on next line
      let description = ''
      if (i + 1 < lines.length) {
        const nextLine = lines[i + 1].trim()
        // Description is indented or starts with * and isn't a list item
        if (nextLine && !nextLine.startsWith('- ') && !nextLine.startsWith('* ') && !nextLine.startsWith('#')) {
          description = nextLine.replace(/^\*\s*/, '').replace(/\*$/, '').trim()
        }
      }
      
      pins.push({
        ...pin,
        section: currentSection,
        description,
        lineNumber: i,
        filePath
      })
    }
  }
  
  return pins
}

/**
 * Find a specific pin by URL across all markdown files
 * 
 * @param {string} url - URL to search for
 * @param {string} pinsDir - Directory containing pin markdown files
 * @returns {Promise<Object|null>} Pin object with file info or null
 */
export async function findPinByUrl(url, pinsDir) {
  const files = await fs.readdir(pinsDir)
  const mdFiles = files.filter(f => f.endsWith('.md') && f !== 'index.md')
  
  for (const file of mdFiles) {
    const filePath = path.join(pinsDir, file)
    const pins = await findPinsInFile(filePath)
    const pin = pins.find(p => p.url === url)
    
    if (pin) {
      return {
        ...pin,
        sourceFile: file
      }
    }
  }
  
  return null
}

/**
 * Find multiple pins by URLs
 * 
 * @param {Array<string>} urls - URLs to search for
 * @param {string} pinsDir - Directory containing pin markdown files
 * @returns {Promise<Array>} Array of found pins
 */
export async function findPinsByUrls(urls, pinsDir) {
  const results = []
  
  for (const url of urls) {
    const pin = await findPinByUrl(url, pinsDir)
    if (pin) {
      results.push(pin)
    }
  }
  
  return results
}

/**
 * Add tags to a pin
 * 
 * @param {Object} pin - Pin object
 * @param {Array<string>} tagsToAdd - Tags to add
 * @returns {Object} Modified pin object
 */
export function addTagsToPin(pin, tagsToAdd) {
  const existingTags = new Set(pin.tags || [])
  
  // Add new tags (avoid duplicates)
  tagsToAdd.forEach(tag => existingTags.add(tag))
  
  return {
    ...pin,
    tags: Array.from(existingTags).sort()
  }
}

/**
 * Remove tags from a pin
 * 
 * @param {Object} pin - Pin object
 * @param {Array<string>} tagsToRemove - Tags to remove
 * @returns {Object} Modified pin object
 */
export function removeTagsFromPin(pin, tagsToRemove) {
  const tagsToRemoveSet = new Set(tagsToRemove)
  const remainingTags = (pin.tags || []).filter(tag => !tagsToRemoveSet.has(tag))
  
  return {
    ...pin,
    tags: remainingTags.sort()
  }
}

/**
 * Rename a tag in a pin
 * 
 * @param {Object} pin - Pin object
 * @param {string} oldTag - Tag to rename
 * @param {string} newTag - New tag name
 * @returns {Object} Modified pin object
 */
export function renameTagInPin(pin, oldTag, newTag) {
  const tags = (pin.tags || []).map(tag => tag === oldTag ? newTag : tag)
  
  return {
    ...pin,
    tags: [...new Set(tags)].sort() // Remove duplicates and sort
  }
}

/**
 * Update a markdown file with modified pins
 * Preserves file structure and formatting
 * 
 * @param {string} filePath - Path to markdown file
 * @param {Array<Object>} modifiedPins - Array of modified pin objects
 * @returns {Promise<void>}
 */
export async function updatePinsInFile(filePath, modifiedPins) {
  const content = await fs.readFile(filePath, 'utf8')
  const lines = content.split('\n')
  
  // Create lookup map by line number
  const pinsByLine = new Map()
  modifiedPins.forEach(pin => {
    if (pin.filePath === filePath) {
      pinsByLine.set(pin.lineNumber, pin)
    }
  })
  
  // Replace modified lines
  for (let i = 0; i < lines.length; i++) {
    if (pinsByLine.has(i)) {
      const pin = pinsByLine.get(i)
      lines[i] = buildPinLine(pin)
    }
  }
  
  // Write back to file
  await fs.writeFile(filePath, lines.join('\n'), 'utf8')
}

/**
 * Validate tag format
 * 
 * @param {string} tag - Tag to validate
 * @returns {Object} { valid: boolean, error: string }
 */
export function validateTag(tag) {
  if (!tag || typeof tag !== 'string') {
    return { valid: false, error: 'Tag must be a non-empty string' }
  }
  
  if (tag.includes(' ')) {
    return { valid: false, error: 'Tags cannot contain spaces' }
  }
  
  if (!/^[a-zA-Z0-9_:]+$/.test(tag)) {
    return { valid: false, error: 'Tags can only contain letters, numbers, underscores, and colons' }
  }
  
  if (tag.length > 50) {
    return { valid: false, error: 'Tags must be 50 characters or less' }
  }
  
  return { valid: true }
}

/**
 * Validate an array of tags
 * 
 * @param {Array<string>} tags - Tags to validate
 * @returns {Object} { valid: boolean, errors: Array<string> }
 */
export function validateTags(tags) {
  const errors = []
  
  if (!Array.isArray(tags)) {
    return { valid: false, errors: ['Tags must be an array'] }
  }
  
  tags.forEach((tag, index) => {
    const result = validateTag(tag)
    if (!result.valid) {
      errors.push(`Tag ${index + 1} "${tag}": ${result.error}`)
    }
  })
  
  return {
    valid: errors.length === 0,
    errors
  }
}
