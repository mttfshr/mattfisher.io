#!/usr/bin/env node

/**
 * Automated Pinterest Board Export
 * Uses Puppeteer to visit boards and extract pins
 *
 * Usage: node scripts/export-pinterest-boards.js <board-list.txt> [--output=./downloads]
 *
 * Board list format (one URL per line):
 *   https://www.pinterest.com/username/board-1/
 *   https://www.pinterest.com/username/board-2/
 *
 * Spec: 002-social-bookmark-sync
 */

import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

// Parse command line arguments
const args = process.argv.slice(2);
const boardListFile = args.find(arg => !arg.startsWith('--'));
const outputArg = args.find(arg => arg.startsWith('--output='));
const outputDir = outputArg ? outputArg.split('=')[1] : './downloads';

if (!boardListFile) {
  console.error('Usage: node scripts/export-pinterest-boards.js <board-list.txt> [--output=./downloads]');
  console.error('');
  console.error('Board list format (one URL per line):');
  console.error('  https://www.pinterest.com/username/board-1/');
  console.error('  https://www.pinterest.com/username/board-2/');
  process.exit(1);
}

if (!fs.existsSync(boardListFile)) {
  console.error(`Error: File not found: ${boardListFile}`);
  process.exit(1);
}

// Create output directory
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Read board URLs
const boardUrls = fs.readFileSync(boardListFile, 'utf-8')
  .split('\n')
  .map(line => line.trim())
  .filter(line => line && !line.startsWith('#'));

console.log('=== Pinterest Board Export ===');
console.log(`Board list: ${boardListFile}`);
console.log(`Boards: ${boardUrls.length}`);
console.log(`Output: ${outputDir}`);
console.log('');

/**
 * Extract Open Graph image from source URL
 */
async function extractOGImage(page, sourceUrl) {
  try {
    await page.goto(sourceUrl, { waitUntil: 'networkidle2', timeout: 30000 });

    const ogImage = await page.evaluate(() => {
      // Try og:image first
      const ogImageTag = document.querySelector('meta[property="og:image"]');
      if (ogImageTag?.content) return ogImageTag.content;

      // Try twitter:image as fallback
      const twitterImageTag = document.querySelector('meta[name="twitter:image"]');
      if (twitterImageTag?.content) return twitterImageTag.content;

      return null;
    });

    return ogImage;
  } catch (error) {
    console.error(`     ⚠ Failed to extract OG image from source: ${error.message}`);
    return null;
  }
}

/**
 * Extract pin details from a Pinterest pin page
 */
async function extractPinDetails(page, pinUrl) {
  try {
    await page.goto(pinUrl, { waitUntil: 'networkidle2', timeout: 30000 });

    // Extract pin data
    const pinData = await page.evaluate(() => {
      // Find the "Visit" or external link button (original source)
      const visitButton = document.querySelector('a[data-test-id="visit-button"]') ||
                         document.querySelector('a[href]:not([href*="pinterest.com"])');
      const sourceUrl = visitButton?.href || null;

      // Find the main pin image (fallback)
      const pinImage = document.querySelector('img[src*="pinimg.com"]') ||
                      document.querySelector('img[alt]');
      const pinterestImageUrl = pinImage?.src || null;

      // Get title and description
      const titleEl = document.querySelector('h1') ||
                     document.querySelector('[data-test-id="pin-title"]');
      const title = titleEl?.textContent?.trim() || 'Untitled';

      const descEl = document.querySelector('[data-test-id="pin-description"]') ||
                    document.querySelector('div[data-test-id="pinDescription"]');
      const description = descEl?.textContent?.trim() || '';

      return { sourceUrl, pinterestImageUrl, title, description };
    });

    // Try to get OG image from source URL
    let imageUrl = pinData.pinterestImageUrl; // Default to Pinterest image
    if (pinData.sourceUrl) {
      const ogImage = await extractOGImage(page, pinData.sourceUrl);
      if (ogImage) {
        imageUrl = ogImage; // Use OG image if available
      }
    }

    return { success: true, ...pinData, imageUrl };
  } catch (error) {
    console.error(`     ⚠ Failed to extract details: ${error.message}`);
    return { success: false, sourceUrl: null, imageUrl: null, title: 'Untitled', description: '' };
  }
}

/**
 * Fetch and parse Pinterest board HTML
 */
async function fetchBoardData(url) {
  console.log(`\n📌 Fetching: ${url}`);

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();

    // Extract board name from title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const boardName = titleMatch
      ? titleMatch[1].split('|')[0].trim()
      : url.split('/').filter(x => x).pop();

    // Pinterest embeds data in a <script> tag with __PWS_DATA__
    // Look for the JSON data blob
    const scriptMatch = html.match(/<script[^>]*id="__PWS_DATA__"[^>]*>(.*?)<\/script>/s);

    let pinUrls = [];

    if (scriptMatch) {
      try {
        const data = JSON.parse(scriptMatch[1]);

        // Navigate the Pinterest data structure to find pins
        // Structure: props.initialReduxState.pins or similar
        const pins = extractPinsFromData(data);
        pinUrls = pins.map(pin => `https://www.pinterest.com/pin/${pin.id}/`);

        console.log(`   Found ${pinUrls.length} pins in JSON data`);
      } catch (e) {
        console.log(`   Failed to parse JSON data: ${e.message}`);
      }
    }

    // Fallback: extract pin URLs from HTML
    if (pinUrls.length === 0) {
      const pinMatches = html.matchAll(/\/pin\/(\d+)\//g);
      const pinIds = new Set();
      for (const match of pinMatches) {
        pinIds.add(match[1]);
      }
      pinUrls = Array.from(pinIds).map(id => `https://www.pinterest.com/pin/${id}/`);
      console.log(`   Extracted ${pinUrls.length} pins from HTML`);
    }

    return { pinUrls, boardName };
  } catch (error) {
    throw new Error(`Failed to fetch board: ${error.message}`);
  }
}

