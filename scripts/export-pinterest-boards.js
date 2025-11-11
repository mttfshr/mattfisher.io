#!/usr/bin/env node

/**
 * Automated Pinterest Board Export
 * Uses Puppeteer to scroll and load all pins, then extracts with fetch()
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
 * Fetch all pins from a Pinterest board using Puppeteer to scroll and load all pins
 */
async function fetchBoardData(page, url) {
  console.log(`\n📌 Visiting: ${url}`);

  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });

    // Get board name from page title
    const boardName = await page.evaluate(() => {
      const title = document.title;
      return title.split('|')[0].trim();
    });

    console.log(`   Scrolling to load all pins...`);

    // Scroll to load ALL pins
    let previousHeight = 0;
    let scrollAttempts = 0;
    const maxScrollAttempts = 50; // Lots of scrolls to get all pins

    while (scrollAttempts < maxScrollAttempts) {
      // Get current scroll height
      const currentHeight = await page.evaluate(() => document.body.scrollHeight);

      // If height didn't change, we've loaded everything
      if (currentHeight === previousHeight) {
        break;
      }

      previousHeight = currentHeight;

      // Scroll to bottom
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

      // Wait for new content to load
      await new Promise(resolve => setTimeout(resolve, 2000));

      scrollAttempts++;
      process.stdout.write(`\r   Scrolled ${scrollAttempts} times...`);
    }

    console.log(`\r   Scrolling complete (${scrollAttempts} scrolls)                    `);

    // Extract all pin URLs
    const pinUrls = await page.evaluate(() => {
      const links = document.querySelectorAll('a[href*="/pin/"]');
      const urls = new Set();

      links.forEach(link => {
        const match = link.href.match(/\/pin\/(\d+)/);
        if (match) {
          urls.add(`https://www.pinterest.com/pin/${match[1]}/`);
        }
      });

      return Array.from(urls);
    });

    console.log(`   Found ${pinUrls.length} pins`);

    return { pinUrls, boardName };

  } catch (error) {
    throw new Error(`Failed to fetch board: ${error.message}`);
  }
}


/**
 * Extract pins from a Pinterest board
 */
async function exportBoard(page, url) {
  try {
    const boardData = await fetchBoardData(page, url);

    console.log(`   Board: "${boardData.boardName}"`);
    console.log(`   Pins: ${boardData.pinUrls.length}`);
    console.log(`   Extracting pin details...`);

    // Extract details from each pin
    const pinsWithDetails = [];
    for (let i = 0; i < boardData.pinUrls.length; i++) {
      const pinUrl = boardData.pinUrls[i];
      process.stdout.write(`\r   Progress: ${i + 1}/${boardData.pinUrls.length}`);

      const details = await extractPinDetails(pinUrl);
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
