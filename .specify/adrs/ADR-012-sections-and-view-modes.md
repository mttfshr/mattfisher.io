# ADR-012: Sections and View Modes Architecture

**Status**: Accepted
**Date**: 2025-11-09
**Deciders**: Matt Fisher
**Related Specs**: 001 (Idea Space), 007 (Collections), 016 (Item Details)
**Related ADRs**: ADR-003 (Create vs Show Mode), ADR-011 (Data Loader Visibility)

---

## Context and Problem Statement

The application has evolved to support multiple ways of viewing content:
- Collections (user-defined, tag-query based)
- Ad-hoc content groupings (by type)
- Multiple presentation modes (Grid, List, Spatial, Portfolio)

We need to clarify the distinction between:
1. **Sections** - System-defined content groupings by item type
2. **Collections** - User-defined content groupings by tag queries
3. **View Modes** - Presentation styles that can be applied to any content set

Additionally, the term "Workbook" was serving dual purposes (both as a section name and a view mode name), creating confusion.

## Decision

### 1. Sections: Type-Based System Groupings

Sections are **hardcoded, type-based content groupings** that organize items by their fundamental type.

#### Four Sections Defined:

**1. Workbook** (`/workbook/`)
- **Contains**: All digital work (videos, images, sounds, interactive, posts) excluding Log and Notes
- **Item types**: `video`, `image`, `sound`, `interactive`, `post`
- **Show mode**: ✓ Public (Folio view only)
- **Create mode**: ✓ All views (Grid, List, Spatial, Folio)
- **Default view**: Folio

**2. Log** (`/log/`)
- **Contains**: All log entries
- **Item types**: `log`
- **Show mode**: ✓ Public (Chronological view only)
- **Create mode**: ✓ Chronological view + List view
- **Default view**: Chronological (reverse chronological, Tumblr-style)

**3. Notes** (`/notes/`)
- **Contains**: All notes
- **Item types**: `note`
- **Show mode**: ✓ Public (Filesystem view only)
- **Create mode**: ✓ Filesystem view + List view
- **Default view**: Filesystem (hierarchical directory emulation)

**4. Pins** (`/pins/`)
- **Contains**: All pins
- **Item types**: `pin`
- **Show mode**: ✗ Hidden (private only)
- **Create mode**: ✓ Grid, List, Folio views (NO Spatial - too many items)
- **Default view**: Grid

### 2. Collections: Tag-Query Based User Groupings

Collections are **user-defined, tag-query based content groupings** that can contain any mix of item types.

- **Definition**: Defined by tag queries in database
- **Item types**: Any/mixed (not type-restricted)
- **Show mode**: ✓ Public collections only (Spatial, Folio views)
- **Create mode**: ✓ All collections (Grid, List, Spatial, Folio views)
- **Default view**: Spatial (Idea Space Explorer)

### 3. View Mode Renaming: "Workbook" → "Folio"

To eliminate naming confusion, the "Workbook" view mode is renamed to **"Folio"**.

**Rationale**:
- **Workbook** = A *section* (set of items: all digital work)
- **Folio** = A *view mode* (portfolio-style presentation)

This resolves the conflict where "Workbook" was doing double duty.

### 4. View Modes Defined

Four presentation modes for displaying content:

**1. Grid** (`?view=grid`)
- Responsive grid of item thumbnail cards
- Best for: Browsing large sets, visual content

**2. List** (`?view=list`)
- Linear list with metadata
- Best for: Scanning titles, text-heavy content

**3. Spatial** (`?view=spatial`)
- 2D canvas with draggable positioning (Idea Space Explorer)
- Best for: Exploring relationships, small to medium sets
- **Limitation**: Not suitable for very large sets (e.g., all pins)

**4. Folio** (`?view=folio`)
- Portfolio-style presentation (formerly "Workbook view")
- Best for: Showcasing finished work, curated presentations

### 5. View Availability Matrix

| Section/Collection | Show Mode Views | Create Mode Views | Default View |
|-------------------|-----------------|-------------------|--------------|
| **Workbook** | Folio | Grid, List, Spatial, Folio | Folio |
| **Log** | Chronological | Chronological, List | Chronological |
| **Notes** | Filesystem | Filesystem, List | Filesystem |
| **Pins** | N/A (hidden) | Grid, List, Folio | Grid |
| **Collections** | Spatial, Folio | Grid, List, Spatial, Folio | Spatial |

**View Menu Visibility Rule**: View menu appears in toolbar only when 2+ views are available for current section/collection.

### 6. Navigation Structure

**AppMenu → Sections Submenu**:
- **Show mode**: Workbook, Log, Notes (3 items)
- **Create mode**: Workbook, Log, Notes, Pins (4 items)

**AppMenu → Collections Submenu**:
- **Show mode**: Public collections only
- **Create mode**: All collections

### 7. URL Structure

**Sections**:
- `/workbook/` → Workbook section (Folio view by default)
- `/workbook/?view=grid` → Workbook section (Grid view)
- `/log/` → Log section (Chronological view)
- `/notes/` → Notes section (Filesystem view)
- `/pins/` → Pins section (Grid view, Create mode only)