/**
 * Extract pin IDs from Pinterest JSON data structure
 */
function extractPinsFromData(data) {
  const pins = [];

  // Try to find pins in the data structure
  // Pinterest's structure can vary, so try multiple paths
  const tryPaths = [
    () => data?.props?.initialReduxState?.pins,
    () => data?.resourceResponses?.[0]?.response?.data,
    () => Object.values(data?.props?.initialReduxState?.resources || {})
          .flatMap(r => r?.data?.results || [])
  ];

  for (const tryPath of tryPaths) {
    try {
      const result = tryPath();
      if (result && Array.isArray(result) && result.length > 0) {
        return result;
      }
      if (result && typeof result === 'object') {
        const values = Object.values(result);
        if (values.length > 0 && values[0]?.id) {
          return values;
        }
      }
    } catch (e) {
      // Try next path
    }
  }

  return pins;
}

/**
 * Extract pins from a Pinterest board
 */
async function exportBoard(page, url) {
  try {
    const boardData = await fetchBoardData(url);

    console.log(`   Board: "${boardData.boardName}"`);
    console.log(`   Pins: ${boardData.pinUrls.length}`);
    console.log(`   Extracting pin details...`);

    // Extract details from each pin
    const pinsWithDetails = [];
    for (let i = 0; i < boardData.pinUrls.length; i++) {
      const pinUrl = boardData.pinUrls[i];
      process.stdout.write(`\r   Progress: ${i + 1}/${boardData.pinUrls.length}`);

      const details = await extractPinDetails(page, pinUrl);
      pinsWithDetails.push({
        pinterestUrl: pinUrl,
        ...details
      });

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    console.log(''); // New line after progress

    console.log(`   Extracted details for ${pinsWithDetails.filter(p => p.success).length} pins`);

    // Create enhanced bookmark HTML with JSON metadata
    const bookmarkEntries = pinsWithDetails.map(pin => {
      const href = pin.sourceUrl || pin.pinterestUrl;
      const title = pin.title || href.split('/').pop();

      // Store metadata as JSON in description field
      const metadata = JSON.stringify({
        pinterest_url: pin.pinterestUrl,
        image: pin.imageUrl,
        description: pin.description
      });

      return `    <DT><A HREF="${href}">${title}</A>\n    <DD>${metadata}`;
    }).join('\n');

    const html = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>
  <DT><H3>${boardData.boardName}</H3>
  <DL><p>
${bookmarkEntries}
  </DL><p>
</DL><p>`;

    // Save to file
    const filename = `pinterest-${boardData.boardName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    const filepath = path.join(outputDir, filename);
    fs.writeFileSync(filepath, html, 'utf-8');

    console.log(`   ✓ Saved: ${filename}`);

    return { success: true, boardName: boardData.boardName, pins: pinsWithDetails.length, filename };

  } catch (error) {
    console.error(`   ✗ ERROR: ${error.message}`);
    return { success: false, error: error.message };
  }
}

/**
 * Main export function
 */
async function exportBoards() {
  const stats = {
    total: boardUrls.length,
    success: 0,
    failed: 0,
    totalPins: 0
  };

  const results = [];

  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();

    // Set user agent to avoid bot detection
    await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

    // Process each board
    for (const url of boardUrls) {
      const result = await exportBoard(page, url);
      results.push({ url, ...result });

      if (result.success) {
        stats.success++;
        stats.totalPins += result.pins;
      } else {
        stats.failed++;
      }

      // Wait between boards to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

  } finally {
    await browser.close();
  }

  // Print summary
  console.log('\n=== Export Summary ===');
  console.log(`Boards processed: ${stats.total}`);
  console.log(`Success: ${stats.success}`);
  console.log(`Failed: ${stats.failed}`);
  console.log(`Total pins: ${stats.totalPins}`);
  console.log('');

  if (stats.success > 0) {
    console.log('Exported files:');
    results
      .filter(r => r.success)
      .forEach(r => console.log(`  - ${r.filename} (${r.pins} pins)`));
    console.log('');

    console.log('✓ Export complete!');
    console.log('');
    console.log('Each pin includes:');
    console.log('  - Original source URL (from "Visit Site" link)');
    console.log('  - Pinterest pin URL');
    console.log('  - Open Graph image from source (or Pinterest image as fallback)');
    console.log('  - Title and description');
    console.log('');
    console.log('Next step - import to database:');
    console.log(`  node scripts/import-bookmarks.js ${outputDir}/pinterest-*.html --source=pinterest`);
  }

  if (stats.failed > 0) {
    console.log('\nFailed boards:');
    results
      .filter(r => !r.success)
      .forEach(r => console.log(`  - ${r.url}: ${r.error}`));
  }
}

// Run export
exportBoards().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
