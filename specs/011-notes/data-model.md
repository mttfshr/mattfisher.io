# Data Model: Notes

**Feature ID**: 011
**Feature Name**: Notes
**Status**: Planning Phase
**Created**: 2025-10-25
**Last Updated**: 2025-10-25

---

## Overview

The Notes feature uses a **path-based hierarchical data model** where folders are inferred from paths rather than stored separately. This design keeps the schema simple while supporting filesystem-style organization.

**Key Design Decision**: No separate `folders` table. Folders are computed from note paths at query time.

---

## Database Schema

### Notes Table

```sql
CREATE TABLE notes (
  id TEXT PRIMARY KEY,           -- Unique identifier (derived from path)
  title TEXT NOT NULL,           -- Human-readable title
  path TEXT UNIQUE NOT NULL,     -- Full hierarchical path (e.g., /tech/vitepress/setup)
  content TEXT NOT NULL,         -- Markdown content
  created_at TEXT NOT NULL,      -- ISO 8601 timestamp (publication date)
  updated_at TEXT NOT NULL,      -- ISO 8601 timestamp (last modification)
  data JSON                      -- {visibility, tags, excerpt}
);

CREATE INDEX idx_notes_path ON notes(path);
CREATE INDEX idx_notes_updated_at ON notes(updated_at DESC);
```

### Field Specifications

#### `id` (TEXT PRIMARY KEY)

**Format**: Path converted to slug format (slashes → hyphens, leading slash removed)

**Examples**:
```
/tech/vitepress/setup   → tech-vitepress-setup
/personal/habits        → personal-habits
/productivity           → productivity
```

**Generation**:
```javascript
const id = notePath.replace(/\//g, '-').slice(1);
```

**Constraints**:
- Must be unique
- Auto-generated from path (not user-provided)

---

#### `title` (TEXT NOT NULL)

**Format**: Human-readable title

**Examples**:
```
"VitePress Setup Guide"
"Daily Habits for Productivity"
"Vue 3 Composition API Patterns"
```

**Constraints**:
- Required (NOT NULL)
- No length limits (but UI should suggest concise titles)
- Can contain any Unicode characters

---

#### `path` (TEXT UNIQUE NOT NULL)

**Format**: Hierarchical filesystem path

**Rules**:
- Must start with `/`
- Segments separated by `/`
- Each segment must match `/^[a-z0-9-]+$/` (lowercase alphanumeric + hyphens)
- No trailing slash (except root `/`)
- No empty segments (no `//`)

**Examples**:
```
Valid:
/tech
/tech/vitepress
/tech/vitepress/setup
/personal/habits
/2025-goals

Invalid:
tech              (missing leading /)
/tech/            (trailing slash)
/Tech/VitePress   (uppercase)
/tech//notes      (empty segment)
/tech/notes!      (special char)
```

**Path Depth**:
- Minimum: 1 segment (e.g., `/productivity`)
- Maximum: Suggested 5 levels (not enforced, but UI should warn)

**Uniqueness**: Each path must be unique (enforced by UNIQUE constraint)

---

#### `content` (TEXT NOT NULL)

**Format**: Markdown content

**Markdown Support**:
- GitHub Flavored Markdown (GFM)
- Code blocks with syntax highlighting
- Tables, task lists, strikethrough
- Inline HTML (sanitized)

**Example**:
```markdown
# VitePress Setup Guide

Learn how to set up VitePress for static site generation.

## Installation

\`\`\`bash
npm install vitepress
\`\`\`

## Configuration

Edit `docs/.vitepress/config.js`:

\`\`\`javascript
export default {
  title: 'My Site',
  description: 'My awesome site'
};
\`\`\`
```

**Constraints**:
- Required (NOT NULL)
- No length limits
- Stored as plain text (rendered at display time)

---

#### `created_at` (TEXT NOT NULL)

**Format**: ISO 8601 timestamp

**Example**: `2025-10-25T14:30:00.000Z`

**Generation**:
```javascript
const created_at = new Date().toISOString();
```

**Constraints**:
- Required (NOT NULL)
- Immutable (never updated after creation)

---

#### `updated_at` (TEXT NOT NULL)

**Format**: ISO 8601 timestamp

**Example**: `2025-10-25T16:45:30.000Z`

**Generation**:
```javascript
const updated_at = new Date().toISOString();
```

