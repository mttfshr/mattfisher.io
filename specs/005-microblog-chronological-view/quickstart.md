# Quickstart Guide: Log (Chronological Microblog)

**Feature**: 005-log-chronological-view
**Phase**: 1 (Design & Contracts)
**Date**: 2025-10-24

---

## Overview

This guide walks through setting up the Log feature, creating your first entries, and verifying the feed works correctly in both Show (public) and Create (dev) modes.

**Show Mode** (production): Read-only feed with public entries only
**Create Mode** (dev): Full admin overlay for creating, editing, and deleting entries

---

## Setup

### 1. Run Database Migration

Create the `log_entries` table in SQLite database:

```bash
# Run migration script
node migrations/005-create-log-entries-table.js
```

**Expected Output**:
```
✅ Log entries table created successfully
```

**Verify Migration**:
```bash
sqlite3 data/mattfisher.db "SELECT name FROM sqlite_master WHERE type='table' AND name='log_entries';"
```

**Expected**: `log_entries`

---

### 2. Install Dependencies

Ensure required packages are installed:

```bash
npm install
```

**Key Dependencies**:
- `vitepress` (^1.6.3) - Static site generator
- `better-sqlite3` - SQLite database access
- `primevue` (^4.3.9) - UI components (Dialog, Button, Tag, Card, Paginator)
- `marked` - Markdown rendering

---

### 3. Update VitePress Config

Edit `docs/.vitepress/config.js` to add log routes:

```javascript
export default {
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Log', link: '/log/' }, // NEW
      { text: 'About', link: '/about' }
    ]
  }
};
```

---

## Creating Your First Entry (Create Mode)

### Using LogEditor UI (Recommended)

1. **Start dev server** (enables Create mode):
   ```bash
   npm run docs:dev
   ```

2. **Open log feed**: `http://localhost:5173/log/`

3. **Click floating "+" button** (bottom-right corner)

4. **Fill out form**:
   - **Content**: Write your entry in markdown
   - **Slug**: URL-safe identifier (e.g., `2025-10-24-first-entry`)
   - **Tags**: Optional comma-separated tags
   - **Visibility**: Choose "Private (Draft)" or "Public (Published)"
   - **Excerpt**: Optional custom excerpt (auto-generated if empty)

5. **Click "Save"**

**Expected Result**:
- Dialog closes
- Feed refreshes
- New entry appears in feed
- Draft entries show yellow "Draft" badge

---

### Using Helper Script (Alternative)

Create `scripts/create-log-entry.js`:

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

