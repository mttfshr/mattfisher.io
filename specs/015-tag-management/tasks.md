# Implementation Tasks: Tag Management & Bulk Operations

**Spec**: 015-tag-management
**Status**: Phase 1-3 Complete ✅ | Phase 4 Deferred
**Priority**: P1 (Critical for Idea Space Explorer usability)
**Completed**: 2025-11-01

---

## Phase 1: Foundation & Single Item Tag Management ✅ COMPLETE

### Task 1.1: Create TagInput Component ✅
**Status**: COMPLETE
**Estimated**: 2 hours
**Dependencies**: None
**Files**: `docs/.vitepress/components/collections/TagInput.vue`

Create reusable tag input component with:
- Display tags as removable pills/chips
- Add new tags with text input
- Autocomplete from existing tags
- Tag normalization (lowercase, alphanumeric + hyphen)
- Duplicate prevention
- Keyboard navigation (Tab, Enter, Backspace to delete)
- Validation feedback

**Acceptance**:
- Can add tags with autocomplete
- Can remove tags with X button
- Pressing Backspace on empty input removes last tag
- Invalid tags show error message
- Duplicate tags are rejected

---

### Task 1.2: Create Tag Normalization Utility ✅
**Status**: COMPLETE
**Estimated**: 30 minutes
**Dependencies**: None
**Files**: `docs/.vitepress/utils/tagQueryUtils.js`

Create tag utility functions:
```javascript
export function normalizeTag(tag) {
  return tag
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/^#+/, '')  // Remove leading #
    .trim();
}

export function formatTagForDisplay(tag) {
  return '#' + tag;
}

export function validateTag(tag) {
  if (!tag || tag.length === 0) return 'Tag cannot be empty';
  if (tag.length > 50) return 'Tag too long (max 50 characters)';
  return null;  // Valid
}
```

**Acceptance**:
- `normalizeTag('Music!')` returns `'music'`
- `normalizeTag('#Web Audio')` returns `'web-audio'`
- `formatTagForDisplay('music')` returns `'#music'`
- `validateTag('')` returns error message

---

### Task 1.3: Add Tag Management to Item Detail View
**Estimated**: 2 hours
**Dependencies**: Task 1.1, 1.2
**Files**:
- `docs/.vitepress/components/spatial/ItemDetailPanel.vue` (if exists)
- Or create new `ItemTagEditor.vue` component

Add tag editing section to item detail view:
- Show current tags as chips
- Integrate TagInput component
- Save button to persist changes
- Real-time validation

**Acceptance**:
- Can view all tags on an item
- Can add tags with autocomplete
- Can remove tags
- Changes persist to database
- Filtered views update in real-time

---

### Task 1.4: Create Single Item Tag Update API
**Estimated**: 1 hour
**Dependencies**: None
**Files**: `docs/.vitepress/dev-api/handler.js`

Add API endpoint:
```
PATCH /api/items/:id/tags
Body: { add: ['tag1', 'tag2'], remove: ['tag3'] }
```

Implementation:
- Get item from database
- Parse existing tags from `data.tags`
- Add new tags (with duplicate check)
- Remove specified tags
- Update item in database
- Return updated tag list

**Acceptance**:
- Can add tags to item via API
- Can remove tags from item via API
- Duplicate tags are not added
- Invalid tags return 400 error
- Database updated correctly

---

### Task 1.5: Get All Tags API
**Estimated**: 30 minutes
**Dependencies**: None
**Files**: `docs/.vitepress/dev-api/handler.js`

Add API endpoint:
```
GET /api/tags/stats
Response: { tags: [{ name: "music", count: 45 }, ...] }
```

Implementation:
```javascript
const items = db.prepare('SELECT data FROM items').all();
const tagCounts = {};
items.forEach(item => {
  const data = JSON.parse(item.data);
  (data.tags || []).forEach(tag => {
    tagCounts[tag] = (tagCounts[tag] || 0) + 1;
  });
});
return Object.entries(tagCounts).map(([name, count]) => ({ name, count }));
```

**Acceptance**:
- Returns all unique tags with counts
- Counts are accurate
- Sorted by count (descending)

---

