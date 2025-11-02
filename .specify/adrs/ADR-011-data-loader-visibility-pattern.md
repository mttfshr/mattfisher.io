# ADR-011: Data Loader Visibility Pattern (Create vs Show Mode)

**Status**: Accepted
**Date**: 2025-11-01
**Deciders**: Matt Fisher
**Related Specs**: All specs using VitePress data loaders (001, 005, 007, 010, 011, 012, 013)
**Supersedes**: None
**Related ADRs**: ADR-003 (Local Dev Only Private Features), ADR-006 (Storage Architecture), ADR-010 (Vue Database Communication)

---

## Context and Problem Statement

mattfisher.io operates in two modes:
- **Create Mode** (development): `npm run dev` - Shows all content including drafts for content creation and management
- **Show Mode** (production): `npm run build` - Shows only public content for visitor consumption

Data loaders must respect these modes to ensure:
1. Creators can see and manage all content during development
2. Visitors only see intentionally published content in production
3. The public/private distinction is enforced consistently across all content types

### The Core Issue

**Data loaders run at build time. They need to know whether to include private content or filter it out.**

Without a consistent pattern, each data loader might:
- Always show all items (leaking private content to production)
- Always filter to public (hiding drafts from creators in dev mode)
- Implement visibility filtering inconsistently
- Require manual intervention to switch between modes

### Discovered During Implementation

During session 2025-11-01, we discovered `items.data.js` was only loading public items:

```javascript
// ❌ WRONG - Only shows public items in both modes
SELECT * FROM items WHERE public = 1 ORDER BY created_at DESC
```

This meant:
- Items page showed 68 items in dev mode (should show 241)
- 173 private items were invisible to creators
- No way to preview or manage draft content
- Home page mixed content was incomplete

Meanwhile, `collections.data.js`, `log.data.js`, and `notes.data.js` correctly implemented mode-aware loading.

## Decision

### Canonical Pattern: Environment-Aware Data Loading

**All data loaders MUST implement environment-aware visibility filtering:**

```javascript
import Database from 'better-sqlite3';

export default {
  load() {
    const db = new Database('data/mattfisher.db', { readonly: true });

    // Detect environment
    const isDev = process.env.NODE_ENV === 'development';

    console.log(`[Items Loader] Mode: ${isDev ? 'DEVELOPMENT' : 'PRODUCTION'}`);

    // Apply visibility filter based on environment
    const query = isDev
      ? 'SELECT * FROM items ORDER BY created_at DESC'              // All items
      : 'SELECT * FROM items WHERE public = 1 ORDER BY created_at DESC'; // Public only

    const items = db.prepare(query).all();

    console.log(`[Items Loader] Loaded ${items.length} items (${isDev ? 'all' : 'public only'})`);

    db.close();

    return items.map(item => ({
      ...item,
      data: JSON.parse(item.data),
      public: Boolean(item.public)
    }));
  },

  // Watch database for changes (triggers reload in dev mode)
  watch: ['data/mattfisher.db']
};
```

### Environment Detection

Data loaders run in Node.js context during build. They detect environment via:

```javascript
const isDev = process.env.NODE_ENV === 'development';
```

**VitePress automatically sets NODE_ENV**:
- `npm run dev` → `NODE_ENV=development`
- `npm run build` → `NODE_ENV=production`

This is equivalent to `import.meta.env.DEV` in client code, but data loaders run in Node.js context where `import.meta.env` is not available.

### Required Implementation for All Data Loaders

Every data loader (`*.data.js`) MUST:

1. **Import database read-only**
   ```javascript
   const db = new Database('data/mattfisher.db', { readonly: true });
   ```

2. **Detect environment**
   ```javascript
   const isDev = process.env.NODE_ENV === 'development';
   ```

3. **Apply conditional query**
   ```javascript
   const query = isDev
     ? 'SELECT * FROM [table] WHERE type = ? ORDER BY ...'
     : 'SELECT * FROM [table] WHERE type = ? AND public = 1 ORDER BY ...';
   ```

4. **Log load info** (helps debug visibility issues)
   ```javascript
   console.log(`[Loader] Mode: ${isDev ? 'DEVELOPMENT' : 'PRODUCTION'}`);
   console.log(`[Loader] Loaded ${items.length} items (${isDev ? 'all' : 'public only'})`);
   ```

5. **Watch database** (enables live reload in dev mode)
   ```javascript
   watch: ['data/mattfisher.db']
   ```

6. **Parse and convert fields**
   ```javascript
   return items.map(item => ({
     ...item,
     data: JSON.parse(item.data),      // Parse JSON fields
     public: Boolean(item.public)      // Convert SQLite int to boolean
   }));
   ```

### Data Loaders Following This Pattern

**Correctly Implemented** (as of 2025-11-01):
- ✅ `collections.data.js` - Shows 6 collections (dev) vs 5 (prod)
- ✅ `log.data.js` - Shows 14 entries (all public, but pattern correct)
- ✅ `notes.data.js` - Shows 12 notes (dev) vs 2 (prod)
- ✅ `items.data.js` - Shows 241 items (dev) vs 68 (prod) - **Fixed 2025-11-01**