async function createLogEntry() {
  console.log('📝 Create New Log Entry\n');

  const content = await ask('Content (markdown supported): ');
  if (!content.trim()) {
    console.error('❌ Content is required');
    rl.close();
    return;
  }

  const slug = await ask('Slug (URL-safe, e.g., "my-first-entry"): ');
  if (!slug.match(/^[a-z0-9-]+$/)) {
    console.error('❌ Slug must be lowercase alphanumeric with hyphens only');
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

  // Insert into database
  const db = new Database(dbPath);
  const now = new Date().toISOString();

  // Auto-generate excerpt
  const plainText = content.replace(/[#*_`\[\]]/g, '').trim();
  const excerpt = plainText.length > 200
    ? plainText.slice(0, 200) + '...'
    : plainText;

  const data = {
    visibility,
    tags: tagArray,
    excerpt
  };

  try {
    db.prepare(`
      INSERT INTO log_entries (id, content, published_at, slug, data)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      slug,
      content,
      now,
      slug,
      JSON.stringify(data)
    );

    console.log('\n✅ Entry created successfully!');
    console.log(`   Slug: ${slug}`);
    console.log(`   Visibility: ${visibility}`);
    console.log(`   URL: /log/${slug}`);
  } catch (error) {
    console.error('❌ Error creating entry:', error.message);
  } finally {
    db.close();
  }
}

createLogEntry();
```

**Make executable**:
```bash
chmod +x scripts/create-log-entry.js
```

**Add to package.json**:
```json
{
  "scripts": {
    "create-entry": "node scripts/create-log-entry.js"
  }
}
```

**Usage**:
```bash
npm run create-entry
```

**Interactive Prompts**:
```
📝 Create New Log Entry

Content (markdown supported): Testing the Log feature!
Slug (URL-safe, e.g., "my-first-entry"): 2025-10-24-test
Visibility (public/private): public
Tags (comma-separated, optional): test

✅ Entry created successfully!
   Slug: 2025-10-24-test
   Visibility: public
   URL: /log/2025-10-24-test
```

---

## Verifying the Setup

### 1. Check Database

```bash
sqlite3 data/mattfisher.db "SELECT id, slug, JSON_EXTRACT(data, '$.visibility') FROM log_entries ORDER BY published_at DESC LIMIT 5;"
```

**Expected Output**:
```
2025-10-24-test|2025-10-24-test|public
```

### 2. Test Create Mode (Dev Server)

Start dev server:
```bash
npm run docs:dev
```

Open: `http://localhost:5173/log/`

**Expected**:
- Feed page displays with title "Log"
- Entries appear in reverse chronological order (newest first)
- ALL entries visible (public + private)
- Floating "+" button visible (bottom-right)
- Edit/delete buttons visible on each entry card
- Draft entries show yellow "Draft" badge
- Public entries show green "Published" badge

### 3. Test Show Mode (Production Build)

Build static site:
```bash
npm run docs:build
```

Preview build:
```bash
npm run docs:preview
```

Open: `http://localhost:4173/log/`

**Expected**:
- Feed displays public entries ONLY
- Private/draft entries NOT visible
- No floating "+" button
- No edit/delete buttons
- No draft badges
- Read-only feed

### 4. Test Individual Entry Page

Open: `http://localhost:5173/log/2025-10-24-test`

**Expected**:
- Full entry content displays with markdown rendering
- Date and tags display correctly
- "Back to Log" link navigates to `/log/`
- No admin UI (entry pages don't have edit UI in MVP)

---

## Create Mode Workflows

### Workflow 1: Create and Publish

1. **Click floating "+" button**
2. **Write content**: "Exploring the mattfisher.io codebase today"
3. **Generate slug**: Click "Generate" button → auto-generates `exploring-the-mattfisher`
4. **Add tags**: `codebase, exploration`
5. **Set visibility**: "Public (Published)"
6. **Click "Save"**

**Result**: Entry appears in feed immediately, visible in both Create and Show modes

---

### Workflow 2: Create Draft, Edit Later, Publish

1. **Create draft**:
   - Click floating "+" button
   - Write content: "Draft thoughts on new feature..."
   - Slug: `2025-10-24-draft-thoughts`
   - Visibility: "Private (Draft)"
   - Click "Save"

2. **Edit draft**:
   - Find entry in feed (shows yellow "Draft" badge)
   - Click edit button (pencil icon)
   - Update content: "Refined thoughts on new feature..."
   - Keep visibility as "Private (Draft)"
   - Click "Save"

3. **Publish draft**:
   - Click edit button again
   - Change visibility to "Public (Published)"
   - Click "Save"

**Result**: Entry now visible in Show mode (production)

---

### Workflow 3: Delete Entry

1. **Find entry** in feed
2. **Click delete button** (trash icon)
3. **Confirm deletion** in dialog
4. **Entry removed** from database and feed

**Warning**: Deletion is permanent and cannot be undone

---

## Testing Visibility Filtering

### Create Mixed Visibility Entries

```bash
# Create public entry
npm run create-entry
# Content: Public entry for testing
# Slug: public-test
# Visibility: public

# Create private entry
npm run create-entry
# Content: Private entry for testing
# Slug: private-test
# Visibility: private
```

### Verify Filtering

**Create Mode (dev)**: `http://localhost:5173/log/`
- Both entries visible
- Private entry shows "Draft" badge

**Show Mode (production build)**: `http://localhost:4173/log/`
- Only public entry visible
- Private entry NOT visible

**Direct Access (Create)**: `http://localhost:5173/log/private-test`
- Displays full content

**Direct Access (Show)**: `http://localhost:4173/log/private-test`
- Returns 404 (entry not found)

---

## Testing Pagination

### Generate 100+ Test Entries

Create `scripts/generate-test-entries.js`:

```javascript
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../data/mattfisher.db');

const db = new Database(dbPath);

const stmt = db.prepare(`
  INSERT INTO log_entries (id, content, published_at, slug, data)
  VALUES (?, ?, ?, ?, ?)
`);

for (let i = 1; i <= 120; i++) {
  const slug = `test-entry-${String(i).padStart(3, '0')}`;
  const date = new Date(Date.now() - i * 86400000).toISOString(); // i days ago

  stmt.run(
    slug,
    `This is test entry number ${i}.`,
    date,
    slug,
    JSON.stringify({ visibility: 'public', tags: ['test'], excerpt: `Test entry ${i}` })
  );
}

console.log('✅ Generated 120 test entries');
db.close();
```

**Run**:
```bash
node scripts/generate-test-entries.js
```

### Verify Pagination

**Page 1**: `http://localhost:5173/log/`
- Shows first 50 entries
- Pagination controls display at bottom
- "Next" button navigates to `/log/page/2`

**Page 2**: `http://localhost:5173/log/page/2`
- Shows entries 51-100
- "Previous" button navigates back to `/log/`
- "Next" button navigates to `/log/page/3`

**Page 3**: `http://localhost:5173/log/page/3`
- Shows entries 101-120 (last page)
- "Next" button disabled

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
ls -la docs/.vitepress/dist/log/
```

**Expected**:
```
index.html              # Feed page 1
page/
  2/index.html          # Feed page 2
  3/index.html          # Feed page 3
2025-10-24-test/
  index.html            # Entry page
test-entry-001/
  index.html
...
```

### Verify No Admin UI in Production

Check build output for admin components:

```bash
grep -r "floating-create-btn" docs/.vitepress/dist/
grep -r "LogEditor" docs/.vitepress/dist/
```

**Expected**: No matches (admin UI should be tree-shaken out)

---

## Troubleshooting

### Entries Not Appearing in Feed

**Check visibility**:
```bash
sqlite3 data/mattfisher.db "SELECT slug, JSON_EXTRACT(data, '$.visibility') FROM log_entries;"
```

**Solution**: Ensure entries have `visibility: "public"` in Show mode

### Slug Conflict Error

**Error**: `UNIQUE constraint failed: log_entries.slug`

**Solution**: Check for existing slug:
```bash
sqlite3 data/mattfisher.db "SELECT slug FROM log_entries WHERE slug = 'your-slug';"
```

### Invalid JSON in Data Column

**Error**: `JSON_EXTRACT returns null`

**Solution**: Validate JSON format:
```bash
sqlite3 data/mattfisher.db "SELECT id, data FROM log_entries WHERE json_valid(data) = 0;"
```

### Build Fails with Database Locked

**Error**: `Error: database is locked`

**Solution**: Close all SQLite connections:
```bash
# Kill any running SQLite processes
pkill sqlite3

# Rebuild
npm run docs:build
```

### Floating "+" Button Not Visible

**Problem**: Create mode UI not showing in dev server

**Solution**: Check environment detection:
```bash
# Verify NODE_ENV
echo $NODE_ENV

# Start dev server explicitly
NODE_ENV=development npm run docs:dev
```

### Admin UI Appears in Production Build

**Problem**: Admin overlay visible in production

**Solution**: Verify environment detection in data loader:
```javascript
// docs/.vitepress/log.data.js
import { isCreateMode } from './utils/env.js';

export default {
  async load() {
    return {
      isCreateMode: isCreateMode() // Should be false in production
    };
  }
};
```

---

## Next Steps

1. **Implement Components**: Create Vue components (LogFeed, LogEntryCard, LogEntryPage, LogEditor, DraftBadge)
2. **Add Data Loaders**: Create VitePress data loaders for feed and entry pages
3. **Add Mutations**: Implement mutation functions (create, update, delete, publish)
4. **Style Components**: Apply PrimeVue styling and custom CSS
5. **Write Tests**: Add Vitest unit tests and Playwright e2e tests
6. **Deploy**: Push to production and verify public/private filtering

---

**Status**: Quickstart guide complete, ready for implementation ✅
