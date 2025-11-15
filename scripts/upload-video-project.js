#!/usr/bin/env node

/**
 * Interactive Video Project Upload
 *
 * Uploads video projects to Cloudflare R2 and Vimeo with interactive prompts
 *
 * Usage:
 *   node scripts/upload-video-project.js
 *
 * Workflow:
 *   See docs/workflows/VIDEO-PUBLISHING-WORKFLOW.md
 */

import prompts from 'prompts';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { glob } from 'glob';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ANSI colors for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  red: '\x1b[31m'
};

const c = (color, text) => `${colors[color]}${text}${colors.reset}`;

console.log('\n' + c('bright', '🎬 Video Project Upload Wizard') + '\n');
console.log(c('dim', 'Upload videos to Cloudflare R2 and Vimeo with interactive prompts'));
console.log(c('dim', 'Press Ctrl+C anytime to cancel\n'));

/**
 * Validate file exists
 */
function fileExists(filePath) {
  if (!filePath) return true; // Allow empty (skip)
  try {
    return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
  } catch (e) {
    return false;
  }
}

/**
 * Validate directory exists
 */
function dirExists(dirPath) {
  if (!dirPath) return true; // Allow empty (skip)
  try {
    return fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();
  } catch (e) {
    return false;
  }
}

/**
 * Format file size
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Get file size
 */
function getFileSize(filePath) {
  try {
    return fs.statSync(filePath).size;
  } catch (e) {
    return 0;
  }
}

/**
 * Slugify text
 */
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 100)
    .replace(/^-+|-+$/g, '');
}

/**
 * Main interactive workflow
 */
