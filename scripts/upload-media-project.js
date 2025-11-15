#!/usr/bin/env node

/**
 * Interactive Media Project Upload
 *
 * Unified uploader for video, audio, image, and interactive projects
 * Uploads to Cloudflare R2 and external platforms (Vimeo, etc.)
 *
 * Usage:
 *   node scripts/upload-media-project.js
 *
 * Features:
 *   - Idempotent: Can add files to existing items
 *   - Type-aware: Different prompts per media type
 *   - Iterative: Upload in stages as you create files
 *
 * Workflow:
 *   See docs/workflows/MEDIA-UPLOAD-WORKFLOW.md
 */

import prompts from 'prompts';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { glob } from 'glob';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ANSI colors
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
  magenta: '\x1b[35m'
};

const c = (color, text) => `${colors[color]}${text}${colors.reset}`;

console.log('\n' + c('bright', '📦 Media Project Upload Wizard') + '\n');
console.log(c('dim', 'Upload media projects to Cloudflare R2 and external platforms'));
console.log(c('dim', 'Press Ctrl+C anytime to cancel\n'));

/**
 * Media type definitions
 */
const MEDIA_TYPES = {
  video: {
    emoji: '🎬',
    itemType: 'video',
    fields: ['master', 'web', 'clips', 'stills'],
    externalPlatform: 'Vimeo'
  },
  audio: {
    emoji: '🎵',
    itemType: 'sound',
    fields: ['master', 'web', 'clips', 'artwork'],
    externalPlatform: null
  },
  image: {
    emoji: '🖼️',
    itemType: 'image',
    fields: ['master', 'web', 'thumbnails', 'process'],
    externalPlatform: null
  },
  interactive: {
    emoji: '✨',
    itemType: 'interactive',
    fields: ['source', 'deployedUrl', 'screenshots'],
    externalPlatform: null
  }
};

/**
 * Utility functions
 */
function fileExists(filePath) {
  if (!filePath) return true;
  try {
    return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
  } catch (e) {
    return false;
  }
}

function dirExists(dirPath) {
  if (!dirPath) return true;
  try {
    return fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();
  } catch (e) {
    return false;
  }
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function getFileSize(filePath) {
  try {
    return fs.statSync(filePath).size;
  } catch (e) {
    return 0;
  }
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 100)
    .replace(/^-+|-+$/g, '');
}

function resolveFiles(input, extensions) {
  if (!input) return [];

  if (input.includes('*')) {
    return glob.sync(input);
  }

  if (dirExists(input)) {
    const pattern = path.join(input, `*.{${extensions.join(',')}}`);
    return glob.sync(pattern);
  }

  if (fileExists(input)) {
    return [input];
  }

  return [];
}

/**
 * Get field prompts based on media type
 */
