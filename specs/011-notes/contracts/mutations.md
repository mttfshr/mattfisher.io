# Contract: Mutations (Create Mode Operations)

**Feature**: 011-notes
**Phase**: 1 (Design & Contracts)
**Date**: 2025-10-25

---

## Overview

Mutation operations for creating, updating, moving, deleting, and publishing notes. All mutations are Create mode only (dev environment).

---

## Path Validation

```javascript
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
```

---

## Mutation: createNote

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

---

## Mutation: updateNote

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
  } finally {
    db.close();
  }
}
```

---

## Mutation: deleteNote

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

---

## Convenience Wrappers

```javascript
export function moveNote(notePath, newPath) {
  validatePath(newPath);
  return updateNote(notePath, { path: newPath });
}

export function publishNote(notePath) {
  return updateNote(notePath, { visibility: 'public' });
}
```

---

**Status**: Contract complete ✅