### Standard Response Format

For consistency, data loaders SHOULD return metadata about the load:

```javascript
return {
  items: parsedItems,  // Or entries, notes, collections, etc.
  meta: {
    loadMode: isDev ? 'development' : 'production',
    isDevelopment: isDev,
    includesPrivate: isDev,
    count: parsedItems.length
  }
};
```

This allows components to understand what data they have access to.

## Consequences

### Positive

- **Correct Visibility**: Creators see all content in dev, visitors see only public in prod
- **Consistent Pattern**: All data loaders work the same way
- **Debugging Support**: Console logs show mode and item counts
- **Live Reload**: Database watch enables automatic updates in dev mode
- **Type Safety**: Boolean conversion prevents SQLite integer confusion
- **Clear Documentation**: Pattern is obvious from code structure

### Negative

- **Code Duplication**: Pattern must be repeated in every data loader
- **Easy to Forget**: New loaders might skip environment detection
- **Requires Testing**: Both dev and production builds must be verified

### Neutral

- **Environment Divergence**: Dev and prod show different content
  - This is intentional and desirable for the Create/Show mode architecture

## Implementation Notes

### Database Schema Requirements

This pattern assumes all tables with visibility control have a `public` column:

```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY,
  type TEXT NOT NULL,
  public INTEGER DEFAULT 0,  -- 0 = private, 1 = public
  ...
);

CREATE TABLE collections (
  id INTEGER PRIMARY KEY,
  public INTEGER DEFAULT 0,
  ...
);
```

### Testing Visibility

To verify data loaders are working correctly:

```bash
# Count items in database
sqlite3 data/mattfisher.db "SELECT COUNT(*) as total, SUM(public) as public_total FROM items"

# Compare with loader output
npm run dev  # Check console logs for item counts
```

**Expected for items.data.js** (as of 2025-11-01):
- Total in database: 241 items
- Public in database: 68 items
- Dev mode loads: 241 items
- Production loads: 68 items

### Migration Path for Existing Loaders

If a data loader only loads public items:

1. Add environment detection
2. Change query to conditional
3. Add console logging
4. Test in dev mode to see all items
5. Test production build to verify public-only

### Console Log Examples

Good logging helps debug visibility issues:

```
[Items Loader] Mode: DEVELOPMENT
[Items Loader] Loaded 241 items (all)

[Collections Loader] Mode: PRODUCTION
[Collections Loader] Loaded 5 collections (public only)
```

## Anti-Patterns (DO NOT DO)

### ❌ Always Loading Public Only

```javascript
// ❌ WRONG - Ignores environment
const items = db.prepare('SELECT * FROM items WHERE public = 1').all();
```

**Problem**: Creators can't see drafts in dev mode

### ❌ Always Loading All Items

```javascript
// ❌ WRONG - Ignores environment
const items = db.prepare('SELECT * FROM items').all();
```

**Problem**: Private content leaks to production build

### ❌ Client-Side Filtering

```javascript
// ❌ WRONG - Filters in browser
const items = allItems.filter(item => isDev ? true : item.public);
```

**Problem**: Private content is in production bundle (just hidden)

### ❌ No Environment Detection

```javascript
// ❌ WRONG - Manual switching required
const SHOW_ALL = true;  // Developer must remember to change this
const query = SHOW_ALL ? 'SELECT *' : 'SELECT * WHERE public = 1';
```

**Problem**: Easy to ship dev mode to production

## References

- **Database Schema**: `/DATABASE-SCHEMA.md`
- **ADR-003**: Local Dev Only Private Features
- **ADR-006**: Storage Architecture
- **ADR-010**: Vue Database Communication Pattern
- **VitePress Data Loading**: https://vitepress.dev/guide/data-loading
- **Node.js Environment Variables**: `process.env.NODE_ENV`

## Decision Rationale

This pattern ensures:

1. **Security**: Private content never leaks to production builds
2. **Usability**: Creators can see and manage all content in dev mode
3. **Consistency**: All data loaders behave the same way
4. **Discoverability**: Console logs make visibility behavior obvious
5. **Reliability**: Environment detection is automatic (no manual switching)

### Current Database State (2025-11-01)

```
Total items: 241
├── Public: 68 items
└── Private: 173 items

By Type:
├── pin: 161 (10 public, 151 private)
├── log: 14 (14 public, 0 private)
├── note: 12 (2 public, 10 private)
├── sound: 11 (8 public, 3 private)
├── post: 11 (9 public, 2 private)
├── interactive: 11 (9 public, 2 private)
├── image: 11 (9 public, 2 private)
└── video: 10 (7 public, 3 private)

Collections: 6 total (5 public, 1 private)
```

This distribution validates the need for environment-aware loading - 173 private items would be invisible to creators if loaders only showed public content.

---

**Remember**: Create mode (dev) shows all. Show mode (prod) shows public only. Data loaders must respect this distinction consistently.
