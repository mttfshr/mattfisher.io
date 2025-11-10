#!/usr/bin/env node
/**
 * Test Thumbnail Extraction Service
 * Tests OpenGraph and platform-specific thumbnail extraction
 *
 * Usage: node scripts/test-thumbnail-extraction.js
 *
 * Spec: 003-external-media-strategy
 */

import { extractThumbnailUrl, getPlaceholderThumbnail } from './services/thumbnail-extraction.js';

console.log('=== Thumbnail Extraction Service Test ===\n');

const testUrls = [
  {
    name: 'YouTube',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
  },
  {
    name: 'Vimeo',
    url: 'https://vimeo.com/148751763'
  },
  {
    name: 'GitHub Repo',
    url: 'https://github.com/anthropics/claude-code'
  },
  {
    name: 'Generic Website (OpenGraph)',
    url: 'https://www.nytimes.com'
  }
];

async function runTests() {
  for (const test of testUrls) {
    console.log(`\nTesting: ${test.name}`);
    console.log(`URL: ${test.url}`);
    console.log('---');

    try {
      const thumbnail = await extractThumbnailUrl(test.url);

      if (thumbnail) {
        console.log(`✓ SUCCESS: ${thumbnail}`);
      } else {
        console.log(`⊘ NO THUMBNAIL: Using placeholder`);
        console.log(`  Placeholder: ${getPlaceholderThumbnail()}`);
      }
    } catch (error) {
      console.error(`✗ ERROR: ${error.message}`);
      console.log(`  Fallback: ${getPlaceholderThumbnail()}`);
    }
  }

  console.log('\n=== Test Complete ===');
}

runTests().catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
});
