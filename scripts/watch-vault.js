#!/usr/bin/env node

/**
 * Watch vault for changes and auto-sync to database
 * 
 * Watches:
 * - mattfisher.io/notes/
 * - mattfisher.io/logs/
 * 
 * On any .md file change, triggers database sync
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sync } from './vault-to-db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Vault path
const VAULT_ROOT = path.join(
  process.env.HOME,
  'Library/Mobile Documents/iCloud~md~obsidian/Documents/Obsidian/mattfisher.io'
);

// Directories to watch
const WATCH_DIRS = ['notes', 'logs'];

// Debounce sync calls
let syncTimeout = null;
const DEBOUNCE_MS = 500;

function debouncedSync(changedFile) {
  clearTimeout(syncTimeout);
  syncTimeout = setTimeout(() => {
    console.log(`\n📝 Change detected: ${changedFile}`);
    sync();
  }, DEBOUNCE_MS);
}

function watch() {
  console.log('\n👁️  Watching vault for changes...\n');
  
  // Check vault exists
  if (!fs.existsSync(VAULT_ROOT)) {
    console.error(`❌ Vault not found at: ${VAULT_ROOT}`);
    process.exit(1);
  }
  
  const watchers = [];
  
  for (const dir of WATCH_DIRS) {
    const dirPath = path.join(VAULT_ROOT, dir);
    
    if (!fs.existsSync(dirPath)) {
      console.log(`⚠️  ${dir}/ doesn't exist yet, skipping`);
      continue;
    }
    
    console.log(`  Watching: ${dir}/`);
    
    // Watch directory recursively
    const watcher = fs.watch(
      dirPath,
      { recursive: true },
      (eventType, filename) => {
        // Only respond to .md file changes
        if (filename && filename.endsWith('.md')) {
          debouncedSync(filename);
        }
      }
    );
    
    watchers.push(watcher);
  }
  
  if (watchers.length === 0) {
    console.log('\n⚠️  No directories to watch');
    process.exit(0);
  }
  
  console.log('\n✓ Watcher active. Press Ctrl+C to stop.\n');
  
  // Keep process alive
  process.on('SIGINT', () => {
    console.log('\n\n👋 Stopping watcher...');
    watchers.forEach(w => w.close());
    process.exit(0);
  });
}

// Run
watch();