### Task 1.3: Add Tag Management to Item Detail View ✅
**Status**: COMPLETE - Implemented in ItemDetailOverlay.vue

### Task 1.4: Create Single Item Tag Update API ✅
**Status**: COMPLETE - PATCH /api/items/:id/tags

### Task 1.5: Get All Tags API ✅
**Status**: COMPLETE - GET /api/tags/stats

---

## Phase 2: Multi-Select & Bulk Operations ✅ COMPLETE

### Task 2.1: Implement Multi-Select State Management ✅
**Status**: COMPLETE - Shift+Click in IdeaSpaceCanvas.vue
**Estimated**: 2 hours
**Dependencies**: None
**Files**: `docs/.vitepress/components/spatial/IdeaSpaceCanvas.vue`

Add selection state:
```javascript
const selectedItems = ref(new Set());

function handleItemClick(itemId, event) {
  if (event.metaKey || event.ctrlKey) {
    // Toggle selection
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

**Acceptance**:
- Cmd/Ctrl+Click adds to selection
- Click without modifier clears previous selection
- Cmd/Ctrl+Click on selected item deselects it
- Selection state persists across canvas pan/zoom

---

### Task 2.2: Add Visual Selection State
**Estimated**: 1 hour
**Dependencies**: Task 2.1
**Files**: `docs/.vitepress/components/spatial/ItemCard.vue` or similar

Add visual selection indicator:
- Selected items have border/highlight
- Use CSS class `.item-selected`
- Visual state updates in real-time

CSS:
```css
.item-card.item-selected {
  border: 3px solid #4a90e2;
  box-shadow: 0 0 0 1px #4a90e2;
}
```

**Acceptance**:
- Selected items are visually distinct
- Selection state is clear and obvious
- Works across all item types (pins, notes, log)

---

### Task 2.3: Create Selection Toolbar Component
**Estimated**: 2 hours
**Dependencies**: Task 2.1
**Files**: `docs/.vitepress/components/spatial/SelectionToolbar.vue`

Create toolbar that appears when items are selected:
- Shows count: "5 items selected"
- "Add Tags" button
- "Remove Tags" button
- "Clear Selection" button
- Positioned at bottom of canvas

**Acceptance**:
- Toolbar appears when items selected
- Shows accurate count
- Buttons trigger appropriate actions
- Toolbar disappears when selection cleared

---

### Task 2.4: Create Bulk Tag Modal
**Estimated**: 2 hours
**Dependencies**: Task 1.1, Task 2.3
**Files**: `docs/.vitepress/components/spatial/BulkTagModal.vue`

Create modal for bulk tag operations:
- Shows common tags across selection
- TagInput for adding tags
- List of existing tags to remove
- Apply button
- Cancel button

UI shows:
- "Tags to add: #music #favorites"
- "Tags to remove: #outdated"
- Common tags: "These 5 items all have: #spotify, #music"
- Partial tags: "Some items have: #favorites (3/5)"

**Acceptance**:
- Can bulk-add tags to selected items
- Can bulk-remove tags from selected items
- Shows which tags are common vs. partial
- Clear feedback on what will change

---

### Task 2.5: Create Bulk Tag Update API
**Estimated**: 1 hour
**Dependencies**: Task 1.4
**Files**: `docs/.vitepress/dev-api/handler.js`

Add API endpoint:
```
POST /api/items/bulk/tags
Body: { itemIds: [1, 2, 3], add: ['tag1'], remove: ['tag2'] }
```

Implementation with transaction:
```javascript
db.transaction(() => {
  itemIds.forEach(itemId => {
    const item = db.prepare('SELECT data FROM items WHERE id = ?').get(itemId);
    const data = JSON.parse(item.data);
    const tags = new Set(data.tags);
    add.forEach(tag => tags.add(normalizeTag(tag)));
    remove.forEach(tag => tags.delete(normalizeTag(tag)));
    data.tags = Array.from(tags);
    db.prepare('UPDATE items SET data = ? WHERE id = ?')
      .run(JSON.stringify(data), itemId);
  });
})();
```

**Acceptance**:
- Updates multiple items in single transaction
- Adds tags to all selected items
- Removes tags from all selected items
- Returns count of updated items
- Completes in <2 seconds for 100 items

---

### Task 2.6: Add Progress Indicator for Bulk Operations
**Estimated**: 1 hour
**Dependencies**: Task 2.5
**Files**: `docs/.vitepress/components/spatial/BulkTagModal.vue`

Add loading state during bulk operations:
- Disable buttons during operation
- Show spinner or progress bar
- Show success message: "Added #music to 50 items"
- Show error message if operation fails

**Acceptance**:
- User can't double-submit during operation
- Clear feedback while processing
- Success/error messages are accurate
- Modal closes on success

---

### Task 2.2-2.6: All Phase 2 Tasks ✅
**Status**: COMPLETE
- Selection toolbar with visual indicators
- Bulk tag modal with add/remove operations
- Bulk API endpoint with transaction support
- Toast notifications for feedback

---

## Phase 3: Tag Discovery & Management ✅ COMPLETE

### Task 3.1: Create Tag Manager View ✅
**Status**: COMPLETE
**Estimated**: 3 hours
**Dependencies**: Task 1.5
**Files**: `docs/admin/tag-manager.md`, `docs/.vitepress/components/admin/TagManager.vue`

Create tag management admin page:
- List all tags with usage counts
- Sort by name or count
- Search/filter tags
- Click tag to view items with that tag
- Delete unused tags
- Merge tags

**Acceptance**:
- Shows all tags with accurate counts
- Can sort by name or usage
- Can search for specific tags
- Clicking tag shows items with that tag

---

### Task 3.2: Add "Find Untagged Items" Feature
**Estimated**: 1 hour
**Dependencies**: Task 3.1
**Files**: `docs/.vitepress/components/admin/TagManager.vue`

Add feature to find items with no tags:
- "Show Untagged Items" button
- Queries items where `tags = []` or `tags IS NULL`
- Shows list of untagged items
- Can bulk-add tags to untagged items

API endpoint:
```
GET /api/items/untagged
Response: [{ id, title, type }, ...]
```

**Acceptance**:
- Finds all items without tags
- Shows item type and title
- Can select and bulk-tag from this view

---

### Task 3.3: Add Tag Merge Functionality
**Estimated**: 2 hours
**Dependencies**: Task 3.1
**Files**: `docs/.vitepress/components/admin/TagManager.vue`

Add ability to merge tags:
- Select two or more tags
- Choose which tag to keep
- All items with merged tags get the kept tag
- Merged tags are deleted

Example: Merge #javascript, #JavaScript, #js → keep #javascript

**Acceptance**:
- Can select multiple tags to merge
- Choose target tag
- All items updated correctly
- Old tags removed from system

---

### Task 3.4: Add Tag Rename Functionality
**Estimated**: 1 hour
**Dependencies**: Task 3.1
**Files**: `docs/.vitepress/components/admin/TagManager.vue`

Add ability to rename a tag:
- Click edit icon on tag
- Enter new name
- All items with old tag get new tag
- Old tag replaced system-wide

**Acceptance**:
- Can rename any tag
- All items updated correctly
- Tag count unchanged after rename

---

### Task 3.2-3.4: All Phase 3 Core Tasks ✅
**Status**: COMPLETE
- Find untagged items feature with modal
- Tag merge functionality with transaction support
- Tag rename functionality
- All APIs implemented

### Task 3.5: Add Similar Tag Detection ✅
**Status**: COMPLETE
**Estimated**: 2 hours (optional)
**Dependencies**: Task 1.1
**Files**: `docs/.vitepress/utils/tagQueryUtils.js`

Add detection of similar tags:
- Case variations: #Music, #music
- Typos: #javascrpt, #javascript (Levenshtein distance)
- Plurals: #book, #books

Show suggestions:
- "Did you mean #javascript instead of #javascrpt?"
- "Merge similar: #music, #Music"

**Acceptance**:
- Detects case variations
- Suggests merges for typos (distance < 2)
- User can accept or dismiss suggestions

---

## Phase 4: Integration & Polish ⏸️ DEFERRED

### Task 4.1: Update Idea Space Explorer with Multi-Select ✅
**Status**: COMPLETE - Already integrated during Phase 2
**Estimated**: 1 hour
**Dependencies**: Phase 2 complete
**Files**: `docs/.vitepress/components/spatial/IdeaSpaceCanvas.vue`

Integrate multi-select into main canvas:
- ✅ Wire up selection state
- ✅ Add SelectionToolbar component
- ✅ Handle filter changes (clear selection)
- ⏸️ Keyboard shortcut: Escape to clear selection (deferred)

---

### Task 4.2: Add Tag Editing to Collection Manager ⏸️
**Status**: DEFERRED
**Estimated**: 1 hour
**Dependencies**: Task 1.3
**Files**: `docs/.vitepress/components/collections/CollectionManager.vue`

Add tag editing to Collection Manager if not already present:
- Each item shows its tags
- Can edit tags inline
- Uses TagInput component

**Acceptance**:
- Can view and edit tags from Collection Manager
- Changes persist correctly
- Consistent with Idea Space Explorer

---

### Task 4.3: Add Keyboard Shortcuts ⏸️
**Status**: DEFERRED
**Estimated**: 1 hour
**Dependencies**: Phase 2 complete
**Files**: `docs/.vitepress/components/spatial/IdeaSpaceCanvas.vue`

Add keyboard shortcuts:
- `Cmd+A` / `Ctrl+A`: Select all visible items
- `Escape`: Clear selection
- `Delete`: Delete selected items (with confirmation)
- `T`: Open tag panel for selected items

**Acceptance**:
- Shortcuts work as expected
- Don't conflict with browser shortcuts
- Clear feedback when shortcuts used

---

### Task 4.4: Update Documentation ⏸️
**Status**: DEFERRED
**Estimated**: 1 hour
**Dependencies**: All phases complete
**Files**: `specs/015-tag-management/README.md`

Document the feature:
- How to add/remove tags from single items
- How to use multi-select and bulk operations
- How to use Tag Manager
- Keyboard shortcuts reference
- Screenshots

**Acceptance**:
- Complete user documentation
- Example workflows
- Troubleshooting section

---

### Task 4.5: Testing & Validation ⏸️
**Status**: DEFERRED
**Estimated**: 2 hours
**Dependencies**: All phases complete

Test scenarios:
1. Add tags to 100 items, verify performance
2. Remove tags from 50 items, verify accuracy
3. Merge duplicate tags, verify no data loss
4. Rename tag, verify all items updated
5. Find untagged items, verify query accuracy
6. Test with special characters in tags
7. Test with very long tag names
8. Test with 100+ tags on one item

**Acceptance**:
- All operations complete in <5 seconds
- No data corruption
- Error handling works correctly
- Edge cases handled gracefully

---

## Task Summary

**Total Estimated Time**: 30-35 hours

### Phase Breakdown:
- **Phase 1** (Foundation): 8 hours
- **Phase 2** (Bulk Operations): 11 hours
- **Phase 3** (Tag Discovery): 9 hours
- **Phase 4** (Integration): 6 hours

### Priority Order:
1. Phase 1: Tasks 1.1-1.5 (enables single-item tag editing)
2. Phase 2: Tasks 2.1-2.6 (enables bulk operations)
3. Phase 3: Tasks 3.1-3.2 (tag health and discovery)
4. Phase 4: Tasks 4.1-4.5 (polish and integration)

### Can Be Deferred:
- Task 3.3: Tag merge (nice-to-have)
- Task 3.4: Tag rename (can merge instead)
- Task 3.5: Similar tag detection (polish feature)
- Task 4.3: Keyboard shortcuts (can add later)

### Critical Path:
Task 1.1 → Task 1.2 → Task 1.3 → Task 1.4 → Task 2.1 → Task 2.4 → Task 2.5

This critical path gets you basic single-item and bulk tag editing.

---

## Migration Tasks (Already Complete) ✅

- ✅ Migration 002: Add source_platform to manual pins
- ✅ Migration 003: Add domain-based tags to manual pins
- ✅ Verify all sync services add source tags

## Notes

- TagInput component may already exist from previous specs - check before building
- Consider reusing selection state pattern from other features if it exists
- All API endpoints should be dev-mode only
- Tag operations should be wrapped in transactions for safety
- Consider adding undo functionality for bulk operations (future enhancement)