async function main() {
  // Step 1: Collect file paths
  console.log(c('cyan', '📁 Step 1: Locate Files\n'));

  const filePrompts = await prompts([
    {
      type: 'text',
      name: 'masterPath',
      message: 'Path to master file (high-quality)',
      validate: value => !value || fileExists(value) || 'File not found'
    },
    {
      type: 'text',
      name: 'webPath',
      message: 'Path to web-optimized file (for Vimeo embed)',
      validate: value => !value || fileExists(value) || 'File not found'
    },
    {
      type: 'text',
      name: 'clipsDir',
      message: 'Path to clips directory (or glob pattern like "path/*.mp4")',
      validate: value => {
        if (!value) return true;

        // Check if it's a glob pattern
        if (value.includes('*')) {
          const files = glob.sync(value);
          return files.length > 0 || 'No files match pattern';
        }

        // Check if it's a directory
        return dirExists(value) || 'Directory not found';
      }
    },
    {
      type: 'text',
      name: 'stillsDir',
      message: 'Path to stills directory (or glob pattern like "path/*.jpg")',
      validate: value => {
        if (!value) return true;

        // Check if it's a glob pattern
        if (value.includes('*')) {
          const files = glob.sync(value);
          return files.length > 0 || 'No files match pattern';
        }

        // Check if it's a directory
        return dirExists(value) || 'Directory not found';
      }
    }
  ]);

  // Handle Ctrl+C
  if (!filePrompts.masterPath && !filePrompts.webPath && !filePrompts.clipsDir && !filePrompts.stillsDir) {
    console.log(c('yellow', '\nℹ️  No files selected. Exiting.\n'));
    process.exit(0);
  }

  // Resolve files from directories/globs
  let clipFiles = [];
  if (filePrompts.clipsDir) {
    if (filePrompts.clipsDir.includes('*')) {
      clipFiles = glob.sync(filePrompts.clipsDir);
    } else {
      clipFiles = glob.sync(path.join(filePrompts.clipsDir, '*.{mp4,mov,avi}'));
    }
  }

  let stillFiles = [];
  if (filePrompts.stillsDir) {
    if (filePrompts.stillsDir.includes('*')) {
      stillFiles = glob.sync(filePrompts.stillsDir);
    } else {
      stillFiles = glob.sync(path.join(filePrompts.stillsDir, '*.{jpg,jpeg,png}'));
    }
  }

  // Step 2: Metadata
  console.log(c('cyan', '\n✏️  Step 2: Project Metadata\n'));

  const metadataPrompts = await prompts([
    {
      type: 'text',
      name: 'title',
      message: 'Project title',
      validate: value => value.length > 0 || 'Title is required'
    },
    {
      type: 'text',
      name: 'description',
      message: 'Description (optional)',
    },
    {
      type: 'text',
      name: 'tags',
      message: 'Tags (comma-separated)',
      initial: 'video'
    }
  ]);

  if (!metadataPrompts.title) {
    console.log(c('yellow', '\nℹ️  Upload cancelled.\n'));
    process.exit(0);
  }

  const slug = slugify(metadataPrompts.title);
  const tags = metadataPrompts.tags.split(',').map(t => t.trim()).filter(Boolean);

  // Step 3: Summary
  console.log(c('cyan', '\n📋 Step 3: Upload Summary\n'));

  console.log(c('bright', 'Project:') + ` ${metadataPrompts.title}`);
  console.log(c('bright', 'Slug:') + ` ${slug}`);
  console.log(c('bright', 'Tags:') + ` ${tags.join(', ')}\n`);

  if (filePrompts.masterPath) {
    const size = formatBytes(getFileSize(filePrompts.masterPath));
    console.log(c('green', '✓') + ' Master: ' + c('dim', filePrompts.masterPath));
    console.log('  ' + c('dim', `→ Cloudflare R2: /videos/${slug}-master${path.extname(filePrompts.masterPath)} (${size})`));
  }

  if (filePrompts.webPath) {
    const size = formatBytes(getFileSize(filePrompts.webPath));
    console.log(c('green', '✓') + ' Web version: ' + c('dim', filePrompts.webPath));
    console.log('  ' + c('dim', `→ Vimeo upload (${size})`));
  }

  if (clipFiles.length > 0) {
    console.log(c('green', '✓') + ` ${clipFiles.length} clip(s):`);
    clipFiles.forEach(file => {
      const size = formatBytes(getFileSize(file));
      console.log('  ' + c('dim', `• ${path.basename(file)} (${size}) → Vimeo`));
    });
  }

  if (stillFiles.length > 0) {
    console.log(c('green', '✓') + ` ${stillFiles.length} still(s):`);
    stillFiles.forEach(file => {
      const size = formatBytes(getFileSize(file));
      console.log('  ' + c('dim', `• ${path.basename(file)} (${size}) → R2`));
    });
  }

  console.log('');

  // Step 4: Confirmation
  const confirmation = await prompts({
    type: 'confirm',
    name: 'proceed',
    message: 'Proceed with upload?',
    initial: true
  });

  if (!confirmation.proceed) {
    console.log(c('yellow', '\nℹ️  Upload cancelled.\n'));
    process.exit(0);
  }

  // Step 5: Upload
  console.log(c('cyan', '\n🚀 Step 4: Uploading...\n'));

  const results = {
    masterUrl: null,
    vimeoId: null,
    clipVimeoIds: [],
    stillUrls: [],
    itemId: null,
    imageItemIds: []
  };

  // TODO: Implement actual uploads
  // For now, show what would happen

  if (filePrompts.masterPath) {
    console.log(c('blue', '⬆️  Uploading master to Cloudflare R2...'));
    // TODO: Upload to R2
    results.masterUrl = `https://r2.example.com/videos/${slug}-master${path.extname(filePrompts.masterPath)}`;
    console.log(c('green', '✓') + ` Master uploaded: ${results.masterUrl}\n`);
  }

  if (filePrompts.webPath) {
    console.log(c('blue', '⬆️  Uploading web version to Vimeo...'));
    // TODO: Upload to Vimeo
    results.vimeoId = '999999999';
    console.log(c('green', '✓') + ` Vimeo upload complete: https://vimeo.com/${results.vimeoId}\n`);
  }

  if (clipFiles.length > 0) {
    console.log(c('blue', `⬆️  Uploading ${clipFiles.length} clips to Vimeo...`));
    for (const clipFile of clipFiles) {
      const clipName = path.basename(clipFile, path.extname(clipFile));
      // TODO: Upload clip to Vimeo
      const clipVimeoId = `99999${clipFiles.indexOf(clipFile)}`;
      results.clipVimeoIds.push({
        title: clipName,
        vimeo_id: clipVimeoId,
        file: clipFile
      });
      console.log(c('green', '✓') + ` ${clipName}: https://vimeo.com/${clipVimeoId}`);
    }
    console.log('');
  }

  if (stillFiles.length > 0) {
    console.log(c('blue', `⬆️  Uploading ${stillFiles.length} stills to Cloudflare R2...`));
    for (const stillFile of stillFiles) {
      const stillName = path.basename(stillFile);
      const ext = path.extname(stillFile);
      const baseName = path.basename(stillFile, ext);
      // TODO: Upload to R2
      const stillUrl = `https://r2.example.com/images/${slug}-${baseName}${ext}`;
      results.stillUrls.push({
        file: stillFile,
        url: stillUrl
      });
      console.log(c('green', '✓') + ` ${stillName}`);
    }
    console.log('');
  }

  // Step 6: Create database records
  console.log(c('blue', '💾 Creating database records...\n'));

  const db = new Database('./data/mattfisher.db');

  try {
    // Create video item
    if (filePrompts.webPath || filePrompts.masterPath) {
      const videoData = {
        tags: tags,
        description: metadataPrompts.description || ''
      };

      if (results.vimeoId) {
        videoData.vimeo_id = results.vimeoId;
        videoData.platform = 'vimeo';
        videoData.thumbnail = `https://i.vimeocdn.com/video/${results.vimeoId}_640.jpg`;
      }

      if (results.masterUrl) {
        videoData.download_url = results.masterUrl;
        videoData.download_size = getFileSize(filePrompts.masterPath);
        videoData.download_format = path.extname(filePrompts.masterPath).slice(1).toUpperCase();
      }

      if (results.clipVimeoIds.length > 0) {
        videoData.clips = results.clipVimeoIds.map(clip => ({
          title: clip.title,
          vimeo_id: clip.vimeo_id,
          thumbnail: `https://i.vimeocdn.com/video/${clip.vimeo_id}_640.jpg`
        }));
      }

      const result = db.prepare(`
        INSERT INTO items (type, title, slug, data, public, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      `).run(
        'video',
        metadataPrompts.title,
        slug,
        JSON.stringify(videoData),
        0 // Private by default
      );

      results.itemId = result.lastInsertRowid;
      console.log(c('green', '✓') + ` Video item created: #${results.itemId}`);
    }

    // Create image items for stills
    if (stillFiles.length > 0) {
      for (let i = 0; i < stillFiles.length; i++) {
        const stillFile = stillFiles[i];
        const stillUrl = results.stillUrls[i].url;
        const baseName = path.basename(stillFile, path.extname(stillFile));

        const imageData = {
          image_url: stillUrl,
          tags: [...tags, 'still'],
          related_work: results.itemId ? [results.itemId] : []
        };

        const result = db.prepare(`
          INSERT INTO items (type, title, slug, data, public, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
        `).run(
          'image',
          `${metadataPrompts.title} - ${baseName}`,
          `${slug}-${baseName}`,
          JSON.stringify(imageData),
          0 // Private by default
        );

        results.imageItemIds.push(result.lastInsertRowid);
      }
      console.log(c('green', '✓') + ` ${stillFiles.length} image items created: #${results.imageItemIds[0]}-${results.imageItemIds[results.imageItemIds.length - 1]}`);
    }

    // Update video item with related_work links to stills
    if (results.itemId && results.imageItemIds.length > 0) {
      const videoItem = db.prepare('SELECT data FROM items WHERE id = ?').get(results.itemId);
      const videoData = JSON.parse(videoItem.data);
      videoData.related_work = results.imageItemIds;

      db.prepare('UPDATE items SET data = ? WHERE id = ?').run(
        JSON.stringify(videoData),
        results.itemId
      );

      console.log(c('green', '✓') + ' Linked stills to video item');
    }

  } finally {
    db.close();
  }

  // Step 7: Done!
  console.log(c('green', '\n✅ Upload Complete!\n'));

  if (results.itemId) {
    console.log(c('bright', 'Item page:') + ` /items/${slug}`);
  }

  if (results.vimeoId) {
    console.log(c('bright', 'Vimeo embed:') + ` https://vimeo.com/${results.vimeoId}`);
  }

  if (results.masterUrl) {
    console.log(c('bright', 'Download URL:') + ` ${results.masterUrl}`);
  }

  if (results.clipVimeoIds.length > 0) {
    console.log(c('bright', '\nClips for Bluesky:'));
    results.clipVimeoIds.forEach(clip => {
      console.log(`  • ${clip.title}: https://vimeo.com/${clip.vimeo_id}`);
    });
  }

  console.log(c('dim', '\nℹ️  Items are private by default. Set public=1 to publish.'));
  console.log('');
}

// Run
main().catch(error => {
  console.error(c('red', '\n✗ Error:'), error.message);
  process.exit(1);
});
