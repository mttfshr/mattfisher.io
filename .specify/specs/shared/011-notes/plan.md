# Implementation Plan: Notes

**Feature ID**: 011
**Feature Name**: Notes
**Status**: Planning Phase
**Created**: 2025-10-25
**Last Updated**: 2025-10-25

---

## Technical Architecture

### System Overview

Notes is a filesystem-style knowledge base built on VitePress with SQLite backend. Notes are organized hierarchically using path-based routing and sorted by modification date (living documents that evolve over time).

**Key Differences from Log (spec 005)**:
- **Organization**: Hierarchical (filesystem) vs. flat chronological (feed)
- **Sorting**: Last modified date vs. publication date
- **Update Pattern**: Frequently updated vs. rarely updated after publish
- **Mental Model**: File browser vs. blog/timeline

**Components**:
```
NoteBrowser.vue          → Filesystem-style listing (folders + files)
NoteCard.vue             → Individual note card in browser
NotePage.vue             → Full note content page
NoteEditor.vue           → Create/edit note form (Create mode only)
DraftBadge.vue           → Visibility indicator (Create mode only)
FolderTree.vue           → Hierarchical navigation (optional enhancement)
```

**Data Flow**:
```
SQLite (notes table)
  ↓
VitePress data loaders (notes.data.js, notes/[...path].data.js)
  ↓
Vue components (NoteBrowser, NotePage)
  ↓
Rendered HTML (static site generation)
```

---

## Create Mode Architecture (Admin Overlay - Option B)

Following the same pattern as Log (spec 005), Notes uses **Admin Overlay** pattern:

**Show Mode** (production build):
- Read-only note browser
- Public notes only
- No admin UI (no edit/delete buttons)
- No floating "+" button
- No NoteEditor component

**Create Mode** (dev server):
- Same UI as Show mode
- All notes visible (public + private)
- Admin overlay: floating "+" button, edit/delete/move buttons on cards
- NoteEditor dialog for create/edit
- DraftBadge for private notes
- Full CRUD operations via mutations

**Environment Detection**:
```javascript
// docs/.vitepress/utils/env.js
export const isCreateMode = () => {
  return import.meta.env.DEV || process.env.NODE_ENV === 'development';
};
```

**Conditional Rendering**:
```vue
<!-- NoteBrowser.vue -->
<template>
  <div class="note-browser">
    <!-- Core content: visible in both modes -->
    <NoteCard v-for="note in notes" :key="note.id" :note="note">
      <!-- Admin actions: visible only in Create mode -->
      <template v-if="isCreateMode" #actions>
        <Button icon="pi pi-pencil" @click="editNote(note)" />
        <Button icon="pi pi-folder-open" @click="moveNote(note)" />
        <Button icon="pi pi-trash" @click="deleteNote(note)" />
      </template>
    </NoteCard>

    <!-- Floating create button: Create mode only -->
    <Button v-if="isCreateMode"
            icon="pi pi-plus"
            class="floating-create-btn"
            @click="showEditor = true" />
  </div>
</template>
```

---

## File Structure

```
docs/
├─ .vitepress/
│  ├─ config.js                      # Add /notes/ routes
│  ├─ theme/
│  │  ├─ index.js                    # Register components
│  │  └─ components/
│  │     ├─ NoteBrowser.vue          # Filesystem-style listing
│  │     ├─ NoteCard.vue             # Individual note card
│  │     ├─ NotePage.vue             # Full note page
│  │     ├─ NoteEditor.vue           # Create/edit form (Create mode)
│  │     ├─ DraftBadge.vue           # Visibility indicator (Create mode)
│  │     └─ FolderTree.vue           # Hierarchical nav (optional)
│  └─ utils/
│     ├─ env.js                      # isCreateMode() detection
│     ├─ content/
│     │  └─ notes.js                 # Query functions (getNotesByPath, etc.)
│     └─ mutations/
│        └─ notes.js                 # Create/update/delete/move/publish
├─ notes/
│  ├─ index.md                       # Root browser (/notes/)
│  ├─ [...path].md                   # Dynamic route for folders/notes
│  └─ [...path].paths.js             # Path generation for SSG
├─ notes.data.js                     # Root data loader
└─ notes/[...path].data.js           # Folder/note data loader

data/
└─ mattfisher.db                     # SQLite database

migrations/
└─ 011-create-notes-table.js         # Database migration script
```