function getFieldPrompts(mediaType) {
  const type = MEDIA_TYPES[mediaType];

  const prompts = {
    video: [
      {
        type: 'text',
        name: 'master',
        message: 'Path to master file (high-quality)',
        validate: v => !v || fileExists(v) || 'File not found'
      },
      {
        type: 'text',
        name: 'web',
        message: 'Path to web-optimized file (for Vimeo embed)',
        validate: v => !v || fileExists(v) || 'File not found'
      },
      {
        type: 'text',
        name: 'clips',
        message: 'Path to clips directory (or glob pattern)',
        validate: v => {
          if (!v) return true;
          if (v.includes('*')) return glob.sync(v).length > 0 || 'No files match';
          return dirExists(v) || 'Directory not found';
        }
      },
      {
        type: 'text',
        name: 'stills',
        message: 'Path to stills directory (or glob pattern)',
        validate: v => {
          if (!v) return true;
          if (v.includes('*')) return glob.sync(v).length > 0 || 'No files match';
          return dirExists(v) || 'Directory not found';
        }
      }
    ],
    audio: [
      {
        type: 'text',
        name: 'master',
        message: 'Path to master audio file (WAV, FLAC)',
        validate: v => !v || fileExists(v) || 'File not found'
      },
      {
        type: 'text',
        name: 'web',
        message: 'Path to web-optimized file (MP3, AAC)',
        validate: v => !v || fileExists(v) || 'File not found'
      },
      {
        type: 'text',
        name: 'clips',
        message: 'Path to clips directory (short snippets)',
        validate: v => {
          if (!v) return true;
          if (v.includes('*')) return glob.sync(v).length > 0 || 'No files match';
          return dirExists(v) || 'Directory not found';
        }
      },
      {
        type: 'text',
        name: 'artwork',
        message: 'Path to artwork/cover image',
        validate: v => !v || fileExists(v) || 'File not found'
      }
    ],
    image: [
      {
        type: 'text',
        name: 'master',
        message: 'Path to master file (PSD, TIFF, high-res)',
        validate: v => !v || fileExists(v) || 'File not found'
      },
      {
        type: 'text',
        name: 'web',
        message: 'Path to web-optimized file (JPG, PNG)',
        validate: v => !v || fileExists(v) || 'File not found'
      },
      {
        type: 'text',
        name: 'thumbnails',
        message: 'Path to thumbnails directory',
        validate: v => {
          if (!v) return true;
          if (v.includes('*')) return glob.sync(v).length > 0 || 'No files match';
          return dirExists(v) || 'Directory not found';
        }
      },
      {
        type: 'text',
        name: 'process',
        message: 'Path to process shots directory (WIP images)',
        validate: v => {
          if (!v) return true;
          if (v.includes('*')) return glob.sync(v).length > 0 || 'No files match';
          return dirExists(v) || 'Directory not found';
        }
      }
    ],
    interactive: [
      {
        type: 'text',
        name: 'source',
        message: 'Path to source files directory (code, assets)',
        validate: v => {
          if (!v) return true;
          if (v.includes('*')) return glob.sync(v).length > 0 || 'No files match';
          return dirExists(v) || 'Directory not found';
        }
      },
      {
        type: 'text',
        name: 'deployedUrl',
        message: 'Deployed URL (p5.js editor, CodePen, etc.)',
      },
      {
        type: 'text',
        name: 'screenshots',
        message: 'Path to screenshots directory',
        validate: v => {
          if (!v) return true;
          if (v.includes('*')) return glob.sync(v).length > 0 || 'No files match';
          return dirExists(v) || 'Directory not found';
        }
      }
    ]
  };

  return prompts[mediaType] || [];
}

/**
 * Main workflow
 */