**Constraints**:
- Required (NOT NULL)
- Updated on every content modification
- Used for sorting (most recently modified first)

**Update Trigger**: Any change to `title`, `content`, `path`, or `data` fields

---

#### `data` (JSON)

**Format**: JSON object with visibility, tags, and excerpt

**Schema**:
```typescript
interface NoteData {
  visibility: 'public' | 'private';
  tags: string[];
  excerpt?: string;  // Optional, auto-generated if null
}
```

**Example**:
```json
{
  "visibility": "public",
  "tags": ["vitepress", "guide", "static-site"],
  "excerpt": "Learn how to set up VitePress for static site generation with SQLite backend and Vue components."
}
```

**Field Details**:

- **`visibility`** (required):
  - `"public"`: Visible in Show mode (production)
  - `"private"`: Visible only in Create mode (dev)

- **`tags`** (required, can be empty array):
  - Array of strings
  - No predefined taxonomy
  - Lowercase recommended (not enforced)
  - Examples: `["vitepress", "vue", "guide"]`

- **`excerpt`** (optional):
  - Custom preview text
  - If null/undefined, auto-generated from content (first 200 chars)
  - Used in note cards and listings

**Auto-Generation of Excerpt**:
```javascript
function generateExcerpt(content) {
  const plainText = content.replace(/[#*_`\[\]]/g, '').trim();
  return plainText.length > 200
    ? plainText.slice(0, 200) + '...'
    : plainText;
}
```

---

## Indexes

### Primary Index: `id`

**Type**: PRIMARY KEY

**Purpose**: Fast lookups by ID

**Usage**: Internal references, mutations

---

### Path Index: `idx_notes_path`

**Type**: B-tree index

**SQL**: `CREATE INDEX idx_notes_path ON notes(path);`

**Purpose**: Fast prefix matching for folder listings

**Queries Optimized**:
```sql
WHERE path LIKE '/tech/%'
WHERE path = '/tech/vitepress/setup'
```

**Performance**: O(log n) lookup

---

### Updated Date Index: `idx_notes_updated_at`

**Type**: B-tree index (DESC)

**SQL**: `CREATE INDEX idx_notes_updated_at ON notes(updated_at DESC);`

**Purpose**: Fast sorting by modification date

**Queries Optimized**:
```sql
ORDER BY updated_at DESC
```

**Performance**: O(1) for first page, O(log n) for pagination

---

## Queries

### Query: Get All Notes Under Path (All Visibility)

**Use Case**: Create mode - show all notes in folder (including drafts)

**SQL**:
```sql
SELECT * FROM notes
WHERE path LIKE ?
ORDER BY updated_at DESC
```

**Parameters**:
- `path LIKE '/tech/%'` (all notes under /tech/)
- `path LIKE '/%'` (all notes in root)

**Implementation**:
```javascript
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
```

---

### Query: Get Public Notes Under Path

**Use Case**: Show mode - show only public notes in folder

**SQL**:
```sql
SELECT * FROM notes
WHERE path LIKE ?
  AND JSON_EXTRACT(data, '$.visibility') = 'public'
ORDER BY updated_at DESC
```

**Implementation**:
```javascript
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
```

---

### Query: Get Single Note by Path (All Visibility)

**Use Case**: Create mode - load note for editing or viewing

**SQL**:
```sql
SELECT * FROM notes
WHERE path = ?
```

**Implementation**:
```javascript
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
```

---

### Query: Get Single Public Note by Path

**Use Case**: Show mode - display note page (404 if private)

**SQL**:
```sql
SELECT * FROM notes
WHERE path = ?
  AND JSON_EXTRACT(data, '$.visibility') = 'public'