---

## Database Schema

### Notes Table

```sql
CREATE TABLE notes (
  id TEXT PRIMARY KEY,           -- Unique identifier (derived from path)
  title TEXT NOT NULL,           -- Human-readable title
  path TEXT UNIQUE NOT NULL,     -- Full hierarchical path (e.g., /tech/vitepress/setup)
  content TEXT NOT NULL,         -- Markdown content
  created_at TEXT NOT NULL,      -- ISO 8601 timestamp
  updated_at TEXT NOT NULL,      -- ISO 8601 timestamp (for sorting)
  data JSON                      -- {visibility, tags, excerpt}
);

CREATE INDEX idx_notes_path ON notes(path);
CREATE INDEX idx_notes_updated_at ON notes(updated_at DESC);
```

**Path Format**:
- Must start with `/`
- Segments separated by `/`
- Lowercase alphanumeric with hyphens only
- No trailing slash (except root `/`)
- Examples: `/tech`, `/tech/vitepress`, `/tech/vitepress/setup`

**Data JSON Structure**:
```json
{
  "visibility": "public",  // "public" or "private"
  "tags": ["vitepress", "guide"],
  "excerpt": "Learn how to set up VitePress for static site generation..."
}
```

---

## Folder Hierarchy Logic

### No Separate Folders Table

Folders are **inferred from paths**, not stored separately:

```sql
-- Example notes
/tech                       → No note (implicit folder)
/tech/vitepress/setup       → Note
/tech/vitepress/data        → Note
/personal/habits            → Note
```

**Folder Listing Query**:
```sql
-- List all items in /tech/ folder
SELECT DISTINCT
  CASE
    -- Extract next path segment after /tech/
    WHEN path LIKE '/tech/%/%'
    THEN SUBSTR(path, 7, INSTR(SUBSTR(path, 7), '/') - 1)
    ELSE SUBSTR(path, 7)
  END AS name,
  CASE
    WHEN path LIKE '/tech/%/%' THEN 'folder'
    ELSE 'file'
  END AS type,
  MAX(updated_at) AS updated_at  -- Folder shows newest item's date
FROM notes
WHERE path LIKE '/tech/%'
  AND JSON_EXTRACT(data, '$.visibility') = 'public'
GROUP BY name
ORDER BY type DESC, updated_at DESC;  -- Folders first, then by date
```

**Result**:
```
name        | type   | updated_at
------------|--------|-------------------
vitepress   | folder | 2025-10-24T14:30:00Z
basics      | file   | 2025-09-10T09:00:00Z
```

---

## Routing Strategy

### VitePress Dynamic Routes

**Root Browser**: `/notes/` → `docs/notes/index.md`

**Folder Listings**: `/notes/tech/` → `docs/notes/[...path].md` with `path = ['tech']`

**Note Pages**: `/notes/tech/vitepress/setup` → `docs/notes/[...path].md` with `path = ['tech', 'vitepress', 'setup']`

### Path Generation for SSG

```javascript
// docs/notes/[...path].paths.js
import { getAllPublicNotes, extractUniqueFolders } from '../.vitepress/utils/content/notes.js';

export default {
  async paths() {
    const notes = await getAllPublicNotes();
    const folders = extractUniqueFolders(notes);

    // Generate paths for folders and notes
    const paths = [];

    // Folder paths
    folders.forEach(folder => {
      paths.push({
        params: { path: folder.split('/').filter(Boolean) }
      });
    });

    // Note paths
    notes.forEach(note => {
      paths.push({
        params: { path: note.path.split('/').filter(Boolean) }
      });
    });

    return paths;
  }
};
```

