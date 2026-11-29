# Feature Specification: Tag Management & Bulk Operations

**Feature Branch**: `015-tag-management`
**Created**: 2025-10-31
**Updated**: 2025-10-31
**Status**: ✅ **PRODUCTION READY** (All 3 Phases Complete)
**Input**: User need: "We need a way to add and remove tags from items once they are created. I want to be able to select multiple items in the Idea Space Explorer and add/subtract tags in bulk. But in order to do that we need to be able to add tags initially, either in some other view or by auto-assigning a source tag on import."

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Implementation Roadmap: [/IMPLEMENTATION-ROADMAP.md](../../IMPLEMENTATION-ROADMAP.md)

**Tables Used**:
- `items` (updates) - Modifies `data.tags` JSON field

**Depends On**:
- Spec 001 (Idea Space Explorer) - provides spatial canvas and item display
- Spec 010 (Multi-Type Creative Work) - provides items table structure

**Depended On By**:
- All features that use tags for filtering/organization

**Architectural Pattern**:
- Cross-cutting concern affecting all item types (pins, notes, log entries)
- Metadata management pattern
- Bulk operations pattern

**Related ADRs**:
- ADR-006 (Storage Architecture - tags in JSON data field)
- ADR-009 (Content Organization - tag-based discovery)

---

## Problem Statement

### Current State
- ✅ Items can be created with tags
- ✅ Sync scripts auto-generate tags from metadata
- ✅ Idea Space Explorer filters by tags
- ❌ **No UI to add/remove tags after creation**
- ❌ **No bulk tag operations**
- ❌ **No tag discovery/management**
- ❌ **No way to fix tagging mistakes**

### The Gap
Without tag management:
1. **Orphaned content** - Items with no/few tags don't appear in filtered views
2. **No reorganization** - Can't recategorize content as understanding evolves
3. **No bulk updates** - Must manually edit each item individually
4. **No tag health** - Can't find untagged items or inconsistent tags
5. **Poor discoverability** - Can't see what tags exist or how they're used

### User Impact
- Idea Space Explorer becomes less useful over time
- Manual tag editing requires database access
- Bulk operations (e.g., "tag all Spotify pins with #music") are impossible
- Tag typos/inconsistencies accumulate

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Single Item Tag Management (Priority: P1)

As a site owner in Create mode, I need to add and remove tags from individual items after they're created, so that I can correct mistakes, add context, and improve discoverability over time.

**Why this priority**: Foundation for all tag operations. Cannot do bulk operations without single-item operations working first.

**Independent Test**: Create a pin, open its detail view, add 3 tags, remove 1 tag, verify changes persist and item appears in tag-filtered views.

**Acceptance Scenarios**:

1. **Given** I have a pin without a #music tag, **When** I open its detail view and add #music tag, **Then** the pin appears in #music filtered views and the tag persists after page refresh
2. **Given** I have a pin with tags #code, #javascript, #webdev, **When** I remove #javascript tag, **Then** the pin no longer appears in #javascript filtered views
3. **Given** I am adding a new tag, **When** I type the first few letters, **Then** I see autocomplete suggestions from existing tags
4. **Given** I have a pin with 10 tags, **When** I view its tags in the detail view, **Then** I see all tags clearly displayed with remove buttons
5. **Given** I try to add a duplicate tag, **When** I add #music to a pin that already has #music, **Then** the system prevents the duplicate

---

### User Story 2 - Bulk Tag Operations (Priority: P2)

As a site owner in Create mode, I need to add or remove tags from multiple items at once, so that I can efficiently reorganize large collections without editing items one by one.

**Why this priority**: Major productivity gain. Essential for managing collections of 100+ items.

**Independent Test**: Select 10 pins in Idea Space Explorer, bulk-add #favorites tag, verify all 10 items now have the tag.

**Acceptance Scenarios**:

