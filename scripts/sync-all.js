#!/usr/bin/env node
/**
 * Sync All Platforms
 * Runs sync for all configured platforms sequentially
 *
 * Usage: node scripts/sync-all.js [--dry-run] [--spotify-max=50] [--vimeo-max=50] [--youtube-max=50] [--pinterest-max=25]
 *
 * Spec: 002-social-bookmark-sync
 * Tasks: T028
 */

import { spawn } from 'child_process';

// Parse command line arguments
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');

const spotifyMax = parseInt(args.find(arg => arg.startsWith('--spotify-max='))?.split('=')[1]) || 500;
const vimeoMax = parseInt(args.find(arg => arg.startsWith('--vimeo-max='))?.split('=')[1]) || 500;
const youtubeMax = parseInt(args.find(arg => arg.startsWith('--youtube-max='))?.split('=')[1]) || 500;
const pinterestMax = parseInt(args.find(arg => arg.startsWith('--pinterest-max='))?.split('=')[1]) || 250;

console.log('=== Sync All Platforms ===');
console.log(`Mode: ${dryRun ? 'DRY RUN' : 'LIVE'}`);
console.log('');

const platforms = [
  { name: 'Spotify', script: 'scripts/sync-spotify.js', max: spotifyMax },
  { name: 'Vimeo', script: 'scripts/sync-vimeo.js', max: vimeoMax },
  { name: 'YouTube', script: 'scripts/sync-youtube.js', max: youtubeMax },
  { name: 'Pinterest', script: 'scripts/sync-pinterest.js', max: pinterestMax }
];

const results = {
  success: [],
  failed: []
};

/**
 * Run a sync script
 */
function runSync(platform) {
  return new Promise((resolve, reject) => {
    const args = [`--max=${platform.max}`];
    if (dryRun) {
      args.push('--dry-run');
    }

    console.log(`\n${'='.repeat(60)}`);
    console.log(`Syncing ${platform.name}...`);
    console.log(`${'='.repeat(60)}\n`);

    const child = spawn('node', [platform.script, ...args], {
      stdio: 'inherit'
    });

    child.on('close', (code) => {
      if (code === 0) {
        results.success.push(platform.name);
        resolve();
      } else {
        results.failed.push(platform.name);
        reject(new Error(`${platform.name} sync failed with code ${code}`));
      }
    });
  });
}

/**
 * Run all syncs sequentially
 */
async function syncAll() {
  for (const platform of platforms) {
    try {
      await runSync(platform);
    } catch (error) {
      console.error(`\n⚠️  ${error.message}`);
      console.log('Continuing with next platform...\n');
    }
  }

  // Print final summary
  console.log('\n' + '='.repeat(60));
  console.log('FINAL SUMMARY');
  console.log('='.repeat(60));
  console.log(`\n✅ Successful: ${results.success.length}/${platforms.length}`);
  if (results.success.length > 0) {
    results.success.forEach(name => console.log(`   - ${name}`));
  }

  if (results.failed.length > 0) {
    console.log(`\n❌ Failed: ${results.failed.length}/${platforms.length}`);
    results.failed.forEach(name => console.log(`   - ${name}`));
  }

  console.log('');
  if (dryRun) {
    console.log('DRY RUN - No changes made to database');
  } else {
    console.log('✓ All syncs complete!');
  }

  process.exit(results.failed.length > 0 ? 1 : 0);
}

// Run all syncs
syncAll().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