---

## Component Specifications

### NoteBrowser.vue

**Purpose**: Filesystem-style listing of folders and notes

**Props**:
```typescript
interface Props {
  items: Array<{
    name: string;
    type: 'folder' | 'file';
    title?: string;       // Only for files
    path: string;
    updated_at: string;
    excerpt?: string;     // Only for files
    tags?: string[];      // Only for files
  }>;
  currentPath: string;    // e.g., '/tech/vitepress'
  isCreateMode: boolean;
}
```

**Features**:
- Grid layout with folder/file icons
- Breadcrumb navigation
- Sort by type (folders first), then by updated date
- Click folder → navigate to folder listing
- Click file → navigate to note page
- Create mode: floating "+" button, edit/delete buttons on cards

### NoteCard.vue

**Purpose**: Individual note/folder card in browser

**Props**:
```typescript
interface Props {
  item: {
    name: string;
    type: 'folder' | 'file';
    title?: string;
    path: string;
    updated_at: string;
    excerpt?: string;
    tags?: string[];
    visibility?: 'public' | 'private';
  };
  isCreateMode: boolean;
}
```

**Features**:
- Folder: icon, name, last modified date (from newest child)
- File: icon, title, excerpt, tags, last modified date
- Create mode: DraftBadge for private files, edit/move/delete buttons

### NotePage.vue

**Purpose**: Full note content page

**Props**:
```typescript
interface Props {
  note: {
    id: string;
    title: string;
    path: string;
    content: string;
    created_at: string;
    updated_at: string;
    tags: string[];
  };
}
```

**Features**:
- Markdown rendering with GFM, syntax highlighting
- Breadcrumb navigation to parent folder
- Display: title, path, created/updated dates, tags
- "Back to folder" link
- Lazy-loaded images

### NoteEditor.vue (Create Mode Only)

**Purpose**: Create/edit note form

**Props**:
```typescript
interface Props {
  note?: {
    id: string;
    title: string;
    path: string;
    content: string;
    data: {
      visibility: 'public' | 'private';
      tags: string[];
      excerpt?: string;
    };
  } | null;  // null = create mode
}
```

**Features**:
- Title input (required)
- Path input with folder picker (autocomplete from existing folders)
- Content textarea (markdown)
- Visibility toggle (public/private)
- Tags input (chips)
- Excerpt input (optional, auto-generated if empty)
- Save/cancel buttons
- Path validation (lowercase alphanumeric with slashes/hyphens)

---

## Data Loaders

### Root Browser Data Loader

```javascript
// docs/notes.data.js
import { getNotesByPath, getPublicNotesByPath, extractFolderItems } from './.vitepress/utils/content/notes.js';
import { isCreateMode } from './.vitepress/utils/env.js';

export default {
  async load() {
    const currentPath = '/';

    // Show mode: public only, Create mode: all
    const notes = isCreateMode()
      ? await getNotesByPath(currentPath)
      : await getPublicNotesByPath(currentPath);

    const items = extractFolderItems(notes, currentPath);

    return {
      items,
      currentPath,
      isCreateMode: isCreateMode()
    };
  }
};
```

### Folder/Note Data Loader

