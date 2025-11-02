# URL Architecture for Workbook View

**Status**: Proposal for clarification questions
**Created**: 2025-11-01

---

## Current URL Structure

Based on existing implementation:
- **Collections**: `/collections/[slug]` (e.g., `/collections/thesis-work`)
- **Items**: `/items/[slug]` (e.g., `/items/video-installation-2024`)
- **Log entries**: `/log/[slug]`
- **Notes**: `/notes/[slug]`

---

## Clarification Questions & Proposed Answers

### Q1: What happens when an item belongs to multiple collections?

**Current State**:
- API endpoint exists: `GET /api/items/{itemId}/collections`
- Returns list of all collections an item belongs to
- Already implemented in IdeaSpaceCanvas and IdeaSpaceViewer components

**Proposed Answer**:
Items have a **canonical URL** at `/items/[slug]` that is independent of collections. An item's URL never changes based on which collection you're viewing it from.

**Collection Context**:
- When viewing within a collection (either idea-space or workbook), collection context is maintained via:
  - **URL**: `/collections/{collection-slug}` with optional query param `?item={item-slug}` for deep linking
  - **Vue Router state**: Collection ID stored in component state
  - **Navigation**: Prev/next buttons navigate within the current collection's items

### Q2: Is there a canonical item URL?

**Yes**: `/items/[slug]`

This URL:
- Always works regardless of collection membership
- Shows item detail page (not workbook viewer by default)
- Displays list of collections the item belongs to
- Provides links to view item within each collection's context

### Q3: Can we show collections without URL structure?

**Yes**, using component state and query parameters:

**Option A: Query Parameters** (Recommended)
```
/collections/thesis-work?view=workbook&item=video-installation-2024
```
- Collection context in path
- View mode in query param
- Current item in query param (for deep linking)
- Back/forward browser navigation works
- Shareable URLs maintain full context

**Option B: Vue Router State** (Session only)
```
/collections/thesis-work
```
- Component maintains view mode and current item in Vue state
- Cleaner URLs
- State lost on page refresh
- Not ideal for sharing specific items

**Recommendation**: Use Option A (query parameters) for full context preservation.

### Q4: Switching between idea-space explorer and workbook views

**Proposed Solution**:

**URL Pattern**:
```
/collections/thesis-work              # Default view (idea-space)
/collections/thesis-work?view=workbook # Workbook view
/collections/thesis-work?view=workbook&item=video-2024 # Workbook at specific item
```

**View Switcher**:
- Toggle button/icon in collection view (top-right or top-left)
- Maintains current item position when switching:
  - If in workbook viewing item 5 → switch to idea-space → item 5 is centered/highlighted
  - If in idea-space with item selected → switch to workbook → opens at that item

**State Preservation**:
- URL contains all context (collection, view mode, current item)
- No state lost on refresh
- Shareable URLs work correctly

### Q5: What opens with a direct link to an item URL?

**Proposed Behavior**:

**Link**: `/items/video-installation-2024`

**Opens**: Item detail page (NOT workbook viewer)

**Item Detail Page Shows**:
- Full item metadata
- Media preview/player
- Tags
- Collections this item belongs to (with links)
  - Link to each collection's idea-space view
  - Link to each collection's workbook view at this item
- Related items (items with similar tags)

**Why Not Workbook Viewer?**
- Workbook viewer is specifically for browsing a collection's media
- Without collection context, there's no "next/prev" navigation
- Item detail page is better for standalone item viewing
- Users can click through to view in any collection's workbook

**Alternative**: If the item belongs to only ONE collection, we COULD open the workbook for that collection. But this creates inconsistent behavior.

---

## Recommended URL Patterns

### Collection Views

**Idea-Space Explorer** (default):
```
/collections/{slug}
/collections/{slug}?item={item-slug}  # Deep link to specific item
```

**Workbook Viewer**:
```
/collections/{slug}?view=workbook
/collections/{slug}?view=workbook&item={item-slug}  # Deep link to specific item
```

### Item Views

**Canonical Item Page**:
```
/items/{slug}  # Always opens detail page, never workbook
```

**View Item in Collection Context** (links FROM item page):
```
/collections/{collection-slug}?item={item-slug}  # Idea-space focused on item
/collections/{collection-slug}?view=workbook&item={item-slug}  # Workbook at item
```

