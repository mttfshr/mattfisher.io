# Pinterest Bookmark Export Guide

Since Pinterest API trial access was denied, use browser bookmark export as an alternative method to import your Pinterest boards.

## Quick Start

**Recommended: Automated Export** for multiple boards

1. Create a text file with your board URLs (one per line)
2. Run: `node scripts/export-pinterest-boards.js my-boards.txt`
3. Import: `node scripts/import-bookmarks.js ./downloads/pinterest-*.html --source=pinterest`

The automated script extracts:
- ✅ Original source URLs (not Pinterest URLs)
- ✅ Open Graph images from source sites
- ✅ Titles and descriptions
- ✅ Board organization

## Step 1: Export Pinterest Board as Bookmarks

Pinterest doesn't have a direct "export as HTML" feature, but you can use browser bookmarks:

### Option A: Manual Bookmark Creation (Recommended for small boards)

1. **Open your Pinterest board** in a browser
2. **Pin important items** to browser bookmarks:
   - Click a pin to open it
   - Bookmark the URL (Cmd+D / Ctrl+D)
   - Organize in a folder named after the board

3. **Export bookmarks**:
   - **Chrome**: ⋮ menu → Bookmarks → Bookmark Manager → ⋮ → Export bookmarks
   - **Firefox**: ☰ menu → Bookmarks → Manage Bookmarks → Import and Backup → Export Bookmarks to HTML
   - **Safari**: File → Export Bookmarks

### Option B: Automated Export (Recommended for multiple boards)

**For dozens of boards**, use the automated Puppeteer script:

#### Step 1: Get Your Board URLs

1. **Go to your Pinterest profile**
   - Visit `https://pinterest.com/[your-username]/boards/`
   - You'll see all your boards

2. **Copy board URLs**
   - Click on each board you want to export
   - Copy the URL from the address bar (looks like: `https://www.pinterest.com/username/board-name/`)
   - Paste into a text file (one URL per line)

**Example board list file** (`my-boards.txt`):
```text
https://www.pinterest.com/username/design-inspiration/
https://www.pinterest.com/username/recipes/
https://www.pinterest.com/username/travel-ideas/
https://www.pinterest.com/username/home-decor/
```

**Tip**: You can add comments with `#`:
```text
# My favorite boards
https://www.pinterest.com/username/design-inspiration/
https://www.pinterest.com/username/recipes/

# Work-related boards
https://www.pinterest.com/username/project-ideas/
```

#### Step 2: Run the Export Script

```bash
# Export to default ./downloads directory
node scripts/export-pinterest-boards.js my-boards.txt

# Or specify custom output directory
node scripts/export-pinterest-boards.js my-boards.txt --output=./pinterest-exports
```

**What happens:**
- The script visits each board in headless Chrome
- Scrolls to load pins (default: 3 scrolls, loads ~20-50 pins per board)
- Visits each pin individually to extract:
  - Original source URL from "Visit" button
  - Pinterest pin URL
  - Title and description from Pinterest
- Visits each source URL to extract Open Graph image (falls back to Pinterest image if unavailable)
- Saves everything as `pinterest-{board-name}.html` files with enhanced metadata

**Progress output:**
```
=== Pinterest Board Export ===
Board list: my-boards.txt
Boards: 4
Output: ./downloads

📌 Visiting: https://www.pinterest.com/username/design-inspiration/
   Scrolling to load pins...
   Board: "Design Inspiration"
   Pins: 47
   Extracting pin details...
   Progress: 47/47
   Extracted details for 47 pins
   ✓ Saved: pinterest-design-inspiration.html

... (continues for remaining boards)
```

#### Step 3: Import to Database

Once export is complete, import all boards:

```bash
# Preview first (dry run - no database changes)
node scripts/import-bookmarks.js ./downloads/pinterest-*.html --source=pinterest --dry-run

# Review the output, then import for real
node scripts/import-bookmarks.js ./downloads/pinterest-*.html --source=pinterest
```

**Import output:**
```
=== Browser Bookmark Import ===
Pattern: ./downloads/pinterest-*.html
Files: 4
Source: pinterest
Mode: LIVE

📁 Processing: pinterest-design-inspiration.html
   Board: "Design Inspiration"
   Pins: 47

   ✓ NEW: "Modern Minimalist Kitchen Design" (pin #142)
   ✓ NEW: "Scandinavian Living Room Ideas" (pin #143)
   ⊘ SKIP: "Industrial Loft Design" (already exists as pin #98)
   ...

=== Import Summary ===
Files processed: 4
Boards found: 4
Total bookmarks: 187
New pins: 184
Duplicates skipped: 3
Errors: 0

Board names:
  - Design Inspiration
  - Recipes
  - Travel Ideas
  - Home Decor

✓ Import complete!
```

#### Customizing Export Behavior

**Load more pins** by increasing scroll count:

Edit `scripts/export-pinterest-boards.js`, line ~71:
```javascript
// Change from 3 to 5 or 10 for more pins
for (let i = 0; i < 3; i++) {
```

**Note**: More scrolls = longer export time (roughly +30-60 seconds per additional scroll per board)

### Option C: Manual URL Collection (For larger boards)

#### Single Board Export:

1. **Get all pin URLs from a board**:
   - Visit your Pinterest board
   - Scroll to load all pins (or just scroll partway for a sample)
   - Right-click → Inspect
   - Run in Console:
     ```javascript
     // Extract all pin URLs from current board
     const pins = Array.from(document.querySelectorAll('a[href*="/pin/"]'))
       .map(a => a.href)
       .filter(url => url.includes('/pin/'))
       .filter((url, i, arr) => arr.indexOf(url) === i); // unique only

     // Get board name from page title or URL
     const boardName = document.title.split('|')[0].trim() ||
                      window.location.pathname.split('/').filter(x => x).pop();

     // Create bookmark HTML
     const html = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
     <META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
     <TITLE>Bookmarks</TITLE>
     <H1>Bookmarks</H1>
     <DL><p>
       <DT><H3>${boardName}</H3>
       <DL><p>
     ${pins.map(url => `    <DT><A HREF="${url}">${url.split('/').pop()}</A>`).join('\n')}
       </DL><p>
     </DL><p>`;

     // Download as file
     const blob = new Blob([html], { type: 'text/html' });
     const a = document.createElement('a');
     a.href = URL.createObjectURL(blob);
     a.download = `pinterest-${boardName.toLowerCase().replace(/\s+/g, '-')}.html`;
     a.click();

     console.log(`Exported ${pins.length} pins from "${boardName}"`);
     ```

2. This will download a `pinterest-{board-name}.html` file

3. **Repeat for each board** you want to export (takes ~5 seconds per board)

## Step 2: Import Bookmarks to mattfisher.io

```bash
# Dry run to preview
node scripts/import-bookmarks.js ~/Downloads/pinterest-board.html --source=pinterest --dry-run

# Actually import
node scripts/import-bookmarks.js ~/Downloads/pinterest-board.html --source=pinterest
```

## What Gets Imported

When using the automated export (Option B), pins include:
- **Original Source URL**: The "Visit Site" link from Pinterest (primary URL)
- **Pinterest URL**: The Pinterest pin URL (stored as metadata)
- **Thumbnail**: Open Graph image from source URL (falls back to Pinterest image)
- **Title**: Extracted from the pin
- **Description**: Pin description from Pinterest
- **Tags**: Automatically tagged with `pinterest`, board name, and domain
- **Type**: Created as `pin` items
- **Visibility**: Private by default

When using manual export (Option C), pins include:
- **URL**: The pin's URL
- **Title**: Extracted from bookmark or URL
- **Tags**: Automatically tagged with `pinterest` and domain name
- **Type**: Created as `pin` items
- **Visibility**: Private by default

## Duplicate Detection

The script checks for existing pins with matching `source_url` or `pinterest_url` to prevent duplicates. You can safely run the import multiple times - duplicate pins will be skipped.

## Performance & Timing

**Automated Export (Option B) timing:**
- Board visit: ~5 seconds
- Per pin extraction: ~3-5 seconds (visits pin + source URL for OG image)
- **Rough estimate**: ~3-5 minutes per 20-pin board

**Example:**
- 4 boards with 20 pins each = ~80 pins total
- Expected time: ~15-20 minutes
- Output: 4 HTML files ready to import

**Tips for faster exports:**
- Run during off-peak hours (less rate limiting)
- Use wired internet connection
- Close other browser tabs/apps

## Troubleshooting

### "Failed to extract details" warnings

**Cause**: Some Pinterest pins don't have a "Visit" button (text-only pins, deleted sources)

**Solution**: Script continues and saves what it can. Pinterest image is used as fallback.

### "Failed to extract OG image from source" warnings

**Cause**: Source website doesn't have Open Graph tags, blocks bots, or is offline

**Solution**: Script falls back to Pinterest image automatically. This is expected for ~10-20% of pins.

### Timeout errors

**Cause**: Slow network or Pinterest rate limiting

**Solutions**:
- Increase timeout in script (line ~62): `timeout: 60000` (60 seconds)
- Add longer delays between pins (line ~108): `setTimeout(resolve, 2000)` → `3000`
- Split board list into smaller files

### "No files found matching pattern"

**Cause**: Wrong output directory or glob pattern

**Solution**: Check the output directory specified in export script
```bash
# If you used --output=./pinterest-exports
node scripts/import-bookmarks.js ./pinterest-exports/pinterest-*.html --source=pinterest
```

### Browser crashes or "Target closed"

**Cause**: Insufficient memory for headless Chrome

**Solutions**:
- Close other applications
- Process fewer boards at once
- Add to script launch options: `args: ['--disable-dev-shm-usage']`

## Limitations

**Automated Export (Option B)**:
- Slower than API (visits each pin individually)
- Requires headless browser (Puppeteer)
- Manual process (can't auto-sync like other platforms)

**Manual Export (Option C)**:
- No automatic thumbnail extraction
- No board names (unless manually organized in bookmark folders)
- No pin descriptions (unless manually added to bookmarks)
- Very manual process

## Alternative: Stay with Working Platforms

If Pinterest import is too manual, focus on the platforms that work:
- ✅ YouTube (OAuth working)
- ✅ Spotify (OAuth working)
- ✅ Vimeo (OAuth working)
- ❌ Pinterest (API access denied)

## Future: If Pinterest Approves API Access

If Pinterest later approves trial access:
1. Update `PINTEREST_ACCESS_TOKEN` in `.env`
2. Run: `node scripts/sync-pinterest.js`
3. Automatic sync with thumbnails and metadata