```javascript
// docs/notes/[...path].data.js
import { getNotesByPath, getPublicNotesByPath, getNoteByPath, getPublicNoteByPath, extractFolderItems } from '../.vitepress/utils/content/notes.js';
import { isCreateMode } from '../.vitepress/utils/env.js';

export default {
  async load(context) {
    const pathSegments = context.params.path || [];
    const fullPath = '/' + pathSegments.join('/');

    // Try to load as note first
    const note = isCreateMode()
      ? await getNoteByPath(fullPath)
      : await getPublicNoteByPath(fullPath);

    if (note) {
      // It's a note page
      return {
        type: 'note',
        note,
        isCreateMode: isCreateMode()
      };
    }

    // Otherwise, treat as folder listing
    const notes = isCreateMode()
      ? await getNotesByPath(fullPath)
      : await getPublicNotesByPath(fullPath);

    const items = extractFolderItems(notes, fullPath);

    return {
      type: 'folder',
      items,
      currentPath: fullPath,
      isCreateMode: isCreateMode()
    };
  }
};
```

---

## Query Functions

```javascript
// docs/.vitepress/utils/content/notes.js
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../../../data/mattfisher.db');

function getDatabase() {
  return new Database(dbPath, { readonly: true });
}

// Get all notes under a path (including nested)
export function getNotesByPath(pathPrefix) {
  const db = getDatabase();
  const pattern = pathPrefix === '/' ? '/%' : `${pathPrefix}/%`;

  const notes = db.prepare(`
    SELECT * FROM notes
    WHERE path LIKE ?
    ORDER BY updated_at DESC
  `).all(pattern);

  db.close();

  return notes.map(note => ({
    ...note,
    data: JSON.parse(note.data)
  }));
}

// Get public notes only
export function getPublicNotesByPath(pathPrefix) {
  const db = getDatabase();
  const pattern = pathPrefix === '/' ? '/%' : `${pathPrefix}/%`;

  const notes = db.prepare(`
    SELECT * FROM notes
    WHERE path LIKE ?
      AND JSON_EXTRACT(data, '$.visibility') = 'public'
    ORDER BY updated_at DESC
  `).all(pattern);

  db.close();

  return notes.map(note => ({
    ...note,
    data: JSON.parse(note.data)
  }));
}

// Get single note by exact path
export function getNoteByPath(notePath) {
  const db = getDatabase();

  const note = db.prepare(`
    SELECT * FROM notes WHERE path = ?
  `).get(notePath);

  db.close();

  if (!note) return null;

  return {
    ...note,
    data: JSON.parse(note.data)
  };
}

// Get public note only
export function getPublicNoteByPath(notePath) {
  const db = getDatabase();

  const note = db.prepare(`
    SELECT * FROM notes
    WHERE path = ?
      AND JSON_EXTRACT(data, '$.visibility') = 'public'
  `).get(notePath);

  db.close();

  if (!note) return null;

  return {
    ...note,
    data: JSON.parse(note.data)
  };
}

// Extract folder items (folders + files) from notes
export function extractFolderItems(notes, currentPath) {
  const depth = currentPath === '/' ? 1 : currentPath.split('/').length;
  const items = new Map();

  notes.forEach(note => {
    const segments = note.path.split('/').filter(Boolean);

    if (segments.length === depth) {
      // Direct child file
      items.set(note.path, {
        name: segments[segments.length - 1],
        type: 'file',
        title: note.title,
        path: note.path,
        updated_at: note.updated_at,
        excerpt: note.data.excerpt,
        tags: note.data.tags,
        visibility: note.data.visibility
      });
    } else if (segments.length > depth) {
      // Nested file → create folder entry
      const folderSegments = segments.slice(0, depth);
      const folderPath = '/' + folderSegments.join('/');
      const folderName = folderSegments[folderSegments.length - 1];

      const existing = items.get(folderPath);
      if (!existing || new Date(note.updated_at) > new Date(existing.updated_at)) {
        items.set(folderPath, {
          name: folderName,
          type: 'folder',
          path: folderPath,
          updated_at: note.updated_at  // Folder shows newest child's date
        });
      }
    }
  });

  // Sort: folders first, then by updated date
  return Array.from(items.values()).sort((a, b) => {
    if (a.type !== b.type) {
      return a.type === 'folder' ? -1 : 1;
    }
    return new Date(b.updated_at) - new Date(a.updated_at);
  });
}

// Get all unique folders from notes
export function extractUniqueFolders(notes) {
  const folders = new Set();

  notes.forEach(note => {
    const segments = note.path.split('/').filter(Boolean);

    // Add all parent folders
    for (let i = 1; i < segments.length; i++) {
      folders.add('/' + segments.slice(0, i).join('/'));
    }
  });

  return Array.from(folders);
}

// Get all public notes (for SSG path generation)
export function getAllPublicNotes() {
  const db = getDatabase();

  const notes = db.prepare(`
    SELECT * FROM notes
    WHERE JSON_EXTRACT(data, '$.visibility') = 'public'
    ORDER BY updated_at DESC
  `).all();

  db.close();

  return notes.map(note => ({
    ...note,
    data: JSON.parse(note.data)
  }));
}
```

