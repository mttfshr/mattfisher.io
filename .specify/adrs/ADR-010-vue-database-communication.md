# ADR-010: Vue Component to Database Communication Pattern

**Status**: Accepted
**Date**: 2025-10-29
**Deciders**: Matt Fisher
**Related Specs**: 005 (Log), and all future content-type specs
**Supersedes**: None
**Related ADRs**: ADR-003 (Local Dev Only Private Features), ADR-006 (Storage Architecture)

---

## Context and Problem Statement

During implementation of Spec 005 (Log), a recurring anti-pattern emerged:

1. **Attempt**: Try to import `better-sqlite3` directly in Vue component
2. **Error**: "Module externalized for browser compatibility"
3. **Fix**: Create data loader + API endpoint
4. **Repeat**: Same pattern on next feature

### The Core Issue

**Vue components run in the browser. SQLite runs in Node.js. These environments cannot directly communicate.**

This architectural reality is fundamental but easy to forget when rapidly implementing features. Without clear documentation, developers waste time repeatedly discovering:
- Database access doesn't work from Vue
- Data loaders cache in dev mode
- API endpoints are needed for live updates

### Lessons from Spec 005

When implementing the log feed, we initially:
1. Tried to query database directly from `[slug].md` → Failed
2. Created data loader → Worked but data was stale
3. Added API endpoint + onMounted fetch → Finally worked with live updates

**Time wasted**: ~30 minutes rediscovering the correct pattern

## Decision

### Canonical Pattern: Two Communication Paths

Vue components access database data through **exactly two mechanisms** depending on context:

#### Path 1: Build-Time Data Loading (Static Generation)

```
Database (Node) → Data Loader (Node) → VitePress Build → Static JSON → Vue Component (Browser)
```

**Used for**: Production builds, static page generation

**How it works**:
```javascript
// Step 1: Data Loader (Node.js context)
// docs/.vitepress/loaders/log.data.js
import Database from 'better-sqlite3';

export default {
  load() {
    const db = new Database('data/mattfisher.db', { readonly: true });
    const entries = db.prepare('SELECT * FROM items WHERE type = ?').all('log');
    db.close();
    return { entries };
  }
}

// Step 2: Page imports loader (build time)
// docs/log/index.md
<script setup>
import { data as logData } from '../.vitepress/loaders/log.data.js';
// logData.entries is now static data embedded in page
</script>

// Step 3: Vue component receives static data
// LogFeed.vue
const props = defineProps({
  entries: Array  // Static data from loader
});
```

**Characteristics**:
- ✅ Fast: Data embedded in HTML
- ✅ No database queries at runtime
- ❌ Data is stale (build-time snapshot)
- ❌ Changes require rebuild

#### Path 2: API Endpoints (Live Data in Dev Mode)

```
Vue Component (Browser) → HTTP Request → API Handler (Node) → Database (Node) → JSON Response
```

**Used for**: Dev mode CRUD operations, live data refresh

**How it works**:
```javascript
// Step 1: API Handler (Node.js context)
// docs/.vitepress/dev-api/handler.js
export async function handleAPIRequest(req, res) {
  if (path === '/api/log' && req.method === 'GET') {
    const db = new Database('./data/mattfisher.db');
    const entries = db.prepare('SELECT * FROM items WHERE type = ?').all('log');
    res.end(JSON.stringify({ success: true, entries }));
    return;
  }
}

// Step 2: Vue component fetches (browser context)
// LogFeed.vue
onMounted(async () => {
  if (isDev) {
    const response = await fetch('/api/log');
    const data = await response.json();
    liveEntries.value = data.entries;
  }
});
```

**Characteristics**:
- ✅ Live data: Always current
- ✅ Enables CRUD operations
- ✅ Dev mode only (no production overhead)
- ❌ Requires HTTP request
- ❌ Only works in dev server

### Anti-Patterns (DO NOT DO)

#### ❌ Direct Database Import in Vue Component

```javascript
// ❌ WRONG - This will fail
<script setup>
import Database from 'better-sqlite3';  // Error: module externalized
const db = new Database('data.db');     // Never runs
</script>
```

**Why it fails**: `better-sqlite3` is a native Node.js module. Browsers cannot run Node.js code.

#### ❌ Direct Database Import in Markdown Template

```javascript
// ❌ WRONG - This also fails
// docs/log/[slug].md
<script setup>
import Database from 'better-sqlite3';  // Error: module externalized
const entry = (() => {
  const db = new Database('data.db');   // Never runs
  return db.prepare('SELECT * FROM items WHERE slug = ?').get(slug);
})();
</script>
```

