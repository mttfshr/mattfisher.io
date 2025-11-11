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

### Option B: Pinterest Board URL Collection (For larger boards)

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

#### Multiple Board Export:

**For dozens of boards**, use this workflow:

1. **Visit each Pinterest board** (one at a time)
2. **Run the console script above** (takes ~5 seconds per board)
3. **Downloads**: Each board creates `pinterest-{board-name}.html` automatically

**Then import all boards at once:**

```bash
# Preview all boards first
node scripts/import-bookmarks.js ~/Downloads/pinterest-*.html --source=pinterest --dry-run

# Import everything
node scripts/import-bookmarks.js ~/Downloads/pinterest-*.html --source=pinterest
```

**Example output:**
```
=== Browser Bookmark Import ===
Pattern: ~/Downloads/pinterest-*.html
Files: 12
Source: pinterest

📁 Processing: pinterest-design-inspiration.html
   Board: "Design Inspiration"
   Pins: 47

📁 Processing: pinterest-recipes.html
   Board: "Recipes"
   Pins: 83

...

=== Import Summary ===
Files processed: 12
Boards found: 12
Total bookmarks: 437
New pins: 437
```

## Step 2: Import Bookmarks to mattfisher.io

```bash
# Dry run to preview
node scripts/import-bookmarks.js ~/Downloads/pinterest-board.html --source=pinterest --dry-run

# Actually import
node scripts/import-bookmarks.js ~/Downloads/pinterest-board.html --source=pinterest
```

## What Gets Imported

- **URL**: The pin's destination URL
- **Title**: Extracted from bookmark or URL
- **Tags**: Automatically tagged with `pinterest` and domain name
- **Type**: Created as `pin` items
- **Visibility**: Private by default

## Duplicate Detection

The script checks for existing pins with the same `source_url` to prevent duplicates.

## Limitations

- No automatic thumbnail extraction (Pinterest API restriction)
- No board names (unless manually organized in bookmark folders)
- No pin descriptions (unless manually added to bookmarks)
- Manual process (can't auto-sync like other platforms)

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