---

## Mutation Functions (Create Mode Only)

```javascript
// docs/.vitepress/utils/mutations/notes.js
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { isCreateMode } from '../env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../../../data/mattfisher.db');

function getDatabase() {
  return new Database(dbPath);
}

function validatePath(notePath) {
  if (!notePath.startsWith('/')) {
    throw new Error('Path must start with /');
  }

  const segments = notePath.split('/').filter(Boolean);
  if (segments.length === 0) {
    throw new Error('Path must have at least one segment');
  }

  if (!segments.every(s => /^[a-z0-9-]+$/.test(s))) {
    throw new Error('Path segments must be lowercase alphanumeric with hyphens only');
  }
}

export function createNote(note) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode');
  }

  // Validation
  if (!note.title || !note.title.trim()) {
    throw new Error('Title is required');
  }

  if (!note.path) {
    throw new Error('Path is required');
  }

  validatePath(note.path);

  if (!note.content || !note.content.trim()) {
    throw new Error('Content is required');
  }

  const db = getDatabase();
  const now = new Date().toISOString();

  const data = {
    visibility: note.visibility || 'private',
    tags: note.tags || [],
    excerpt: note.excerpt || generateExcerpt(note.content)
  };

  // Generate ID from path
  const id = note.path.replace(/\//g, '-').slice(1);

  try {
    db.prepare(`
      INSERT INTO notes (id, title, path, content, created_at, updated_at, data)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      note.title,
      note.path,
      note.content,
      now,
      now,
      JSON.stringify(data)
    );

    return {
      id,
      title: note.title,
      path: note.path,
      content: note.content,
      created_at: now,
      updated_at: now,
      data
    };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      throw new Error(`Path already exists: ${note.path}`);
    }
    throw error;
  } finally {
    db.close();
  }
}

export function updateNote(notePath, updates) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode');
  }

  const db = getDatabase();
  const now = new Date().toISOString();

  try {
    // Get existing note
    const existing = db.prepare(`
      SELECT * FROM notes WHERE path = ?
    `).get(notePath);

    if (!existing) {
      throw new Error(`Note not found: ${notePath}`);
    }

    const existingData = JSON.parse(existing.data);

    // Prepare updates
    const newTitle = updates.title !== undefined ? updates.title : existing.title;
    const newContent = updates.content !== undefined ? updates.content : existing.content;
    const newPath = updates.path !== undefined ? updates.path : existing.path;

    // Validate new path if changed
    if (newPath !== notePath) {
      validatePath(newPath);
    }

    // Merge data updates
    const newData = {
      visibility: updates.visibility !== undefined ? updates.visibility : existingData.visibility,
      tags: updates.tags !== undefined ? updates.tags : existingData.tags,
      excerpt: updates.excerpt !== undefined ? updates.excerpt : existingData.excerpt
    };

    // Generate new ID if path changed
    const newId = newPath !== notePath
      ? newPath.replace(/\//g, '-').slice(1)
      : existing.id;

    // Update note
    db.prepare(`
      UPDATE notes
      SET id = ?,
          title = ?,
          path = ?,
          content = ?,
          data = ?,
          updated_at = ?
      WHERE path = ?
    `).run(
      newId,
      newTitle,
      newPath,
      newContent,
      JSON.stringify(newData),
      now,
      notePath
    );

    return {
      id: newId,
      title: newTitle,
      path: newPath,
      content: newContent,
      created_at: existing.created_at,
      updated_at: now,
      data: newData
    };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      throw new Error(`Path already exists: ${updates.path}`);
    }
    throw error;
  } finally {
    db.close();
  }
}

