# Pinterest Bookmark Export Guide

Since Pinterest API trial access was denied, use browser bookmark export as an alternative method to import your Pinterest boards.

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

1. **Create a board list file** with one URL per line:
   ```text
   # my-boards.txt
   https://www.pinterest.com/username/board-1/
   https://www.pinterest.com/username/board-2/
   https://www.pinterest.com/username/board-3/
   ```

2. **Run the export script**:
   ```bash
   node scripts/export-pinterest-boards.js my-boards.txt

   # Or specify custom output directory
   node scripts/export-pinterest-boards.js my-boards.txt --output=./pinterest-exports
   ```

3. **The script will**:
   - Visit each board automatically
   - Scroll to load pins
   - Visit each pin to extract:
     - Original source URL (from "Visit Site" link)
     - Pinterest pin URL
     - Title and description
   - Visit source URL to extract Open Graph image (falls back to Pinterest image if unavailable)
   - Save as `pinterest-{board-name}.html` files with enhanced metadata

4. **Import all boards at once**:
   ```bash
   # Preview first
   node scripts/import-bookmarks.js ./downloads/pinterest-*.html --source=pinterest --dry-run

   # Then import
   node scripts/import-bookmarks.js ./downloads/pinterest-*.html --source=pinterest
   ```

**Example output:**
```
=== Pinterest Board Export ===
Board list: my-boards.txt
Boards: 12
Output: ./downloads

📌 Visiting: https://www.pinterest.com/username/design-inspiration/
   Scrolling to load pins...
   Board: "Design Inspiration"
   Pins: 47
   Extracting pin details...
   Progress: 47/47
   Extracted details for 47 pins
   ✓ Saved: pinterest-design-inspiration.html

... (continues for all boards)

=== Export Summary ===
Boards processed: 12
Success: 12
Failed: 0
Total pins: 437

Exported files:
  - pinterest-design-inspiration.html (47 pins)
  - pinterest-recipes.html (83 pins)
  ...

✓ Export complete!

Next step - import to database:
  node scripts/import-bookmarks.js ./downloads/pinterest-*.html --source=pinterest
```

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

The script checks for existing pins with matching `source_url` or `pinterest_url` to prevent duplicates.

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
