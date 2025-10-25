# Quickstart Guide: Notes

**Feature**: 011-notes
**Phase**: 1 (Design & Contracts)
**Date**: 2025-10-25

---

## Overview

This guide walks through setting up the Notes feature, creating your first notes in a filesystem hierarchy, and verifying the browser works in both Show (public) and Create (dev) modes.

**Show Mode** (production): Read-only note browser with public notes only
**Create Mode** (dev): Full admin overlay for creating, editing, moving, and deleting notes

---

## Setup

### 1. Run Database Migration

```bash
node migrations/011-create-notes-table.js
```

**Expected Output**:
```
✅ Notes table created successfully
```

**Verify Migration**:
```bash
sqlite3 data/mattfisher.db "SELECT name FROM sqlite_master WHERE type='table' AND name='notes';"
```

**Expected**: `notes`

---

### 2. Install Dependencies

```bash
npm install
```

**Key Dependencies** (same as spec 005):
- `vitepress` (^1.6.3)
- `better-sqlite3`
- `primevue` (^4.3.9)
- `marked`
- `highlight.js`

---

### 3. Update VitePress Config

```javascript
// docs/.vitepress/config.js
export default {
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Log', link: '/log/' },
      { text: 'Notes', link: '/notes/' }, // NEW
      { text: 'About', link: '/about' }
    ]
  }
};
```

---

## Creating Your First Note (Create Mode)

### Using NoteEditor UI (Recommended)

1. **Start dev server**:
   ```bash
   npm run docs:dev
   ```

2. **Open notes browser**: `http://localhost:5173/notes/`

3. **Click floating "+" button**

4. **Fill out form**:
   - **Title**: "VitePress Setup Guide"
   - **Path**: `/tech/vitepress/setup` (or click "Generate" to auto-create from title)
   - **Content**: Write markdown content
   - **Tags**: `vitepress, guide`
   - **Visibility**: "Private (Draft)" or "Public (Published)"
   - **Excerpt**: Optional (auto-generated if empty)

5. **Click "Save"**

**Expected Result**:
- Dialog closes
- Browser refreshes
- Note appears in hierarchy (`/tech/vitepress/` folder created implicitly)
- Draft notes show yellow "Draft" badge

---

### Using Helper Script (Alternative)

Create `scripts/create-note.js`:

```javascript
#!/usr/bin/env node
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../data/mattfisher.db');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const ask = (question) => new Promise((resolve) => rl.question(question, resolve));

async function createNote() {
  console.log('📝 Create New Note\n');

  const title = await ask('Title: ');
  if (!title.trim()) {
    console.error('❌ Title is required');
    rl.close();
    return;
  }

  const notePath = await ask('Path (e.g., /tech/vitepress/setup): ');
  if (!notePath.match(/^\/([a-z0-9-]+\/)*[a-z0-9-]+$/)) {
    console.error('❌ Path must be /folder/name (lowercase alphanumeric with hyphens)');
    rl.close();
    return;
  }

  const content = await ask('Content (markdown): ');
  if (!content.trim()) {
    console.error('❌ Content is required');
    rl.close();
    return;
  }

  const visibility = await ask('Visibility (public/private): ');
  if (!['public', 'private'].includes(visibility)) {
    console.error('❌ Visibility must be "public" or "private"');
    rl.close();
    return;
  }

  const tags = await ask('Tags (comma-separated, optional): ');
  const tagArray = tags ? tags.split(',').map(t => t.trim()) : [];

  rl.close();

  const db = new Database(dbPath);
  const now = new Date().toISOString();

  const plainText = content.replace(/[#*_`\[\]]/g, '').trim();
  const excerpt = plainText.length > 200 ? plainText.slice(0, 200) + '...' : plainText;

  const data = {
    visibility,
    tags: tagArray,
    excerpt
  };

  const id = notePath.replace(/\//g, '-').slice(1);

  try {
    db.prepare(`
      INSERT INTO notes (id, title, path, content, created_at, updated_at, data)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, title, notePath, content, now, now, JSON.stringify(data));

    console.log('\n✅ Note created successfully!');
    console.log(`   Title: ${title}`);
    console.log(`   Path: ${notePath}`);
    console.log(`   URL: /notes${notePath}`);
  } catch (error) {
    console.error('❌ Error creating note:', error.message);
  } finally {
    db.close();
  }
}

createNote();
```

**Make executable**:
```bash
chmod +x scripts/create-note.js
```

**Add to package.json**:
```json
{
  "scripts": {
    "create-note": "node scripts/create-note.js"
  }
}
```

**Usage**:
```bash
npm run create-note
```

---

## Verifying the Setup

### 1. Check Database

```bash
sqlite3 data/mattfisher.db "SELECT title, path, JSON_EXTRACT(data, '$.visibility') FROM notes ORDER BY updated_at DESC LIMIT 5;"
```

**Expected Output**:
```
VitePress Setup Guide|/tech/vitepress/setup|public
```

### 2. Test Create Mode (Dev Server)

```bash
npm run docs:dev
```

Open: `http://localhost:5173/notes/`

**Expected**:
- Root browser displays with breadcrumb "Notes"
- Folders appear first (e.g., "tech")
- Files appear after folders
- ALL notes visible (public + private)
- Floating "+" button visible
- Edit/delete buttons on note cards
- Draft badges on private notes

### 3. Test Folder Navigation

Click on "tech" folder → `http://localhost:5173/notes/tech/`

**Expected**:
- Breadcrumb shows "Notes / tech"
- Subfolders appear first (e.g., "vitepress")
- Files in /tech/ appear after folders
- Each item shows last modified date

### 4. Test Note Page

Click on note → `http://localhost:5173/notes/tech/vitepress/setup`

**Expected**:
- Full markdown content rendered
- Title, created/updated dates, tags display
- Breadcrumb shows full path
- "Back to vitepress" link

### 5. Test Show Mode (Production Build)

```bash
npm run docs:build
npm run docs:preview
```

Open: `http://localhost:4173/notes/`

**Expected**:
- Only public notes visible
- Private notes NOT in folder listings
- No floating "+" button
- No edit/delete buttons
- No draft badges
- Direct access to private note paths returns 404

---

## Create Mode Workflows

### Workflow 1: Create Hierarchical Notes

1. **Create tech folder note**:
   - Title: "Tech Resources"
   - Path: `/tech`
   - Visibility: Public
   - Content: "Collection of technical notes"

2. **Create vitepress subfolder note**:
   - Title: "VitePress Setup"
   - Path: `/tech/vitepress/setup`
   - Visibility: Public
   - Content: "How to set up VitePress..."

3. **Create another note in same folder**:
   - Title: "VitePress Data Loaders"
   - Path: `/tech/vitepress/data-loaders`
   - Visibility: Public
   - Content: "Working with data loaders..."

**Result**: Browser shows hierarchy:
```
Notes
└─ tech/
   └─ vitepress/
      ├─ setup
      └─ data-loaders
```

---

### Workflow 2: Create Draft, Update, Publish

1. **Create draft**:
   - Title: "Productivity System"
   - Path: `/personal/productivity`
   - Visibility: Private
   - Content: "Initial thoughts..."

2. **Edit draft** (click edit button):
   - Update content: "Refined productivity system..."
   - Keep visibility: Private
   - Save

3. **Publish** (edit again):
   - Change visibility: Public
   - Save

**Result**: Note now appears in Show mode (production)

---

### Workflow 3: Move Note to Different Folder

1. **Edit note** (click edit button)
2. **Change path**: `/tech/productivity` → `/personal/productivity`
3. **Save**

**Result**: Note moves from `/tech/` to `/personal/` folder

---

## Testing Visibility Filtering

### Create Mixed Notes

```bash
# Public note
npm run create-note
# Title: Public Tech Note
# Path: /tech/public-note
# Visibility: public

# Private note
npm run create-note
# Title: Private Tech Note
# Path: /tech/private-note
# Visibility: private
```

### Verify Filtering

**Create Mode** (`http://localhost:5173/notes/tech/`):
- Both notes visible
- Private note shows "Draft" badge

**Show Mode** (`http://localhost:4173/notes/tech/`):
- Only public note visible
- Private note not in listing

**Direct Access (Show)**: `http://localhost:4173/notes/tech/private-note`
- Returns 404 (note not found)

---

## Testing Folder Hierarchy

### Generate Deep Hierarchy

```bash
# Create notes at different depths
npm run create-note
# Path: /tech

npm run create-note
# Path: /tech/vitepress

npm run create-note
# Path: /tech/vitepress/setup

npm run create-note
# Path: /tech/vitepress/data-loaders

npm run create-note
# Path: /tech/vue
```

### Verify Navigation

**Root** (`/notes/`):
- Shows "tech" folder

**Tech folder** (`/notes/tech/`):
- Shows "vitepress" folder
- Shows "vue" file

**VitePress folder** (`/notes/tech/vitepress/`):
- Shows "setup" file
- Shows "data-loaders" file

---

## Build & Deploy

### Build Static Site

```bash
npm run docs:build
```

**Expected Output**:
```
vitepress v1.6.3 building client + server bundles...
✓ building client + server bundles...
✓ rendering pages...
build complete in 12.34s.
```

### Verify Build Output

```bash
ls -la docs/.vitepress/dist/notes/
```

**Expected**:
```
index.html              # Root browser
tech/
  index.html            # Tech folder listing
  vitepress/
    index.html          # VitePress folder listing
    setup/
      index.html        # Setup note page
    data-loaders/
      index.html        # Data loaders note page
```

### Verify No Admin UI in Production

```bash
grep -r "floating-create-btn" docs/.vitepress/dist/
grep -r "NoteEditor" docs/.vitepress/dist/
```

**Expected**: No matches (admin UI tree-shaken out)

---

## Troubleshooting

### Path Validation Errors

**Error**: `Path segments must be lowercase alphanumeric with hyphens only`

**Invalid paths**:
```
/Tech/Note          (uppercase)
/tech/my_note       (underscore)
/tech/my note       (space)
tech/note           (no leading /)
/tech/              (trailing slash)
```

**Valid paths**:
```
/tech
/tech/vitepress
/tech/vitepress/setup-guide
/personal/2025-goals
```

### Folder Not Appearing

**Problem**: Created note but folder doesn't show in parent

**Check depth**:
```bash
sqlite3 data/mattfisher.db "SELECT path FROM notes WHERE path LIKE '/tech%';"
```

**Solution**: Ensure note path has correct depth (e.g., `/tech/vitepress/setup` creates `vitepress` folder under `tech`)

### Build Fails with Path Generation Error

**Error**: `Error generating paths`

**Solution**: Check all public notes have valid paths:
```bash
sqlite3 data/mattfisher.db "SELECT path FROM notes WHERE JSON_EXTRACT(data, '$.visibility') = 'public' AND path NOT LIKE '/%';"
```

**Fix**: Update invalid paths to start with `/`

### Note Order Incorrect

**Problem**: Notes not sorted by modification date

**Check timestamps**:
```bash
sqlite3 data/mattfisher.db "SELECT title, updated_at FROM notes WHERE path LIKE '/tech/%' ORDER BY updated_at DESC;"
```

**Solution**: Ensure `updated_at` updates when modifying notes (use `updateNote()` mutation)

---

## Next Steps

1. **Implement Components**: NoteBrowser, NoteCard, NotePage, NoteEditor, DraftBadge
2. **Add Data Loaders**: Root browser, dynamic folder/note loader, path generator
3. **Add Mutations**: Create, update, move, delete, publish
4. **Style Components**: PrimeVue styling, responsive grid, folder/file icons
5. **Write Tests**: Unit tests for path validation, E2E tests for navigation and CRUD
6. **Deploy**: Push to production, verify public/private filtering

---

**Status**: Quickstart guide complete, ready for implementation ✅