export function deleteNote(notePath) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode');
  }

  const db = getDatabase();

  try {
    const result = db.prepare(`
      DELETE FROM notes WHERE path = ?
    `).run(notePath);

    return result.changes > 0;
  } finally {
    db.close();
  }
}

export function moveNote(notePath, newPath) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode');
  }

  validatePath(newPath);

  return updateNote(notePath, { path: newPath });
}

export function publishNote(notePath) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode');
  }

  return updateNote(notePath, { visibility: 'public' });
}

function generateExcerpt(content) {
  const plainText = content.replace(/[#*_`\[\]]/g, '').trim();
  return plainText.length > 200
    ? plainText.slice(0, 200) + '...'
    : plainText;
}
```

---

## Constitution Check

### Principle I: Portability First ✅

- **Compliance**: Notes stored in SQLite with open JSON format
- **Export**: All note data (title, path, content, dates, visibility, tags) exportable
- **Migration**: Exported data can reconstruct entire note hierarchy

### Principle II: Exploration Over Automation ✅

- **Compliance**: Manual organization via path-based hierarchy
- **No Automation**: No auto-clustering, auto-tagging, or suggested relationships
- **User Control**: Users explicitly set paths, folders inferred from user choices

### Principle III: Public/Private Boundary is Explicit ✅

- **Compliance**: Clear visibility field (`public` vs `private`)
- **Show Mode**: Public notes only, enforced at query level
- **Create Mode**: All notes visible with explicit draft indicators
- **No Leakage**: Private notes never appear in production builds (SSG path generation filters)

### Principle IV: Simple Data Model, Extensible Structure ✅

- **Compliance**: Essential fields only (title, path, content, dates, visibility)
- **No Premature Abstraction**: No folder table, inferred from paths
- **YAGNI**: No version history, no collaborative editing, no templates (deferred to future)

### Principle V: Spatial Metaphor Over Technical Model ✅

- **Compliance**: Filesystem mental model (folders, files, paths)
- **Interface Language**: "Browser", "Folder", "Move" (not "graph", "nodes", "relationships")
- **Visual Design**: Folder icons, breadcrumbs, directory listing layout

**Verdict**: ✅ All principles aligned, no violations

---

## Dependencies

### Required Packages

```json
{
  "dependencies": {
    "vitepress": "^1.6.3",
    "vue": "^3.5.13",
    "better-sqlite3": "^11.8.1",
    "primevue": "^4.3.9",
    "primeicons": "^7.0.0",
    "marked": "^15.0.4"
  },
  "devDependencies": {
    "highlight.js": "^11.11.1"
  }
}
```

### Feature Dependencies

- **None** - Notes is an independent feature

---

## Testing Strategy

### Unit Tests (Vitest)

```javascript
// tests/unit/utils/content/notes.test.js
describe('extractFolderItems', () => {
  it('separates folders and files', () => {
    const notes = [
      { path: '/tech/vitepress/setup', updated_at: '2025-10-24T10:00:00Z' },
      { path: '/tech/basics', updated_at: '2025-09-10T09:00:00Z' }
    ];

    const items = extractFolderItems(notes, '/tech');

    expect(items).toHaveLength(2);
    expect(items[0].type).toBe('folder');  // vitepress
    expect(items[1].type).toBe('file');    // basics
  });

  it('sorts folders first, then by updated date', () => {
    // Test implementation
  });
});
```

### E2E Tests (Playwright)

```javascript
// tests/e2e/notes.spec.js
test('browse notes hierarchy', async ({ page }) => {
  await page.goto('/notes/');

  // Verify root listing
  await expect(page.locator('h1')).toHaveText('Notes');
  await expect(page.locator('.note-card')).toHaveCount(5);

  // Navigate to folder
  await page.locator('a[href="/notes/tech/"]').click();
  await expect(page.locator('.breadcrumb')).toContainText('tech');

  // Navigate to note
  await page.locator('a[href="/notes/tech/vitepress/setup"]').click();
  await expect(page.locator('h1')).toHaveText('VitePress Setup Guide');
});

test('create note in Create mode', async ({ page }) => {
  // Start dev server (Create mode)
  await page.goto('http://localhost:5173/notes/');

  // Click floating "+" button
  await page.locator('.floating-create-btn').click();

  // Fill form
  await page.locator('#title').fill('New Note');
  await page.locator('#path').fill('/tech/new-note');
  await page.locator('#content').fill('This is a new note');
  await page.locator('#visibility').selectOption('public');

  // Save
  await page.locator('button[type="submit"]').click();

  // Verify note appears
  await expect(page.locator('a[href="/notes/tech/new-note"]')).toBeVisible();
});
```

---

## Complexity Tracking

| Feature | Complexity Added | Justification | Mitigation |
|---------|-----------------|---------------|------------|
| Path-based hierarchy | Medium | Filesystem metaphor requires path parsing and folder inference | Use simple string operations (SUBSTR, LIKE), no graph database needed |
| Dynamic route matching | Low | VitePress native `[...path]` pattern | Leverage built-in framework feature |
| Folder extraction | Medium | No separate folders table means runtime computation | Cache results in data loader, runs at build time (not runtime) |

---

## Performance Considerations

### Database Queries

- **Index on path**: Fast prefix matching for folder listings (`WHERE path LIKE '/tech/%'`)
- **Index on updated_at**: Fast sorting by modification date

### Static Site Generation

- **Path generation**: O(n) where n = number of public notes
- **Folder extraction**: O(n log n) for sorting
- **Build time**: Estimated 5-10s for 100 notes

### Runtime Performance

- **No runtime queries**: All data loaded at build time
- **Static HTML**: Instant page loads
- **Client-side navigation**: Vue Router hydration for SPA-like UX

---

## Migration Plan

### Database Migration Script

```javascript
// migrations/011-create-notes-table.js
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../data/mattfisher.db');

const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    path TEXT UNIQUE NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    data JSON
  );

  CREATE INDEX IF NOT EXISTS idx_notes_path ON notes(path);
  CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at DESC);
`);

console.log('✅ Notes table created successfully');

db.close();
```

**Run**:
```bash
node migrations/011-create-notes-table.js
```

---

## Deployment Checklist

- [ ] Run database migration (`011-create-notes-table.js`)
- [ ] Implement query functions (`utils/content/notes.js`)
- [ ] Implement mutation functions (`utils/mutations/notes.js`)
- [ ] Create Vue components (NoteBrowser, NoteCard, NotePage, NoteEditor, DraftBadge)
- [ ] Create data loaders (`notes.data.js`, `notes/[...path].data.js`)
- [ ] Create path generator (`notes/[...path].paths.js`)
- [ ] Add `/notes/` route to VitePress config
- [ ] Create `docs/notes/index.md` and `docs/notes/[...path].md`
- [ ] Write unit tests for query/mutation functions
- [ ] Write E2E tests for browsing and CRUD operations
- [ ] Test Show mode (production build) - verify private notes filtered
- [ ] Test Create mode (dev server) - verify admin UI appears
- [ ] Build and verify static site generation works
- [ ] Deploy to production

---

**Status**: Plan complete, ready for task generation ✅
