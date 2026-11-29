# Feature Specification: Sections and View Modes Architecture

**Feature Branch**: `017-sections-and-view-modes`
**Created**: 2025-11-09
**Status**: Ready for Planning
**Related ADR**: ADR-012 (Sections and View Modes)

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- ADR-012: [/.specify/adrs/ADR-012-sections-and-view-modes.md](../../.specify/adrs/ADR-012-sections-and-view-modes.md)

**Tables Used**:
- `items` (uses) - All item types for sections filtering
- `collections` (uses) - User-defined collections with tag queries

**Depends On**:
- Spec 001 (Idea Space Explorer) - Spatial view
- Spec 007 (Collection Visibility Model) - Collections
- Spec 011 (Notes) - Notes section
- Spec 012 (Workbook View) - Folio view (renamed from Workbook view)
- Icon Registry (Lucide icons migration) - View mode icons

**Depended On By**: Future navigation and view features

**Architectural Pattern**:
- Type-driven content organization (Sections)
- Tag-query based content organization (Collections)
- View mode polymorphism (same content, different presentations)
- Create/Show mode visibility control

**Related ADRs**:
- ADR-003 (Create vs Show Mode)
- ADR-011 (Data Loader Visibility Pattern)
- ADR-012 (Sections and View Modes) - PRIMARY

---

## Problem Statement

The application currently conflates:
1. **Content groupings** (how items are organized)
2. **Presentation modes** (how content is displayed)
3. **Section types** (system vs user-defined)

Additionally, "Workbook" served dual purposes:
- As a section name (set of all digital work)
- As a view mode name (portfolio-style presentation)

This creates confusion and limits scalability.

## Solution Overview

Implement a clear three-tier architecture:

### 1. Sections (System-Defined, Type-Based)
Four hardcoded sections that group items by type:
- **Workbook** - All digital work (video, image, sound, interactive, post)
- **Log** - All log entries
- **Notes** - All notes
- **Pins** - All pins (Create mode only)

### 2. Collections (User-Defined, Tag-Query Based)
User-created groupings based on tag queries that can contain any item types.

### 3. View Modes (Presentation Styles)
Four ways to present any content set:
- **Grid** - Responsive grid of thumbnails
- **List** - Linear list with metadata
- **Spatial** - 2D canvas (Idea Space Explorer)
- **Folio** - Portfolio presentation (RENAMED from "Workbook view")

## Functional Requirements

### FR1: Section Routes and Filtering

**FR1.1: Workbook Section** (`/workbook/`)
- Filter: `type IN ('video', 'image', 'sound', 'interactive', 'post')`
- Show mode: Folio view only
- Create mode: Grid, List, Spatial, Folio views
- Default view: Folio

**FR1.2: Log Section** (`/log/`)
- Filter: `type = 'log'`
- Show mode: Chronological view only (existing)
- Create mode: Chronological view + List view
- Default view: Chronological

**FR1.3: Notes Section** (`/notes/`)
- Filter: `type = 'note'`
- Show mode: Filesystem view only (existing)
- Create mode: Filesystem view + List view
- Default view: Filesystem

**FR1.4: Pins Section** (`/pins/`)
- Filter: `type = 'pin'`
- Show mode: Hidden (404 or redirect to home)
- Create mode: Grid, List, Folio views (NO Spatial - too many items)
- Default view: Grid

### FR2: View Mode Renaming

**FR2.1: Rename "Workbook" view to "Folio"**
- Update iconRegistry.js: `viewModeIcons.folio`
- Update all UI text: "Workbook view" → "Folio view"
- Update all components using view mode
- Keep BookOpen icon (semantically appropriate for portfolio)

**FR2.2: Maintain backwards compatibility**
- Accept `?view=workbook` and redirect to `?view=folio`
- Or silently map workbook → folio in route handling

### FR3: Navigation Structure

**FR3.1: AppMenu Sections Submenu**
- Show mode: Display 3 sections (Workbook, Log, Notes)
- Create mode: Display 4 sections (Workbook, Log, Notes, Pins)
- Each section links to its default view

**FR3.2: View Menu Visibility**
- Show view switcher only when 2+ views available
- Hide view switcher when only 1 view available (e.g., Log in Show mode)

### FR4: View Availability Logic

Implement view availability matrix per section/collection:

| Section/Collection | Show Mode | Create Mode | Default |
|-------------------|-----------|-------------|---------|
| Workbook | folio | grid, list, spatial, folio | folio |
| Log | chronological | chronological, list | chronological |
| Notes | filesystem | filesystem, list | filesystem |
| Pins | N/A | grid, list, folio | grid |
| Collections | spatial, folio | grid, list, spatial, folio | spatial |

### FR5: Route Guards

**FR5.1: Pins Route Protection**
- In Show mode (production): `/pins/` routes return 404 or redirect to `/`
- In Create mode (development): `/pins/` routes work normally

## Non-Functional Requirements

**NFR1: Performance**
- Section filtering executes at query level (database), not in memory
- View switching is instant (same data, different presentation)

**NFR2: Accessibility**
- View mode icons have clear labels
- Keyboard navigation between views (Tab, Arrow keys)