1. **Given** I have 50 Spotify pins without #music tags, **When** I filter to show all Spotify items, select all, and bulk-add #music, **Then** all 50 pins gain the #music tag
2. **Given** I have selected 10 items with various tags, **When** I bulk-remove #outdated tag, **Then** only items that had #outdated lose it; other tags remain unchanged
3. **Given** I have selected 5 items, **When** I view the bulk tag panel, **Then** I see which tags are common to all selected items vs. partial
4. **Given** I have selected items with tags #code, #javascript, **When** I bulk-add #tutorial, **Then** all selected items gain #tutorial while keeping their existing tags
5. **Given** I have 100 selected items, **When** I perform a bulk tag operation, **Then** the operation completes within 2 seconds and shows success count

---

### User Story 3 - Multi-Select in Idea Space Explorer (Priority: P2)

As a site owner in Create mode, I need to select multiple items on the spatial canvas, so that I can perform bulk operations on them.

**Why this priority**: Required for bulk tag operations. Also enables future bulk operations (move, delete, export).

**Independent Test**: Click 5 items while holding Cmd/Ctrl, verify all 5 are selected, verify selection counter shows "5 items selected".

**Acceptance Scenarios**:

1. **Given** I am viewing the Idea Space Explorer, **When** I click an item while holding Cmd/Ctrl, **Then** the item is selected (visual highlight) and selection persists as I click other items
2. **Given** I have 3 items selected, **When** I click a 4th item without modifier key, **Then** previous selections clear and only the new item is selected
3. **Given** I have items selected, **When** I click an already-selected item while holding Cmd/Ctrl, **Then** that item is deselected
4. **Given** I have selected 10 items, **When** I view the selection toolbar, **Then** I see "10 items selected" with options to "Add Tags", "Remove Tags", "Clear Selection"
5. **Given** I have items selected, **When** I change filter/search criteria, **Then** selection is cleared (items may no longer be visible)

---

### User Story 4 - Tag Discovery & Health (Priority: P3)

As a site owner in Create mode, I need to see all my tags, find untagged items, and identify tag inconsistencies, so that I can maintain a healthy taxonomy.

**Why this priority**: Important for long-term maintainability but not blocking for basic tag operations.

**Independent Test**: Navigate to Tag Manager, see list of all tags with usage counts, click "Untagged Items" to find items without tags.

**Acceptance Scenarios**:

1. **Given** I have 161 items with various tags, **When** I view the Tag Manager, **Then** I see all unique tags sorted by usage count with item counts
2. **Given** I want to find untagged items, **When** I click "Show Untagged Items", **Then** I see all items with empty or null tags
3. **Given** I have tags #javascript and #JavaScript (case mismatch), **When** I view the Tag Manager, **Then** I see both tags and can merge them
4. **Given** I select a tag in Tag Manager, **When** I click "View Items", **Then** I see all items with that tag in a list view
5. **Given** I have an unused tag, **When** I view tags, **Then** I can delete tags with zero usage

---

### Edge Cases

- What happens when I add a tag with special characters? (Tags are normalized: lowercase, alphanumeric + hyphen, no spaces)
- What happens when I bulk-add tags to 500 items? (Operation batched, progress indicator, completes in <5 seconds)
- What happens when I try to add an empty tag? (System rejects empty strings, shows validation error)
- What happens to tag filtering when I remove the last instance of a tag? (Tag no longer appears in filter dropdown)
- What happens when I edit tags while viewing a filtered view? (View updates in real-time to reflect tag changes)
- What happens when two users edit tags simultaneously? (Single-user system, no conflict resolution needed)
- What happens when I add 100 tags to one item? (System allows but warns if >20 tags on one item)
- What happens to tag autocomplete as I type? (Updates in real-time, shows max 10 most relevant matches)

## Requirements *(mandatory)*

### Functional Requirements

#### Single Item Tag Management

- **FR-001**: System MUST provide UI to view all tags on an item
- **FR-002**: System MUST allow adding tags to an item with tag input component
- **FR-003**: System MUST allow removing tags from an item with clear UI affordance (X button)
- **FR-004**: System MUST provide autocomplete from existing tags as user types
- **FR-005**: System MUST prevent duplicate tags on same item
- **FR-006**: System MUST normalize tags (lowercase, alphanumeric + hyphen, no spaces)
- **FR-007**: System MUST persist tag changes immediately to database
- **FR-008**: System MUST update filtered views in real-time when tags change