```

**Implementation**:
```javascript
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
```

---

### Query: Extract Folder Items from Notes

**Use Case**: Generate folder listing (folders + files) from flat note list

**Logic**:
1. For each note, determine if it's a direct child (file) or nested child (folder)
2. Group nested children by parent folder
3. Assign folder modification date = newest child's `updated_at`
4. Sort: folders first, then by modification date

**Implementation**:
```javascript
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
```

**Example**:

**Input** (notes under `/tech/`):
```javascript
[
  { path: '/tech/vitepress/setup', updated_at: '2025-10-24T10:00:00Z', ... },
  { path: '/tech/vitepress/data', updated_at: '2025-10-20T09:00:00Z', ... },
  { path: '/tech/basics', updated_at: '2025-09-10T08:00:00Z', ... }
]
```

**Output** (items in `/tech/`):
```javascript
[
  {
    name: 'vitepress',
    type: 'folder',
    path: '/tech/vitepress',
    updated_at: '2025-10-24T10:00:00Z'  // Newest child
  },
  {
    name: 'basics',
    type: 'file',
    title: 'Tech Basics',
    path: '/tech/basics',
    updated_at: '2025-09-10T08:00:00Z',
    excerpt: '...',
    tags: ['tech', 'basics'],
    visibility: 'public'
  }
]
```

---

### Query: Get All Public Notes (For SSG)

**Use Case**: Static site generation - generate all public note pages

**SQL**:
```sql
SELECT * FROM notes
WHERE JSON_EXTRACT(data, '$.visibility') = 'public'
ORDER BY updated_at DESC
```

**Implementation**:
```javascript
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

### Query: Extract Unique Folders (For SSG)

**Use Case**: Static site generation - generate folder listing pages

**Logic**:
1. For each note path, extract all parent folders
2. Deduplicate folder paths
3. Return sorted list

**Implementation**:
```javascript
export function extractUniqueFolders(notes) {
  const folders = new Set();

  notes.forEach(note => {
    const segments = note.path.split('/').filter(Boolean);

    // Add all parent folders
    for (let i = 1; i < segments.length; i++) {
      folders.add('/' + segments.slice(0, i).join('/'));
    }
  });

  return Array.from(folders).sort();
}
```

**Example**:

**Input**:
```javascript
[
  { path: '/tech/vitepress/setup' },
  { path: '/tech/vitepress/data' },
  { path: '/personal/habits' }
]
```

**Output**:
```javascript
[
  '/personal',
  '/tech',
  '/tech/vitepress'
]
```

---

## Mutations (Create Mode Only)

### Mutation: Create Note

**Signature**:
```javascript
createNote({
  title: string,          // Required
  path: string,           // Required, must be valid path format
  content: string,        // Required
  visibility?: 'public' | 'private',  // Default: 'private'
  tags?: string[],        // Default: []
  excerpt?: string        // Default: auto-generated
}) → Note
```