**NFR3: Maintainability**
- Centralized view mode configuration
- Single source of truth for section definitions

## User Scenarios

### US1: Creator Browsing Digital Work
**Actor**: Creator (Create mode)
**Goal**: View all digital work in portfolio style

1. Navigate to Sections → Workbook
2. See all videos, images, sounds, interactive, posts in Folio view
3. Switch to Grid view to see thumbnail overview
4. Switch to Spatial view to see relationships
5. Switch back to Folio for presentation mode

**Success Criteria**: All views work, switching is seamless

### US2: Visitor Viewing Curated Work
**Actor**: Visitor (Show mode)
**Goal**: View public work as intended

1. Navigate to Sections → Workbook
2. See only public items in Folio view (portfolio presentation)
3. No view switcher visible (only 1 view available)
4. Cannot access `/pins/` (404 or redirect)

**Success Criteria**: Only public content visible, Pins hidden

### US3: Creator Managing Pins
**Actor**: Creator (Create mode)
**Goal**: Review and organize all pins

1. Navigate to Sections → Pins
2. See all pins in Grid view by default
3. Switch to List view for metadata scanning
4. Switch to Folio view for presentation preview
5. Spatial view not available (too many items)

**Success Criteria**: Grid, List, Folio work; Spatial unavailable

### US4: Creator Working with Collections
**Actor**: Creator (Create mode)
**Goal**: View a collection in multiple ways

1. Navigate to Collections → Music
2. See collection in Spatial view (default)
3. Switch to Folio view for portfolio presentation
4. Switch to Grid for overview
5. Switch to List for detailed metadata

**Success Criteria**: All 4 views available and work correctly

## Success Criteria

**SC1**: Section filtering works correctly
- Workbook shows only digital work types
- Log shows only log entries
- Notes shows only notes
- Pins shows only pins

**SC2**: View mode renaming complete
- No references to "Workbook view" in UI
- All references say "Folio view"
- Icon registry updated
- Backwards compatibility maintained

**SC3**: Navigation reflects Create/Show mode
- Show mode: 3 sections visible
- Create mode: 4 sections visible (incl. Pins)
- View switcher appears only when 2+ views available

**SC4**: View availability enforced
- Each section/collection respects its view mode matrix
- Unavailable views don't appear in switcher
- Default views load correctly

**SC5**: Route guards work
- `/pins/` hidden in Show mode
- `/pins/` accessible in Create mode

## Out of Scope

- Customizable section definitions (sections are hardcoded by design)
- Custom view modes (4 views are fixed: Grid, List, Spatial, Folio)
- Per-item view preferences (view applies to entire section/collection)
- View mode persistence across sessions (fresh load uses default view)

## Technical Considerations

### View Mode Configuration
```javascript
const SECTIONS = {
  workbook: {
    types: ['video', 'image', 'sound', 'interactive', 'post'],
    views: {
      show: ['folio'],
      create: ['grid', 'list', 'spatial', 'folio']
    },
    default: 'folio'
  },
  log: {
    types: ['log'],
    views: {
      show: ['chronological'],
      create: ['chronological', 'list']
    },
    default: 'chronological'
  },
  notes: {
    types: ['note'],
    views: {
      show: ['filesystem'],
      create: ['filesystem', 'list']
    },
    default: 'filesystem'
  },
  pins: {
    types: ['pin'],
    views: {
      show: [], // Hidden in Show mode
      create: ['grid', 'list', 'folio']
    },
    default: 'grid'
  }
}
```

### Icon Registry Update
```javascript
// Rename workbook → folio
export const viewModeIcons = {
  grid: Grid3x3,
  list: List,
  spatial: Network,
  folio: BookOpen  // Was: workbook: BookOpen
}
```

### Route Structure
- Sections: `/workbook/`, `/log/`, `/notes/`, `/pins/`
- Collections: `/collections/{slug}/`
- View parameter: `?view=grid|list|spatial|folio`
- Example: `/workbook/?view=grid`

## Dependencies

- ADR-012 must be finalized
- Icon registry already migrated to Lucide
- Existing section routes (Log, Notes) already functional
- Collections infrastructure already in place

## Risks & Mitigations

**Risk**: Breaking existing `/workbook/` routes
**Mitigation**: Workbook section keeps same URL, only view name changes

**Risk**: Confusion between Workbook section and Folio view
**Mitigation**: Clear naming, documentation, UI labels

**Risk**: Performance with large pin sets
**Mitigation**: Exclude Spatial view for Pins section

---

## Constitution Alignment

**Principle III: Public/Private Boundary**
✅ Sections respect Create/Show mode
✅ Pins hidden in Show mode
✅ View availability differs by mode

**Principle IV: Simple Data Model**
✅ Sections are type-based filters (simple)
✅ No new database tables required
✅ View modes are presentation only

**Principle VI: Minimal Viable Complexity**
✅ Clear separation of concerns (content vs presentation)
✅ Hardcoded sections (no runtime configuration complexity)
✅ 4 view modes (fixed, not extensible)

**No Violations Detected**
