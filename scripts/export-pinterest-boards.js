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
 * Extract Open Graph image from source URL HTML
 */
async function extractOGImage(sourceUrl) {
  try {
    const response = await fetch(sourceUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'text/html'
      },
      signal: AbortSignal.timeout(15000) // 15 second timeout
    });

    if (!response.ok) return null;

    const html = await response.text();

    // Try og:image first
    const ogMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
                    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    if (ogMatch) return ogMatch[1];

    // Try twitter:image as fallback
    const twitterMatch = html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i) ||
                         html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i);
    if (twitterMatch) return twitterMatch[1];

    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Extract pin details from a Pinterest pin page HTML
 */
async function extractPinDetails(pinUrl) {
  try {
    const response = await fetch(pinUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'text/html',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();

    // Extract JSON data from Pinterest's embedded script
    const scriptMatch = html.match(/<script[^>]*id="__PWS_DATA__"[^>]*>(.*?)<\/script>/s);

    let sourceUrl = null;
    let title = 'Untitled';
    let description = '';
    let pinterestImageUrl = null;

    if (scriptMatch) {
      try {
        const data = JSON.parse(scriptMatch[1]);

        // Try to find pin data in the JSON structure
        const pinData = findPinDataInJSON(data);

        if (pinData) {
          sourceUrl = pinData.link || pinData.domain || null;
          title = pinData.title || pinData.grid_title || 'Untitled';
          description = pinData.description || pinData.seo_description || '';

          // Get image from Pinterest's data
          const images = pinData.images?.orig || pinData.images?.['736x'] || pinData.images?.['564x'];
          pinterestImageUrl = images?.url || null;
        }
      } catch (e) {
        // Fall through to HTML parsing
      }
    }

    // Fallback: Parse HTML directly
    if (!sourceUrl) {
      const linkMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
      if (linkMatch) sourceUrl = linkMatch[1];
    }

    if (!title || title === 'Untitled') {
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (titleMatch) title = titleMatch[1].split('|')[0].trim();
    }

    if (!pinterestImageUrl) {
      const imgMatch = html.match(/<img[^>]+src=["']([^"']+pinimg\.com[^"']+)["']/i);
      if (imgMatch) pinterestImageUrl = imgMatch[1];
    }

    // Try to get OG image from source URL
    let imageUrl = pinterestImageUrl;
    if (sourceUrl && !sourceUrl.includes('pinterest.com')) {
      const ogImage = await extractOGImage(sourceUrl);
      if (ogImage) {
        imageUrl = ogImage;
      }
    }

    return {
      success: true,
      sourceUrl: sourceUrl && !sourceUrl.includes('pinterest.com') ? sourceUrl : null,
      pinterestImageUrl,
      title,
      description,
      imageUrl
    };
  } catch (error) {
    return { success: false, sourceUrl: null, imageUrl: null, title: 'Untitled', description: '' };
  }
}

/**
 * Find pin data in Pinterest's JSON structure
 */
function findPinDataInJSON(data) {
  // Try multiple paths to find pin data
  const tryPaths = [
    () => data?.props?.initialReduxState?.pins,
    () => data?.resourceResponses?.[0]?.response?.data,
    () => Object.values(data?.props?.initialReduxState?.resources || {})
          .find(r => r?.data)?.data
  ];

  for (const tryPath of tryPaths) {
    try {
      const result = tryPath();
      if (result) {
        // If it's an object with values, get the first value
        if (typeof result === 'object' && !Array.isArray(result)) {
          const values = Object.values(result);
          if (values.length > 0) return values[0];
        }
        // If it's an array, get first element
        if (Array.isArray(result) && result.length > 0) {
          return result[0];
        }
        // Otherwise return as-is
        return result;
      }
    } catch (e) {
      // Try next path
    }
  }

  return null;
}

/**
 * Extract board ID and username from URL
 */
function parseBoardUrl(url) {
  // URL format: https://www.pinterest.com/{username}/{board-name}/
  const match = url.match(/pinterest\.com\/([^\/]+)\/([^\/]+)/);
  if (!match) throw new Error('Invalid Pinterest board URL');
  return {
    username: match[1],
    boardSlug: match[2]
  };
}

/**
 * Fetch all pins from a Pinterest board using pagination
 */
async function fetchBoardData(url) {
  console.log(`\n📌 Fetching: ${url}`);

  try {
    // First, fetch the initial page to get board name and initial pins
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
    const scriptMatch = html.match(/<script[^>]*id="__PWS_DATA__"[^>]*>(.*?)<\/script>/s);

    let allPins = [];
    let bookmark = null;

    if (scriptMatch) {
      try {
        const data = JSON.parse(scriptMatch[1]);

        // Extract initial pins and bookmark for pagination
        const initialPins = extractPinsFromData(data);
        allPins = initialPins;

        // Look for bookmark in the data structure for pagination
        const resources = data?.props?.initialReduxState?.resources;
        if (resources) {
          for (const key in resources) {
            if (key.includes('BoardFeedResource') && resources[key]?.data?.bookmark) {
              bookmark = resources[key].data.bookmark;
              break;
            }
          }
        }

        console.log(`   Found ${allPins.length} pins in initial page`);

        // If there's a bookmark, fetch more pins using Pinterest's API
        if (bookmark) {
          const { username, boardSlug } = parseBoardUrl(url);
          let pageCount = 1;

          while (bookmark && pageCount < 50) { // Safety limit of 50 pages
            process.stdout.write(`\r   Fetching page ${pageCount + 1}...`);

            const morePins = await fetchBoardPage(username, boardSlug, bookmark);
            if (morePins.pins.length === 0) break;

            allPins = allPins.concat(morePins.pins);
            bookmark = morePins.bookmark;
            pageCount++;

            // Small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 500));
          }

          console.log(`\r   Found ${allPins.length} total pins (${pageCount} pages)`);
        }
      } catch (e) {
        console.log(`   Failed to parse JSON data: ${e.message}`);
      }
    }

    // Fallback: extract pin URLs from HTML if no JSON data
    if (allPins.length === 0) {
      const pinMatches = html.matchAll(/\/pin\/(\d+)\//g);
      const pinIds = new Set();
      for (const match of pinMatches) {
        pinIds.add(match[1]);
      }
      allPins = Array.from(pinIds).map(id => ({ id }));
      console.log(`   Extracted ${allPins.length} pins from HTML`);
    }

    const pinUrls = allPins.map(pin => `https://www.pinterest.com/pin/${pin.id}/`);
    return { pinUrls, boardName };

  } catch (error) {
    throw new Error(`Failed to fetch board: ${error.message}`);
  }
}

/**
 * Fetch a page of pins from Pinterest's API
 */
async function fetchBoardPage(username, boardSlug, bookmark) {
  try {
    // Pinterest's internal API endpoint
    const apiUrl = 'https://www.pinterest.com/resource/BoardFeedResource/get/';

    const options = {
      board_id: null,
      board_url: `/${username}/${boardSlug}/`,
      field_set_key: 'react_grid_pin',
      filter_section_pins: true,
      sort: 'default',
      layout: 'default',
      page_size: 25,
      redux_normalize_feed: true,
      bookmarks: [bookmark]
    };

    const params = new URLSearchParams({
      data: JSON.stringify({ options }),
      _: Date.now()
    });

    const response = await fetch(`${apiUrl}?${params}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const pins = data?.resource_response?.data || [];
    const nextBookmark = data?.resource?.options?.bookmarks?.[0];

    return {
      pins: pins,
      bookmark: nextBookmark
    };
  } catch (error) {
    return { pins: [], bookmark: null };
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