**Implementation**:
```javascript
export function createNote(note) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode');
  }

  // Validation
  if (!note.title?.trim()) throw new Error('Title is required');
  if (!note.path) throw new Error('Path is required');
  validatePath(note.path);
  if (!note.content?.trim()) throw new Error('Content is required');

  const db = getDatabase();
  const now = new Date().toISOString();

  const data = {
    visibility: note.visibility || 'private',
    tags: note.tags || [],
    excerpt: note.excerpt || generateExcerpt(note.content)
  };

  const id = note.path.replace(/\//g, '-').slice(1);

  try {
    db.prepare(`
      INSERT INTO notes (id, title, path, content, created_at, updated_at, data)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, note.title, note.path, note.content, now, now, JSON.stringify(data));

    return { id, title: note.title, path: note.path, content: note.content, created_at: now, updated_at: now, data };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      throw new Error(`Path already exists: ${note.path}`);
    }
    throw error;
  } finally {
    db.close();
  }
}
```

**Validation Rules**:
- `title`: Non-empty string
- `path`: Valid path format (see path field spec)
- `content`: Non-empty string
- `visibility`: Must be `'public'` or `'private'`

**Errors**:
- `"Title is required"` - Empty title
- `"Path is required"` - Missing path
- `"Path must start with /"` - Invalid path format
- `"Path segments must be lowercase alphanumeric with hyphens only"` - Invalid characters
- `"Content is required"` - Empty content
- `"Path already exists: /tech/foo"` - Duplicate path

---

### Mutation: Update Note

**Signature**:
```javascript
updateNote(
  notePath: string,       // Existing note path
  updates: {
    title?: string,
    path?: string,        // New path (moves note)
    content?: string,
    visibility?: 'public' | 'private',
    tags?: string[],
    excerpt?: string
  }
) → Note
```

**Implementation**:
```javascript
export function updateNote(notePath, updates) {
  if (!isCreateMode()) throw new Error('Mutations only available in Create mode');

  const db = getDatabase();
  const now = new Date().toISOString();

  try {
    const existing = db.prepare('SELECT * FROM notes WHERE path = ?').get(notePath);
    if (!existing) throw new Error(`Note not found: ${notePath}`);

    const existingData = JSON.parse(existing.data);

    const newTitle = updates.title ?? existing.title;
    const newContent = updates.content ?? existing.content;
    const newPath = updates.path ?? existing.path;

    if (newPath !== notePath) validatePath(newPath);

    const newData = {
      visibility: updates.visibility ?? existingData.visibility,
      tags: updates.tags ?? existingData.tags,
      excerpt: updates.excerpt ?? existingData.excerpt
    };

    const newId = newPath !== notePath ? newPath.replace(/\//g, '-').slice(1) : existing.id;

    db.prepare(`
      UPDATE notes
      SET id = ?, title = ?, path = ?, content = ?, data = ?, updated_at = ?
      WHERE path = ?
    `).run(newId, newTitle, newPath, newContent, JSON.stringify(newData), now, notePath);

    return { id: newId, title: newTitle, path: newPath, content: newContent, created_at: existing.created_at, updated_at: now, data: newData };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      throw new Error(`Path already exists: ${updates.path}`);
    }
    throw error;
  } finally {
    db.close();
  }
}
```

**Partial Updates**: Only provided fields are updated, others remain unchanged

**Path Changes**: Updating `path` field moves the note to new location

**Errors**:
- `"Note not found: /tech/foo"` - Note doesn't exist
- `"Path already exists: /tech/bar"` - New path conflicts with existing note

---

### Mutation: Delete Note

**Signature**:
```javascript
deleteNote(notePath: string) → boolean
```

**Implementation**:
```javascript
export function deleteNote(notePath) {
  if (!isCreateMode()) throw new Error('Mutations only available in Create mode');

  const db = getDatabase();

  try {
    const result = db.prepare('DELETE FROM notes WHERE path = ?').run(notePath);
    return result.changes > 0;
  } finally {
    db.close();
  }
}
```

**Return**: `true` if deleted, `false` if not found

**Warning**: Deletion is permanent, no undo

---

### Mutation: Move Note

**Signature**:
```javascript
moveNote(notePath: string, newPath: string) → Note
```

**Implementation**:
```javascript
export function moveNote(notePath, newPath) {
  if (!isCreateMode()) throw new Error('Mutations only available in Create mode');

  validatePath(newPath);

  return updateNote(notePath, { path: newPath });
}
```

**Convenience wrapper** for `updateNote()` with path change

---

### Mutation: Publish Note

**Signature**:
```javascript
publishNote(notePath: string) → Note
```

**Implementation**:
```javascript
export function publishNote(notePath) {
  if (!isCreateMode()) throw new Error('Mutations only available in Create mode');

  return updateNote(notePath, { visibility: 'public' });
}
```

**Convenience wrapper** for `updateNote()` with visibility change

---

## Migration Script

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

## Example Data

```sql
-- Example notes
INSERT INTO notes VALUES (
  'tech-vitepress-setup',
  'VitePress Setup Guide',
  '/tech/vitepress/setup',
  '# VitePress Setup\n\nLearn how to set up VitePress...',
  '2025-01-15T10:00:00.000Z',
  '2025-10-24T14:30:00.000Z',
  '{"visibility": "public", "tags": ["vitepress", "guide"], "excerpt": "Learn how to set up VitePress for static site generation..."}'
);

INSERT INTO notes VALUES (
  'tech-vitepress-data-loaders',
  'VitePress Data Loaders',
  '/tech/vitepress/data-loaders',
  '# Data Loaders\n\nVitePress data loaders enable static data...',
  '2025-02-10T09:00:00.000Z',
  '2025-10-20T11:00:00.000Z',
  '{"visibility": "public", "tags": ["vitepress", "data"], "excerpt": "VitePress data loaders enable static data fetching at build time..."}'
);

INSERT INTO notes VALUES (
  'personal-habits',
  'Daily Habits',
  '/personal/habits',
  '# Daily Habits\n\n- Morning meditation\n- Exercise...',
  '2025-03-01T08:00:00.000Z',
  '2025-10-25T07:30:00.000Z',
  '{"visibility": "private", "tags": ["personal", "habits"], "excerpt": "My daily habits for productivity and well-being..."}'
);
```

---

**Status**: Data model complete, ready for task generation ✅
