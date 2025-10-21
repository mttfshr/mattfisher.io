/**
 * File Operations Module
 * 
 * Handles reading and writing markdown files for pin management
 */

import fs from 'fs/promises';
import path from 'path';
import { parseMarkdownFile, rebuildMarkdownFile } from './markdownParser.js';

const PINS_DIR = path.resolve(process.cwd(), 'docs/pins');

/**
 * Get list of all pin markdown files
 * 
 * @returns {Promise<Array<string>>} Array of filenames
 */
export async function getPinFiles() {
  const files = await fs.readdir(PINS_DIR);
  return files.filter(file => file.endsWith('.md') && file !== 'index.md');
}

/**
 * Read and parse a single pin file
 * 
 * @param {string} filename - Name of file to read
 * @returns {Promise<Object>} Parsed file structure
 */
export async function readPinFile(filename) {
  const filePath = path.join(PINS_DIR, filename);
  const content = await fs.readFile(filePath, 'utf8');
  return parseMarkdownFile(content, filename);
}

/**
 * Write a modified pin file
 * 
 * @param {string} filename - Name of file to write
 * @param {Object} structure - Parsed file structure
 * @param {Array} modifiedPins - Modified pin objects
 * @returns {Promise<void>}
 */
export async function writePinFile(filename, structure, modifiedPins) {
  const filePath = path.join(PINS_DIR, filename);
  const content = rebuildMarkdownFile(structure, modifiedPins);
  await fs.writeFile(filePath, content, 'utf8');
  console.log(`✅ Updated ${filename} with ${modifiedPins.length} pins`);
}

/**
 * Read all pin files and combine into single structure
 * 
 * @returns {Promise<Object>} Combined pins from all files
 */
export async function readAllPins() {
  const files = await getPinFiles();
  const allPins = [];
  const fileStructures = new Map();
  
  for (const filename of files) {
    const structure = await readPinFile(filename);
    fileStructures.set(filename, structure);
    allPins.push(...structure.pins);
  }
  
  return {
    pins: allPins,
    files: fileStructures,
    totalCount: allPins.length
  };
}

/**
 * Find which file contains a pin by URL
 * 
 * @param {string} url - URL to search for
 * @returns {Promise<Object|null>} { filename, structure, pin } or null
 */
export async function findPinFile(url) {
  const files = await getPinFiles();
  
  for (const filename of files) {
    const structure = await readPinFile(filename);
    const pin = structure.pins.find(p => p.url === url);
    
    if (pin) {
      return { filename, structure, pin };
    }
  }
  
  return null;
}

/**
 * Group pins by their source file
 * 
 * @param {Array<string>} urls - Array of pin URLs
 * @returns {Promise<Map>} Map of filename -> { structure, pins, urls }
 */
export async function groupPinsByFile(urls) {
  const urlSet = new Set(urls);
  const files = await getPinFiles();
  const grouped = new Map();
  
  for (const filename of files) {
    const structure = await readPinFile(filename);
    const matchingPins = structure.pins.filter(pin => urlSet.has(pin.url));
    
    if (matchingPins.length > 0) {
      grouped.set(filename, {
        structure,
        pins: matchingPins,
        urls: matchingPins.map(p => p.url)
      });
    }
  }
  
  return grouped;
}

/**
 * Write multiple files atomically (all or nothing)
 * 
 * @param {Map} fileOperations - Map of filename -> { structure, modifiedPins }
 * @returns {Promise<Object>} { success, filesModified, errors }
 */
export async function writeMultipleFiles(fileOperations) {
  const backups = new Map();
  const results = {
    success: true,
    filesModified: [],
    errors: []
  };
  
  try {
    // Create backups first
    for (const [filename] of fileOperations) {
      const filePath = path.join(PINS_DIR, filename);
      const backup = await fs.readFile(filePath, 'utf8');
      backups.set(filename, backup);
    }
    
    // Write all files
    for (const [filename, { structure, modifiedPins }] of fileOperations) {
      await writePinFile(filename, structure, modifiedPins);
      results.filesModified.push(filename);
    }
    
  } catch (error) {
    results.success = false;
    results.errors.push(error.message);
    
    // Rollback on error
    console.error('❌ Error writing files, rolling back...');
    for (const [filename, backup] of backups) {
      try {
        const filePath = path.join(PINS_DIR, filename);
        await fs.writeFile(filePath, backup, 'utf8');
      } catch (rollbackError) {
        console.error(`❌ Failed to rollback ${filename}:`, rollbackError);
      }
    }
  }
  
  return results;
}