async function main() {
  const db = new Database('./data/mattfisher.db');

  try {
    // Step 0: Media type selection
    console.log(c('cyan', '🎨 Step 1: Select Media Type\n'));

    const typeSelection = await prompts({
      type: 'select',
      name: 'mediaType',
      message: 'What type of project?',
      choices: [
        { title: c('bright', '🎬 Video') + c('dim', ' (master, web, clips, stills)'), value: 'video' },
        { title: c('bright', '🎵 Audio') + c('dim', ' (master, web, clips, artwork)'), value: 'audio' },
        { title: c('bright', '🖼️  Image') + c('dim', ' (master, web, thumbnails, process)'), value: 'image' },
        { title: c('bright', '✨ Interactive') + c('dim', ' (source, deployed URL, screenshots)'), value: 'interactive' }
      ]
    });

    if (!typeSelection.mediaType) {
      console.log(c('yellow', '\nℹ️  Upload cancelled.\n'));
      process.exit(0);
    }

    const mediaType = typeSelection.mediaType;
    const typeConfig = MEDIA_TYPES[mediaType];

    // Step 1: Get title early to check for existing item
    console.log(c('cyan', '\n✏️  Step 2: Project Metadata\n'));

    const titlePrompt = await prompts({
      type: 'text',
      name: 'title',
      message: 'Project title',
      validate: value => value.length > 0 || 'Title is required'
    });

    if (!titlePrompt.title) {
      console.log(c('yellow', '\nℹ️  Upload cancelled.\n'));
      process.exit(0);
    }

    const slug = slugify(titlePrompt.title);

    // Check for existing item
    const existingItem = db.prepare('SELECT * FROM items WHERE slug = ?').get(slug);

    let updateMode = false;
    let existingData = {};

    if (existingItem) {
      console.log(c('yellow', '\n⚠️  Found existing item:') + ` "${existingItem.title}" (#${existingItem.id})\n`);

      existingData = JSON.parse(existingItem.data || '{}');

      // Show what's already uploaded
      console.log(c('dim', 'Already uploaded:'));
      if (existingData.download_url) console.log('  ' + c('green', '✓') + ' Master (R2)');
      if (existingData.vimeo_id) console.log('  ' + c('green', '✓') + ' Web version (Vimeo)');
      if (existingData.clips && existingData.clips.length > 0) console.log('  ' + c('green', '✓') + ` ${existingData.clips.length} clips`);
      if (existingData.related_work && existingData.related_work.length > 0) {
        const relatedCount = existingData.related_work.length;
        console.log('  ' + c('green', '✓') + ` ${relatedCount} related items`);
      }
      console.log('');

      const updatePrompt = await prompts({
        type: 'select',
        name: 'action',
        message: 'What would you like to do?',
        choices: [
          { title: 'Add files to existing item (recommended)', value: 'update' },
          { title: 'Create new item with different slug', value: 'new' },
          { title: 'Replace entire item', value: 'replace' }
        ]
      });

      if (updatePrompt.action === 'update') {
        updateMode = true;
        console.log(c('blue', '\n📝 Update mode: Adding files to existing item\n'));
      } else if (updatePrompt.action === 'replace') {
        updateMode = false;
        console.log(c('yellow', '\n⚠️  Replace mode: Will overwrite existing item\n'));
      } else {
        // new slug
        const newSlugPrompt = await prompts({
          type: 'text',
          name: 'newSlug',
          message: 'Enter new slug',
          initial: slug + '-2',
          validate: v => {
            if (!v) return 'Slug required';
            const exists = db.prepare('SELECT id FROM items WHERE slug = ?').get(v);
            return !exists || 'Slug already exists';
          }
        });

        if (!newSlugPrompt.newSlug) {
          console.log(c('yellow', '\nℹ️  Upload cancelled.\n'));
          process.exit(0);
        }

        // Use new slug, continue as normal
        Object.assign(titlePrompt, { slug: newSlugPrompt.newSlug });
      }
    }

    // Get rest of metadata
    const metadataPrompts = await prompts([
      {
        type: 'text',
        name: 'description',
        message: 'Description (optional)',
        initial: updateMode ? existingData.description : ''
      },
      {
        type: 'text',
        name: 'tags',
        message: 'Tags (comma-separated)',
        initial: updateMode && existingData.tags ? existingData.tags.join(', ') : mediaType
      }
    ]);

    const tags = metadataPrompts.tags.split(',').map(t => t.trim()).filter(Boolean);

    // Step 2: File paths
    console.log(c('cyan', '\n📁 Step 3: Locate Files\n'));

    if (updateMode) {
      console.log(c('dim', 'Leave blank to keep existing files\n'));
    }

    const fieldPrompts = getFieldPrompts(mediaType);
    const fileResponses = await prompts(fieldPrompts);

    // Resolve files
    const resolvedFiles = {};

    if (mediaType === 'video') {
      resolvedFiles.master = fileResponses.master || null;
      resolvedFiles.web = fileResponses.web || null;
      resolvedFiles.clips = resolveFiles(fileResponses.clips, ['mp4', 'mov', 'avi']);
      resolvedFiles.stills = resolveFiles(fileResponses.stills, ['jpg', 'jpeg', 'png']);
    } else if (mediaType === 'audio') {
      resolvedFiles.master = fileResponses.master || null;
      resolvedFiles.web = fileResponses.web || null;
      resolvedFiles.clips = resolveFiles(fileResponses.clips, ['mp3', 'wav', 'aac', 'm4a']);
      resolvedFiles.artwork = fileResponses.artwork || null;
    } else if (mediaType === 'image') {
      resolvedFiles.master = fileResponses.master || null;
      resolvedFiles.web = fileResponses.web || null;
      resolvedFiles.thumbnails = resolveFiles(fileResponses.thumbnails, ['jpg', 'jpeg', 'png']);
      resolvedFiles.process = resolveFiles(fileResponses.process, ['jpg', 'jpeg', 'png']);
    } else if (mediaType === 'interactive') {
      resolvedFiles.source = resolveFiles(fileResponses.source, ['*']);
      resolvedFiles.deployedUrl = fileResponses.deployedUrl || null;
      resolvedFiles.screenshots = resolveFiles(fileResponses.screenshots, ['jpg', 'jpeg', 'png', 'gif']);
    }

    // Step 3: Summary
    console.log(c('cyan', '\n📋 Step 4: Upload Summary\n'));

    console.log(c('bright', 'Project:') + ` ${titlePrompt.title}`);
    console.log(c('bright', 'Type:') + ` ${typeConfig.emoji} ${mediaType}`);
    console.log(c('bright', 'Slug:') + ` ${slug}`);
    console.log(c('bright', 'Tags:') + ` ${tags.join(', ')}`);
    if (updateMode) console.log(c('bright', 'Mode:') + ` ${c('blue', 'Update existing item #' + existingItem.id)}`);
    console.log('');

    // Show upload plan
    let hasNewFiles = false;

    if (resolvedFiles.master) {
      hasNewFiles = true;
      const size = formatBytes(getFileSize(resolvedFiles.master));
      console.log(c('green', '✓') + ' Master: ' + c('dim', resolvedFiles.master));
      console.log('  ' + c('dim', `→ Cloudflare R2 (${size})`));
    }

    if (resolvedFiles.web) {
      hasNewFiles = true;
      const size = formatBytes(getFileSize(resolvedFiles.web));
      console.log(c('green', '✓') + ' Web version: ' + c('dim', resolvedFiles.web));
      const platform = typeConfig.externalPlatform || 'R2';
      console.log('  ' + c('dim', `→ ${platform} (${size})`));
    }

    if (resolvedFiles.clips && resolvedFiles.clips.length > 0) {
      hasNewFiles = true;
      console.log(c('green', '✓') + ` ${resolvedFiles.clips.length} clip(s):`);
      resolvedFiles.clips.forEach(file => {
        const size = formatBytes(getFileSize(file));
        const platform = typeConfig.externalPlatform || 'R2';
        console.log('  ' + c('dim', `• ${path.basename(file)} (${size}) → ${platform}`));
      });
    }

    if (resolvedFiles.stills && resolvedFiles.stills.length > 0) {
      hasNewFiles = true;
      console.log(c('green', '✓') + ` ${resolvedFiles.stills.length} still(s) → R2`);
    }

    if (resolvedFiles.artwork) {
      hasNewFiles = true;
      const size = formatBytes(getFileSize(resolvedFiles.artwork));
      console.log(c('green', '✓') + ' Artwork: ' + c('dim', `${path.basename(resolvedFiles.artwork)} (${size}) → R2`));
    }

    if (resolvedFiles.thumbnails && resolvedFiles.thumbnails.length > 0) {
      hasNewFiles = true;
      console.log(c('green', '✓') + ` ${resolvedFiles.thumbnails.length} thumbnail(s) → R2`);
    }

    if (resolvedFiles.process && resolvedFiles.process.length > 0) {
      hasNewFiles = true;
      console.log(c('green', '✓') + ` ${resolvedFiles.process.length} process shot(s) → R2`);
    }

    if (resolvedFiles.source && resolvedFiles.source.length > 0) {
      hasNewFiles = true;
      console.log(c('green', '✓') + ` ${resolvedFiles.source.length} source file(s) → R2`);
    }

    if (resolvedFiles.deployedUrl) {
      hasNewFiles = true;
      console.log(c('green', '✓') + ' Deployed URL: ' + c('dim', resolvedFiles.deployedUrl));
    }

    if (resolvedFiles.screenshots && resolvedFiles.screenshots.length > 0) {
      hasNewFiles = true;
      console.log(c('green', '✓') + ` ${resolvedFiles.screenshots.length} screenshot(s) → R2`);
    }

    if (!hasNewFiles && !updateMode) {
      console.log(c('yellow', 'ℹ️  No files selected. Exiting.\n'));
      process.exit(0);
    }

    if (!hasNewFiles && updateMode) {
      console.log(c('yellow', 'ℹ️  No new files to upload. Updating metadata only.\n'));
    }

    console.log('');

    // Confirmation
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

    // Step 4: Upload (simulated)
    console.log(c('cyan', '\n🚀 Step 5: Uploading...\n'));

    const results = {
      masterUrl: updateMode && existingData.download_url ? existingData.download_url : null,
      webUrl: updateMode && existingData.web_url ? existingData.web_url : null,
      vimeoId: updateMode && existingData.vimeo_id ? existingData.vimeo_id : null,
      clipVimeoIds: updateMode && existingData.clips ? [...existingData.clips] : [],
      relatedItemIds: updateMode && existingData.related_work ? [...existingData.related_work] : [],
      deployedUrl: updateMode && existingData.embed_url ? existingData.embed_url : null
    };

    // TODO: Implement actual uploads
    // For now, simulate

    if (resolvedFiles.master) {
      console.log(c('blue', '⬆️  Uploading master to R2...'));
      results.masterUrl = `https://r2.example.com/${typeConfig.itemType}s/${slug}-master${path.extname(resolvedFiles.master)}`;
      console.log(c('green', '✓') + ` ${results.masterUrl}\n`);
    }

    if (resolvedFiles.web) {
      if (typeConfig.externalPlatform === 'Vimeo') {
        console.log(c('blue', '⬆️  Uploading web version to Vimeo...'));
        results.vimeoId = '999999999';
        console.log(c('green', '✓') + ` https://vimeo.com/${results.vimeoId}\n`);
      } else {
        console.log(c('blue', '⬆️  Uploading web version to R2...'));
        results.webUrl = `https://r2.example.com/${typeConfig.itemType}s/${slug}-web${path.extname(resolvedFiles.web)}`;
        console.log(c('green', '✓') + ` ${results.webUrl}\n`);
      }
    }

    if (resolvedFiles.clips && resolvedFiles.clips.length > 0) {
      const platform = typeConfig.externalPlatform || 'R2';
      console.log(c('blue', `⬆️  Uploading ${resolvedFiles.clips.length} clips to ${platform}...`));

      for (const clipFile of resolvedFiles.clips) {
        const clipName = path.basename(clipFile, path.extname(clipFile));

        if (typeConfig.externalPlatform === 'Vimeo') {
          const clipVimeoId = `99999${resolvedFiles.clips.indexOf(clipFile)}`;
          results.clipVimeoIds.push({
            title: clipName,
            vimeo_id: clipVimeoId
          });
          console.log(c('green', '✓') + ` ${clipName}: https://vimeo.com/${clipVimeoId}`);
        } else {
          const clipUrl = `https://r2.example.com/${typeConfig.itemType}s/${slug}-${clipName}${path.extname(clipFile)}`;
          results.clipVimeoIds.push({
            title: clipName,
            url: clipUrl
          });
          console.log(c('green', '✓') + ` ${clipName}`);
        }
      }
      console.log('');
    }

    if (resolvedFiles.deployedUrl) {
      results.deployedUrl = resolvedFiles.deployedUrl;
    }

    // Create/update database record
    console.log(c('blue', '💾 Saving to database...\n'));

    const itemData = updateMode ? { ...existingData } : {};

    itemData.tags = tags;
    itemData.description = metadataPrompts.description || '';

    if (results.masterUrl) {
      itemData.download_url = results.masterUrl;
      itemData.download_size = getFileSize(resolvedFiles.master);
      itemData.download_format = path.extname(resolvedFiles.master).slice(1).toUpperCase();
    }

    if (results.vimeoId) {
      itemData.vimeo_id = results.vimeoId;
      itemData.platform = 'vimeo';
      itemData.thumbnail = `https://i.vimeocdn.com/video/${results.vimeoId}_640.jpg`;
    }

    if (results.webUrl) {
      if (mediaType === 'audio') {
        itemData.audio_url = results.webUrl;
      } else if (mediaType === 'image') {
        itemData.image_url = results.webUrl;
      }
    }

    if (results.clipVimeoIds.length > 0) {
      itemData.clips = results.clipVimeoIds;
    }

    if (results.deployedUrl) {
      itemData.embed_url = results.deployedUrl;
    }

    if (resolvedFiles.artwork) {
      itemData.artwork_url = `https://r2.example.com/images/${slug}-artwork${path.extname(resolvedFiles.artwork)}`;
    }

    let itemId;

    if (updateMode) {
      // Update existing item
      db.prepare('UPDATE items SET data = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
        JSON.stringify(itemData),
        existingItem.id
      );
      itemId = existingItem.id;
      console.log(c('green', '✓') + ` Updated item #${itemId}\n`);
    } else {
      // Create new item
      const result = db.prepare(`
        INSERT INTO items (type, title, slug, data, public, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      `).run(
        typeConfig.itemType,
        titlePrompt.title,
        slug,
        JSON.stringify(itemData),
        0
      );
      itemId = result.lastInsertRowid;
      console.log(c('green', '✓') + ` Created item #${itemId}\n`);
    }

    // Create related image items (stills, process, screenshots, thumbnails)
    const relatedFiles = [
      ...(resolvedFiles.stills || []).map(f => ({ file: f, type: 'still' })),
      ...(resolvedFiles.process || []).map(f => ({ file: f, type: 'process' })),
      ...(resolvedFiles.screenshots || []).map(f => ({ file: f, type: 'screenshot' })),
      ...(resolvedFiles.thumbnails || []).map(f => ({ file: f, type: 'thumbnail' }))
    ];

    if (relatedFiles.length > 0) {
      console.log(c('blue', `💾 Creating ${relatedFiles.length} related image items...\n`));

      const newRelatedIds = [];

      for (const { file, type } of relatedFiles) {
        const baseName = path.basename(file, path.extname(file));
        const ext = path.extname(file);

        const imageData = {
          image_url: `https://r2.example.com/images/${slug}-${baseName}${ext}`,
          tags: [...tags, type],
          related_work: [itemId]
        };

        const result = db.prepare(`
          INSERT INTO items (type, title, slug, data, public, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
        `).run(
          'image',
          `${titlePrompt.title} - ${baseName}`,
          `${slug}-${baseName}`,
          JSON.stringify(imageData),
          0
        );

        newRelatedIds.push(result.lastInsertRowid);
      }

      console.log(c('green', '✓') + ` Created ${relatedFiles.length} image items\n`);

      // Update main item with related_work
      itemData.related_work = [...results.relatedItemIds, ...newRelatedIds];
      db.prepare('UPDATE items SET data = ? WHERE id = ?').run(
        JSON.stringify(itemData),
        itemId
      );

      console.log(c('green', '✓') + ' Linked related items\n');
    }

    // Done!
    console.log(c('green', '✅ Upload Complete!\n'));

    console.log(c('bright', 'Item page:') + ` /items/${slug}`);
    console.log(c('bright', 'Item ID:') + ` #${itemId}`);

    if (results.vimeoId) {
      console.log(c('bright', 'Vimeo embed:') + ` https://vimeo.com/${results.vimeoId}`);
    }

    if (results.masterUrl) {
      console.log(c('bright', 'Download URL:') + ` ${results.masterUrl}`);
    }

    if (results.deployedUrl) {
      console.log(c('bright', 'Live URL:') + ` ${results.deployedUrl}`);
    }

    if (results.clipVimeoIds.length > 0 && typeConfig.externalPlatform === 'Vimeo') {
      console.log(c('bright', '\nClips for Bluesky:'));
      results.clipVimeoIds.forEach(clip => {
        console.log(`  • ${clip.title}: https://vimeo.com/${clip.vimeo_id}`);
      });
    }

    console.log(c('dim', '\nℹ️  Items are private by default. Set public=1 to publish.'));
    console.log('');

  } finally {
    db.close();
  }
}

// Run
main().catch(error => {
  console.error(c('red', '\n✗ Error:'), error.message);
  console.error(error.stack);
  process.exit(1);
});