---

## Implementation Details

### URL Parsing in Collection View Component

```javascript
// Parse URL to determine view mode and current item
const route = useRoute()
const collectionSlug = route.params.slug
const viewMode = route.query.view || 'idea-space'  // 'idea-space' or 'workbook'
const currentItemSlug = route.query.item || null

// Render appropriate component
if (viewMode === 'workbook') {
  // Show WorkbookViewer with currentItemSlug
} else {
  // Show IdeaSpaceCanvas with currentItemSlug highlighted/centered
}
```

### View Switcher Logic

```javascript
function switchToWorkbook() {
  // Maintain current item if any
  const query = { view: 'workbook' }
  if (currentItemSlug) {
    query.item = currentItemSlug
  }
  router.push({ query })
}

function switchToIdeaSpace() {
  // Remove view param (defaults to idea-space)
  const query = {}
  if (currentItemSlug) {
    query.item = currentItemSlug
  }
  router.push({ query })
}
```

### Workbook Navigation

```javascript
function goToNextItem() {
  const nextItem = getNextItemInCollection()
  router.push({
    query: {
      view: 'workbook',
      item: nextItem.slug
    }
  })
}

function goToPrevItem() {
  const prevItem = getPrevItemInCollection()
  router.push({
    query: {
      view: 'workbook',
      item: prevItem.slug
    }
  })
}
```

---

## User Flows

### Flow 1: Direct Collection Link
1. User visits `/collections/thesis-work`
2. Opens in idea-space explorer (default)
3. Clicks "Workbook View" toggle
4. URL changes to `/collections/thesis-work?view=workbook`
5. Workbook viewer opens, showing first media item

### Flow 2: Deep Link to Item in Workbook
1. User visits `/collections/thesis-work?view=workbook&item=video-2024`
2. Opens directly in workbook viewer
3. Displays `video-2024` full-screen
4. User clicks "← Prev" or "Next →" to browse other media

### Flow 3: Item Belongs to Multiple Collections
1. User visits `/items/video-2024`
2. Item detail page shows:
   - "This item appears in:"
   - → Thesis Work (View in Idea-Space | View in Workbook)
   - → Exhibition 2024 (View in Idea-Space | View in Workbook)
3. User clicks "View in Workbook" for Thesis Work
4. Navigates to `/collections/thesis-work?view=workbook&item=video-2024`

### Flow 4: Switching Views While Browsing
1. User in idea-space at `/collections/thesis-work`
2. Clicks on `video-2024` thumbnail
3. URL becomes `/collections/thesis-work?item=video-2024`
4. Item is centered/highlighted in canvas
5. User clicks "Workbook View" toggle
6. URL becomes `/collections/thesis-work?view=workbook&item=video-2024`
7. Workbook viewer opens showing `video-2024`
8. Context is preserved

---

## Benefits of This Approach

✅ **Canonical URLs**: Items always have `/items/[slug]`
✅ **Collection Context**: Maintained via URL path and query params
✅ **Shareable**: Any URL captures full state
✅ **Browser Navigation**: Back/forward buttons work correctly
✅ **No Duplicate URLs**: Single item URL, context added via query params
✅ **Multi-Collection Items**: Can be viewed in any collection's context
✅ **View Mode Switching**: Seamless with state preservation
✅ **Deep Linking**: Can link directly to item in specific collection view

---

## Questions for User

1. **Default view for collections**: Should `/collections/[slug]` default to idea-space or workbook?
   - Proposed: Idea-space (more comprehensive view)

2. **Item detail page**: Should `/items/[slug]` be a dedicated page, or redirect to first collection?
   - Proposed: Dedicated page with links to view in each collection

3. **Workbook auto-advance**: Should workbook auto-play videos and advance to next item?
   - Or manual navigation only?

4. **Workbook empty state**: What if collection has no media items (only pins/notes/logs)?
   - Show message "No media in this collection" with link to idea-space?

5. **URL abbreviation**: Use `?v=workbook` instead of `?view=workbook` for shorter URLs?
   - Trade-off: Shorter but less readable

---

## Next Steps

1. **Confirm** this URL architecture aligns with your vision
2. **Decide** on questions above
3. **Update** Spec 012 with this architecture
4. **Create** tasks.md for implementation