**Collections**:
- `/collections/{slug}/` → Collection (Spatial view by default)
- `/collections/{slug}/?view=folio` → Collection (Folio view)

## Implementation Requirements

### Data Layer

**Section Filtering Logic**:
```javascript
// Workbook: All digital work except Log and Notes
const workbookTypes = ['video', 'image', 'sound', 'interactive', 'post']
const workbookItems = items.filter(item => workbookTypes.includes(item.type))

// Log: All log entries
const logItems = items.filter(item => item.type === 'log')

// Notes: All notes
const noteItems = items.filter(item => item.type === 'note')

// Pins: All pins
const pinItems = items.filter(item => item.type === 'pin')
```

### Component Updates

**1. Update iconRegistry.js**:
```javascript
// Add Folio icon (rename from BookOpen to avoid confusion)
export const viewModeIcons = {
  grid: Grid3x3,
  list: List,
  spatial: Network,
  folio: BookOpen  // Renamed from 'workbook'
}
```

**2. Update AppMenu.vue**:
```javascript
// Sections submenu (context-aware)
const sections = computed(() => {
  const items = [
    { id: 'workbook', label: 'Workbook', route: '/workbook/' },
    { id: 'log', label: 'Log', route: '/log/' },
    { id: 'notes', label: 'Notes', route: '/notes/' }
  ]

  // Add Pins in Create mode only
  if (props.isCreateMode) {
    items.push({ id: 'pins', label: 'Pins', route: '/pins/' })
  }

  return items
})
```

**3. View Mode Availability Logic**:
```javascript
const getAvailableViews = (sectionOrCollection, isCreateMode) => {
  const viewMap = {
    // Sections
    workbook: {
      show: ['folio'],
      create: ['grid', 'list', 'spatial', 'folio']
    },
    log: {
      show: ['chronological'],
      create: ['chronological', 'list']
    },
    notes: {
      show: ['filesystem'],
      create: ['filesystem', 'list']
    },
    pins: {
      show: [], // Hidden in Show mode
      create: ['grid', 'list', 'folio']
    },
    // Collections
    collection: {
      show: ['spatial', 'folio'],
      create: ['grid', 'list', 'spatial', 'folio']
    }
  }

  const mode = isCreateMode ? 'create' : 'show'
  return viewMap[sectionOrCollection]?.[mode] || []
}
```

### Route Structure

**Create Section Routes**:
- `/workbook/index.md` - Workbook section page
- `/log/index.md` - Log section page (exists)
- `/notes/index.md` - Notes section page (exists)
- `/pins/index.md` - Pins section page (Create mode only)

**Route Guards** (for Pins):
```javascript
// In Layout.vue or route middleware
const isPinsRoute = route.path.startsWith('/pins/')
if (isPinsRoute && !isCreateMode) {
  // Redirect to 404 or home in Show mode
  router.replace('/')
}
```

## Consequences

### Positive

1. **Clear Separation**: Sections vs Collections are now distinct concepts
2. **Naming Clarity**: "Workbook" and "Folio" no longer conflict
3. **Scalability**: Pins can be managed separately without overwhelming Spatial view
4. **Flexibility**: Each section has appropriate view modes for its content type
5. **Consistency**: View modes work uniformly across sections and collections

### Negative

1. **Implementation Work**: Requires creating new section routes and updating navigation
2. **Learning Curve**: Users need to understand Sections vs Collections distinction
3. **Route Proliferation**: More top-level routes to maintain

### Migration Path

1. ✅ Rename view mode: "Workbook" → "Folio" in iconRegistry and all components
2. ✅ Update AppMenu to show 4 sections in Create mode, 3 in Show mode
3. ✅ Create `/pins/index.md` route with Grid/List/Folio view support
4. ✅ Implement view availability logic per section/collection
5. ✅ Add route guard to hide `/pins/` in Show mode
6. ✅ Update all "Workbook view" references to "Folio view" in UI text

## Related Patterns

**Follows**:
- ADR-003: Create vs Show Mode (visibility control)
- ADR-011: Data Loader Visibility Pattern (environment-aware loading)

**Influences**:
- Navigation structure (AppMenu)
- View switcher logic (ViewSwitcherFAB)
- Route generation (VitePress paths)

## Examples

### Show Mode Navigation
```
Sections:
  - Workbook (Folio view only)
  - Log (Chronological view only)
  - Notes (Filesystem view only)

Collections:
  - Music (Spatial or Folio)
  - Field Recordings (Spatial or Folio)
```

### Create Mode Navigation
```
Sections:
  - Workbook (Grid, List, Spatial, Folio)
  - Log (Chronological, List)
  - Notes (Filesystem, List)
  - Pins (Grid, List, Folio)

Collections:
  - Music (Grid, List, Spatial, Folio)
  - All collections...
```

---

**Summary**: Sections organize items by type (system-defined), Collections organize items by tags (user-defined), and View Modes are presentation styles applicable to any content set. The "Workbook" view mode is renamed to "Folio" to eliminate naming conflicts with the "Workbook" section.
