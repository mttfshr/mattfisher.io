# Feature Specification: Collection-Based Navigation

**Feature Branch**: `013-collection-based-navigation`
**Created**: 2025-10-21
**Updated**: 2025-11-01
**Status**: In Progress (FAB Navigation Complete)
**Input**: User description: "In Create and Show modes, users should be able to see available collections and navigate into them. This should be presented in a way that enhances spec 006-new-media-styling. Site navigation should include a collections overview page or nav item. Clicking on a collection takes the user to the idea-space explorer view for that collection, showing associated pins, log entries and notes. Users should be able to switch between viewing all collections and viewing individual collections easily. The design should be clean and minimal, focusing on visual representation of collections through thumbnails and titles. Navigation between collections should be seamless, with clear indicators of the current view. When viewing a specific idea in a collection's idea-space explorer, and that item belongs to multiple collections, there should be a way to see which other collections it is part of and navigate to those collections as well. Collections should be able to be named independently of the tags that define that collection so the label that appears in navigation is meaningful."

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Implementation Roadmap: [/IMPLEMENTATION-ROADMAP.md](../../IMPLEMENTATION-ROADMAP.md)

**Tables Used**: 
- `collections` (uses)
- `items` (uses)
- `collection_positions` (uses)

**Depends On**: 
- Spec 007 (Collection Visibility Model) - uses collections table
- Spec 010 (Multi-Type Creative Work) - uses items table
- Spec 001 (Idea-Space Explorer) - navigates to collection views

**Depended On By**: None

**Architectural Pattern**: 
- Tag-based collections (saved searches)
- Canonical URLs (/collections/[slug])

**Related ADRs**: 
- ADR-006 (Storage Architecture)
- ADR-007 (Foundation Architecture - Tier 3)
- ADR-009 (Content Organization)

---

⚠️ **Note**: This spec needs to be expanded with user stories, functional requirements, and success criteria before implementation. Currently contains only the input description.

---

## Implementation Notes

### FAB Navigation System (Completed 2025-11-01)

**Four-Tier Floating Action Button Stack** - Context-aware navigation that persists across all views:

**Files Created**:
- `docs/.vitepress/components/navigation/FABStack.vue` - Container for stacked FABs
- `docs/.vitepress/components/navigation/SectionNavigatorFAB.vue` - Site-level navigation
- `docs/.vitepress/components/navigation/CollectionSwitcherFAB.vue` - Collection switching
- `docs/.vitepress/components/navigation/ViewSwitcherFAB.vue` - Grid/List/Spatial/Workbook views
- `docs/.vitepress/components/navigation/MetadataFAB.vue` - Item info toggle (workbook)

**Navigation Hierarchy**:
```
FABStack (fixed bottom-right, z-index: 2000)
  ├── SectionNavigatorFAB (always visible)
  │   └── Home, Items, Collections, Log, Notes, Admin
  ├── CollectionSwitcherFAB (collection pages only)
  │   └── Quick collection navigation with scrollable menu
  ├── ViewSwitcherFAB (collection pages only)
  │   └── Grid ▦, List ☰, Spatial ◈, Workbook ▤
  └── MetadataFAB (workbook view only)
      └── Toggle item information panel
```

**Global State Management**:
- **Provide/Inject Pattern**: Layout.vue provides global view state
  - `globalViewMode` - Shared across all collection views
  - `globalMetadataVisible` - Shared with WorkbookViewer
- **Context-Aware Display**: FABs show/hide based on route
  - `isCollectionPage`: Path starts with `/collections/` (not index)
  - `isWorkbookView`: Collection page + viewMode === 'workbook'
  - `currentCollectionSlug`: Extracted from route path

**Files Modified**:
- `docs/.vitepress/theme/Layout.vue` - Global FAB implementation with state
- `docs/.vitepress/components/collections/CollectionView.vue` - Uses injected state
- `docs/.vitepress/components/workbook/WorkbookViewer.vue` - Accepts metadata prop
- `docs/.vitepress/components/workbook/WorkbookControls.vue` - Removed local metadata button

**Design Decisions**:
- **Fixed positioning**: Bottom-right (2rem, 2rem) with reserved content padding
- **Vertical stacking**: `flex-direction: column-reverse` (bottom-to-top)
- **Pointer events**: Click-through container, interactive children
- **Active state highlighting**: Based on route path and view mode
- **Smart collection icons**: Auto-selected based on collection name (🎵 music, 🎬 video, etc.)

### Collection Overview Page (Completed 2025-11-01)

**Unified Gallery View** - Collections displayed as generated collages:

**Location**: `/collections/` (`docs/collections/index.md`)

**Features**:
- ContentGallery with CollectionThumbnail cards
- 1-4 item collages (single, double split, triple asymmetric, quad 2x2)
- Chronological sorting (most recent first)
- Click navigation to individual collection pages

### Collections Index & Navigation (Completed)

**Implementation Status**:
- ✅ Collections overview page with gallery view
- ✅ FAB-based section navigation (always visible)
- ✅ FAB-based collection switching (collection pages)
- ✅ FAB-based view mode switching (Grid/List/Spatial/Workbook)
- ✅ Context-aware FAB display (shows/hides based on route)
- ✅ Global state management (provide/inject)
- ✅ Smart collection icons and active state
- ⏳ Multi-collection membership display (pending)
- ⏳ Collection-to-collection navigation from items (pending)

### Navigation Flow

**Current Implementation**:
1. **Site Level**: SectionNavigatorFAB → Navigate to any major section
2. **Collections Overview**: `/collections/` → Gallery of all collections
3. **Collection View**: Click collection → Navigate to collection page
4. **View Switching**: ViewSwitcherFAB → Change between Grid/List/Spatial/Workbook
5. **Collection Switching**: CollectionSwitcherFAB → Jump between collections
6. **Metadata Toggle**: MetadataFAB (workbook only) → Show/hide item info

**Navigation Persistence**:
- FABStack visible on all pages (global Layout.vue)
- View mode persists across collection navigation
- Metadata visibility persists when switching views
- Active states highlight current section/collection/view