**Why it fails**: Even though this runs at page load time, it's still in browser context.

#### ❌ Data Loader Without API for Dev Mode

```javascript
// ❌ INCOMPLETE - Data is stale in dev mode
// Only uses data loader, no API endpoint
// Changes to database won't appear until server restart
```

**Why it's bad**: VitePress data loaders cache aggressively. Creating/editing/deleting items won't be reflected in the UI.

### Complete Implementation Checklist

When adding a new content type (notes, pins, workbook entries, etc.), implement BOTH paths:

#### Build-Time Path (Required)

- [ ] Create `docs/.vitepress/loaders/[type].data.js`
  - Import `better-sqlite3` (Node context)
  - Filter by `type='[type]'`
  - Apply `public=1` filter in production
  - Parse JSON `data` field
  - Return structured data
- [ ] Create `docs/[type]/[slug].paths.js`
  - Generate static pages for public items
  - Return `{ params: { slug } }` array
- [ ] Import loader in page template
  - `import { data } from '../.vitepress/loaders/[type].data.js'`
  - Pass to component as props

#### Dev Mode API Path (Required for CRUD)

- [ ] Add `GET /api/[type]` endpoint in `handler.js`
  - Query database in Node context
  - Return all items (dev mode shows drafts)
  - Parse JSON fields
- [ ] Add `POST /api/[type]` endpoint
  - Insert with `type='[type]'`
  - Validate required fields
  - Return created item
- [ ] Add `PUT /api/[type]/:id` endpoint
  - Update existing item
  - Validate ownership/type
  - Return updated item
- [ ] Add `DELETE /api/[type]/:id` endpoint
  - Delete item and related data
  - Return success status
- [ ] Update Vue component to fetch from API in dev mode
  ```javascript
  onMounted(async () => {
    if (isDev) {
      const response = await fetch('/api/[type]');
      const data = await response.json();
      liveData.value = data.items;
    }
  });
  ```

## Consequences

### Positive

- **Clear Mental Model**: Two paths, clearly documented
- **No Time Wasted**: Developers know the pattern upfront
- **Best of Both Worlds**: Static speed + live dev updates
- **Consistent Architecture**: All content types follow same pattern

### Negative

- **Duplication**: Must implement both data loader AND API endpoints
- **Testing Complexity**: Need to test both paths
- **Initial Overhead**: Takes longer to set up each content type

### Neutral

- **Dev vs Prod Divergence**: Different data sources in different modes
  - Mitigated by: Comprehensive testing of production builds

## Implementation Notes

### Data Loader Caching

VitePress data loaders cache aggressively in dev mode. Even with `watch: ['data/mattfisher.db']`, changes don't always trigger reloads. This is why API endpoints are necessary for live dev updates.

### Production API Removal

API endpoints in `docs/.vitepress/dev-api/` are only available during `vitepress dev`. They don't exist in the production build, keeping the static site purely static.

### Hybrid Approach for Dev Mode

The optimal pattern for dev mode is:
1. Use data loader for initial page load (fast)
2. Use API endpoint in `onMounted()` to fetch live data (accurate)
3. Display live data if available, fallback to static data

```javascript
const liveEntries = ref(props.entries);  // Start with static data

onMounted(async () => {
  if (isDev) {
    const response = await fetch('/api/log');
    const data = await response.json();
    liveEntries.value = data.entries;  // Replace with live data
  }
});

// Use liveEntries in template
const displayEntries = computed(() =>
  isDev ? liveEntries.value : props.entries
);
```

## References

- **Spec 005**: First implementation of this pattern
- **VitePress Data Loaders**: https://vitepress.dev/guide/data-loading
- **better-sqlite3**: Native Node.js module, cannot run in browser
- **ADR-003**: Documents dev-only features architecture

## Decision Rationale

This pattern emerged organically during implementation but should have been decided architecturally upfront. Documenting it now prevents:
- Repeated debugging sessions
- Frustration with "why doesn't this work?"
- Inconsistent implementations across features
- Knowledge loss between sessions

**Time saved per feature**: ~30 minutes
**Features affected**: 005, 011, and all future content types (~8 more)
**Total time savings**: ~4 hours across project

---

**Remember**: Vue lives in browser. Database lives in Node.js. They communicate through data loaders (build time) or API endpoints (dev mode). Never try to mix them directly.