#### Multi-Select Interface

- **FR-009**: System MUST allow selecting multiple items with Cmd/Ctrl+Click
- **FR-010**: System MUST show visual selection state (highlight/border)
- **FR-011**: System MUST display selection count ("5 items selected")
- **FR-012**: System MUST provide "Select All" and "Clear Selection" actions
- **FR-013**: System MUST show selection toolbar when items are selected
- **FR-014**: System MUST clear selection when filter/search changes
- **FR-015**: System MUST allow deselecting individual items with Cmd/Ctrl+Click

#### Bulk Tag Operations

- **FR-016**: System MUST provide "Add Tags" bulk operation for selected items
- **FR-017**: System MUST provide "Remove Tags" bulk operation for selected items
- **FR-018**: System MUST show which tags are common vs. partial across selection
- **FR-019**: System MUST complete bulk operations on 100+ items within 5 seconds
- **FR-020**: System MUST show progress indicator for bulk operations
- **FR-021**: System MUST show success count after bulk operation ("Added #music to 50 items")
- **FR-022**: System MUST batch database updates for performance

#### Tag Discovery & Health

- **FR-023**: System MUST provide Tag Manager view listing all tags
- **FR-024**: System MUST show usage count for each tag
- **FR-025**: System MUST allow sorting tags by name or usage count
- **FR-026**: System MUST provide "Show Untagged Items" filter
- **FR-027**: System MUST allow viewing all items with a specific tag
- **FR-028**: System MUST detect similar tags (case variations, typos)
- **FR-029**: System MUST allow merging/renaming tags
- **FR-030**: System MUST allow deleting unused tags

#### Tag Input Component

- **FR-031**: System MUST provide reusable TagInput component for forms
- **FR-032**: System MUST show tags as removable pills/chips
- **FR-033**: System MUST provide autocomplete dropdown with existing tags
- **FR-034**: System MUST support keyboard navigation (Tab, Enter, Backspace)
- **FR-035**: System MUST validate tag format before adding
- **FR-036**: System MUST show visual feedback for invalid tags

### Key Entities

- **Tag**: String value stored in `items.data.tags` array. Normalized format: lowercase, alphanumeric + hyphen, no spaces. Examples: `#music`, `#web-audio`, `#javascript`.

- **TagOperation**: Represents a bulk tag operation with type (add/remove), tag(s), target items, timestamp, and result count.

- **Selection**: UI state representing currently selected items with item IDs, count, and selection toolbar visibility.

- **TagStats**: Aggregated data about tag usage with tag name, item count, last used timestamp, and source platforms using tag.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can add a tag to an individual item and see it appear in tag-filtered views within 1 second

- **SC-002**: Users can select 50 items and bulk-add a tag, with operation completing within 2 seconds

- **SC-003**: Users can view Tag Manager and see all unique tags with accurate usage counts matching database state

- **SC-004**: Users can find all untagged items (if any) within 1 second of clicking "Show Untagged Items"

- **SC-005**: Tag autocomplete shows relevant suggestions within 100ms of typing

- **SC-006**: Users can select 100 items and perform bulk tag operation with completion time under 5 seconds

- **SC-007**: Tag normalization prevents duplicate tags—adding #Music to item with #music is rejected with clear message

- **SC-008**: Multi-select persists across page navigation—selecting items, scrolling/panning canvas maintains selection state

- **SC-009**: Bulk operations show accurate result counts—"Added #favorites to 23 items" matches actual database updates

- **SC-010**: Tag changes reflect in Idea Space Explorer filter immediately—adding #new-tag makes item appear in #new-tag filtered view without refresh

## Assumptions

- **Single-User System**: No concurrent tag editing. No conflict resolution needed.

- **Tags in JSON**: Tags stored as JSON array in `items.data.tags` field. No separate tags table.

- **Client-Side Validation**: Tag normalization and duplicate detection happen in browser before database update.

- **Dev Mode Only**: Tag management UI available in development mode only. Published site shows results of tagging.

- **Autocomplete Source**: Autocomplete pulls from existing tags in database. No predefined tag taxonomy.

- **Performance Target**: Bulk operations optimized for up to 500 items. Larger sets may require batching with progress indicator.

- **Tag Format**: Tags follow hashtag convention (#tagname) in UI but stored without # in database. Display formatting adds # prefix.

- **Case Insensitive**: Tag matching is case-insensitive. #Music and #music are considered duplicates.

## Dependencies

- Spec 001 (Idea Space Explorer) - spatial canvas, item display, tag filtering
- Spec 010 (Multi-Type Creative Work) - items table structure, JSON data field
- Vue 3 reactive system - for real-time UI updates
- SQLite JSON functions - for querying/updating tags in data field
- Existing TagInput component - may already exist from previous specs

## Scope Boundaries

### In Scope for MVP

**Phase 1: Single Item Tag Management**
- ✅ View tags on item detail view
- ✅ Add tags with autocomplete
- ✅ Remove tags with X button
- ✅ Tag normalization and validation
- ✅ Real-time filter updates

**Phase 2: Multi-Select & Bulk Operations**
- ✅ Cmd/Ctrl+Click multi-select
- ✅ Visual selection state
- ✅ Selection toolbar
- ✅ Bulk add tags
- ✅ Bulk remove tags
- ✅ Progress indicators

**Phase 3: Tag Discovery**
- ✅ Tag Manager view
- ✅ List all tags with usage counts
- ✅ Find untagged items
- ✅ View items by tag

### Explicitly Out of Scope

- **Hierarchical tags** (e.g., #music/electronic/techno) - flat tags only for MVP
- **Tag synonyms** (e.g., #js = #javascript) - manual merging only
- **Tag descriptions** - tags are just strings, no metadata
- **Tag colors** - visual styling deferred post-MVP
- **Tag permissions** - no public/private tags, all tags are metadata
- **Tag analytics** - no usage trends or tag recommendations
- **Tag import/export** - covered by data portability (spec 014)
- **Saved tag filters** - can filter by tag but can't save filter as preset
- **Tag-based collections** - spec 013 covers collection creation, tags are one input

### Future Enhancements (Post-MVP)

- Tag merge suggestions based on similarity
- Tag usage analytics and trends
- Keyboard shortcuts for bulk operations (e.g., Cmd+A select all visible)
- Drag-select multiple items on canvas
- Tag color coding or icons
- Recent tags shortcut
- Tag suggestions based on item content
- Batch tag import from CSV

### Constitutional Validation

This feature aligns with mattfisher.io Constitution v1.0.0:

- **Principle I (Portability First)**: Tags are simple strings in JSON. Fully exportable. No proprietary format.
- **Principle II (Exploration Over Automation)**: User manually tags items. No automatic tag generation (except source tags on import).
- **Principle III (Public/Private Explicit)**: Tags are metadata. Don't affect public/private item status.
- **Principle IV (Simple Data Model)**: Tags stored as JSON array. No separate tags table. Minimal schema complexity.
- **Principle V (Spatial Metaphor)**: Tags enable filtering in Idea Space Explorer but don't dictate spatial layout.

**No automation**: System does NOT auto-tag items based on content analysis, ML, or similarity. Only manual tagging by user.

---

## Technical Architecture

### Tag Storage

**Current Schema** (no changes needed):
```sql
-- Items table already has tags in JSON data field
items (
  id INTEGER PRIMARY KEY,
  type TEXT,  -- 'pin', 'note', 'log'
  data TEXT   -- JSON: { tags: ["tag1", "tag2", ...], ... }
)
```

**Tag Format**:
- **Storage**: `["music", "web-audio", "javascript"]` (no # prefix in database)
- **Display**: `#music #web-audio #javascript` (# added in UI)
- **Normalization**: lowercase, alphanumeric + hyphen only, no spaces

### Components

**TagInput.vue** (may already exist from previous specs)
```vue
<TagInput
  v-model="tags"
  :suggestions="existingTags"
  @add="handleAddTag"
  @remove="handleRemoveTag"
/>
```

**TagManager.vue** (new)
- Displays all tags with usage counts
- Provides filtering/sorting
- Shows untagged items
- Enables tag merging

**SelectionToolbar.vue** (new)
- Shows selection count
- Provides bulk tag actions
- Clear selection button

### API Endpoints

**GET `/api/tags/stats`**
- Returns all tags with usage counts
- Response: `{ tags: [{ name: "music", count: 45 }, ...] }`

**PATCH `/api/items/:id/tags`**
- Adds/removes tags for single item
- Body: `{ add: ["tag1"], remove: ["tag2"] }`

**POST `/api/items/bulk/tags`**
- Bulk tag operation
- Body: `{ itemIds: [1, 2, 3], add: ["tag"], remove: [] }`

**GET `/api/items/untagged`**
- Returns items with empty/null tags

---

## Implementation Notes

### Tag Normalization Function
```javascript
function normalizeTag(tag) {
  return tag
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/^#+/, '')  // Remove leading #
    .trim();
}
```

### Bulk Operation Strategy
```javascript
// Batch updates in transaction
db.transaction(() => {
  selectedItems.forEach(itemId => {
    const item = getItem(itemId);
    const tags = new Set(item.data.tags);
    tagsToAdd.forEach(tag => tags.add(tag));
    tagsToRemove.forEach(tag => tags.delete(tag));
    updateItem(itemId, { tags: Array.from(tags) });
  });
});
```

### Multi-Select State Management
```javascript
const selectedItems = ref(new Set());
const isMultiSelectMode = computed(() => selectedItems.value.size > 0);

function toggleSelection(itemId, event) {
  if (event.metaKey || event.ctrlKey) {
    // Add to selection
    if (selectedItems.value.has(itemId)) {
      selectedItems.value.delete(itemId);
    } else {
      selectedItems.value.add(itemId);
    }
  } else {
    // Replace selection
    selectedItems.value.clear();
    selectedItems.value.add(itemId);
  }
}
```

---

## Migration & Data Health

### Migration Script
Create `scripts/migrations/002-add-source-platform-to-manual-pins.js`:

```javascript
// Add source_platform='manual' to pins without source_platform
const pins = db.prepare(`
  SELECT id, data FROM items
  WHERE type = 'pin'
  AND json_extract(data, '$.source_platform') IS NULL
`).all();

pins.forEach(pin => {
  const data = JSON.parse(pin.data);
  data.source_platform = 'manual';
  db.prepare(`UPDATE items SET data = ? WHERE id = ?`)
    .run(JSON.stringify(data), pin.id);
});
```

### Sync Script Updates
Ensure all sync scripts include source tags:

```javascript
// In all sync services (YouTube, Spotify, etc.)
function transformToPinFormat(item, platform) {
  return {
    data: {
      tags: [
        platform,  // 'youtube', 'spotify', etc.
        ...extractMetadataTags(item)
      ],
      source_platform: platform,
      // ... rest of data
    }
  };
}
```

---

## Open Questions

1. **Tag limit per item?** Suggested: 20 tags max. Warn user if exceeded.
2. **Tag character limit?** Suggested: 50 characters max per tag.
3. **Tag merge UX?** How do we present tag merging in UI? Checkbox list?
4. **Keyboard shortcuts?** Should we support Cmd+A for select all?
5. **Drag-select?** Should we support dragging to select multiple items?

---

## Related Specs

- **Spec 001 (Idea Space Explorer)**: Provides canvas and tag filtering
- **Spec 002 (Social Bookmark Sync)**: Generates source tags on import
- **Spec 007 (Collection Visibility Model)**: Uses tags in query builder
- **Spec 010 (Multi-Type Creative Work)**: Defines items table structure
- **Spec 014 (Data Portability)**: Exports tags with items
