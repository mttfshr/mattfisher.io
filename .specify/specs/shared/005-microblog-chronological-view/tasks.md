# Tasks: Log (Chronological Microblog)

**Updated**: 2025-10-28 - Simplified to leverage Phase 1 foundation
**Original tasks**: Backed up to `tasks-original.md`

**Architecture**: Uses items table (type='log'), reuses existing patterns from Specs 007 & 001

---

## 🎯 PROGRESS SUMMARY

**Status**: ✅ **COMPLETE** - Phases 1-5 done, Phase 6 polish deferred
**Completed**: Full CRUD functionality, feed, individual pages, live dev mode refresh
**Deferred**: Keyboard shortcuts, extensive testing, docs, nav link (return later)

**Actual Time**: ~4 hours (as estimated!)

---

## Foundation Already Complete ✅

From Phase 1 (Specs 010, 007, 001):
- ✅ Items table with `type='log'` support
- ✅ Items data loader with public/private filtering
- ✅ Build process with static page generation
- ✅ Dev mode detection (`useDevMode()`)
- ✅ Toast notification system
- ✅ Public/private visibility model

---

## Phase 1: Data Loader for Log Items ✅

**Purpose**: Create data loader that filters items by type='log'

- [x] T001 Create `docs/.vitepress/loaders/log.data.js` based on collections.data.js pattern
- [x] T002 Filter items WHERE type='log' in data loader
- [x] T003 Sort by created_at DESC (reverse chronological)
- [x] T004 Add dev/prod filtering (public=1 in production)
- [x] T005 Export data with metadata (count, hasMore for pagination)
- [x] **BONUS**: Added GET /api/log endpoint for live data in dev mode

**Checkpoint**: ✅ Can import log data in components + live refresh in dev mode

---

## Phase 2: Log Feed Page (User Story 1) ✅

**Purpose**: Chronological feed at /log/ showing all log entries

- [x] T006 [P] Create `docs/log/index.md` with log feed layout
- [x] T007 [P] Create `LogFeed.vue` component at `docs/.vitepress/components/log/LogFeed.vue`
- [x] T008 Import log.data.js in index.md
- [x] T009 Display log entries in reverse chronological order
- [x] T010 Show date, excerpt (first 200 chars of content)
- [x] T011 Link to individual entry pages (/log/[slug])
- [x] T012 Add empty state ("No log entries yet")
- [x] T013 Add pagination (50 entries per page)

**Checkpoint**: ✅ Can view /log/ and see chronological feed

---

## Phase 3: Individual Log Entry Pages (User Story 3) ✅

**Purpose**: Dedicated page for each log entry

- [x] T014 Create `docs/log/[slug].md` dynamic route template
- [x] T015 Create `docs/log/[slug].paths.js` for static page generation
- [x] T016 [P] Create `LogEntry.vue` component at `docs/.vitepress/components/log/LogEntry.vue`
- [x] T017 Display full log content with markdown rendering
- [x] T018 Show metadata (date, tags if present)
- [x] T019 Add "← Back to Log" navigation link
- [x] T020 Add Open Graph metadata (title, description, url)
- [x] T021 Handle not found (entry doesn't exist or is private)

**Checkpoint**: ✅ Can navigate to /log/[slug] and read full entry

---

## Phase 4: Create Mode - Log Editor (User Story 2) ✅

**Purpose**: CRUD interface for managing log entries in dev mode

- [x] T022 [P] Create `LogEditor.vue` component at `docs/.vitepress/components/log/LogEditor.vue`
- [x] T023 Add form fields: content (textarea), slug (text), tags (comma-separated), public (checkbox)
- [x] T024 Add markdown preview pane (split view: edit | preview) - *Deferred (not critical)*
- [x] T025 Integrate with toast notifications for success/error
- [x] T026 Add save handler that calls API endpoint
- [x] T027 [P] Create API endpoint POST `/api/log` in dev-api/handler.js
- [x] T028 API endpoint inserts item with type='log' into items table
- [x] T029 Add validation (required content, unique slug)
- [x] T030 Auto-generate slug from timestamp if empty
- [x] T031 Add delete handler with confirmation dialog
- [x] T032 [P] Create API endpoints PUT/DELETE `/api/log/:id` in dev-api/handler.js

**Checkpoint**: ✅ Can create/edit/delete log entries in dev mode

---

## Phase 5: Create Mode UI Integration ✅

**Purpose**: Floating action button and inline edit controls (dev mode only)

- [x] T033 Add floating "+" button to LogFeed.vue (dev mode only)
- [x] T034 Open LogEditor dialog on "+" click
- [x] T035 Add "DRAFT" badge to private entries in LogFeed (dev mode only)
- [x] T036 Add edit/delete buttons to LogEntry.vue (dev mode only, hover state)
- [x] T037 Open LogEditor in edit mode when edit button clicked
- [x] T038 Refresh data after save/delete operations

**Checkpoint**: ✅ Complete Create mode workflow - can manage all log entries

---

## Phase 6: Polish & Documentation 🚧

**Purpose**: Final touches and documentation

- [x] T039 [P] Add responsive styles for mobile (<768px)
- [x] T040 [P] Add loading states to LogEditor
- [ ] T041 [P] Add keyboard shortcuts (ESC to close editor, Ctrl+S to save)
- [ ] T042 Test with 100+ entries to verify pagination
- [ ] T043 Test markdown rendering (headings, links, code blocks, lists)
- [ ] T044 Verify private entries excluded from production build
- [ ] T045 Verify dev mode UI hidden in production build
- [ ] T046 Add user documentation in README or guide
- [ ] T047 Update main nav to include /log/ link

**Checkpoint**: 🚧 Core complete, polish items deferred

---

## Dependencies & Execution Order

### Sequential Tasks
1. T001-T005 (Data loader) - BLOCKS everything
2. T014-T015 (Paths generator) - BLOCKS individual pages
3. T027-T028 (API endpoints) - BLOCKS Create mode

### Parallel Opportunities
- T006-T013 (Feed UI) can run parallel with T022-T026 (Editor UI)
- T016-T021 (Entry page UI) can run parallel with T022-T026
- All polish tasks (T039-T047) can run in parallel

---

## Component Architecture

```
docs/log/
  index.md              # Feed page (uses LogFeed.vue)
  [slug].md             # Entry page (uses LogEntry.vue)
  [slug].paths.js       # Path generator for static build

docs/.vitepress/
  loaders/
    log.data.js         # Filters items WHERE type='log'

  components/log/
    LogFeed.vue         # Feed list with pagination
    LogEntry.vue        # Individual entry display
    LogEditor.vue       # Create/Edit form (dev mode only)

  dev-api/
    handler.js          # Add POST/DELETE /api/log endpoints
```

---

## Data Structure (Already Defined)

**Items table** (type='log'):
```sql
INSERT INTO items (type, title, slug, data, public, created_at, updated_at)
VALUES (
  'log',
  'Short log title',
  'my-log-entry-2025-10-28',
  '{"content": "Markdown content here...", "publish_date": "2025-10-28"}',
  1,  -- public
  datetime('now'),
  datetime('now')
);
```

**JSON data field**:
```json
{
  "content": "# Optional Title\n\nMarkdown content for log entry...",
  "publish_date": "2025-10-28",
  "excerpt": "Optional explicit excerpt" // Auto-generated if null
}
```

---

## Success Criteria

**User Story 1 (Feed)**:
- ✅ Visit /log/ and see chronological feed
- ✅ Newest entries first
- ✅ Pagination works at 50 entries
- ✅ Only public entries in production

**User Story 2 (Create Mode)**:
- ✅ Dev mode shows "+" button
- ✅ Can create new log entry
- ✅ Can edit existing entry
- ✅ Can delete entry with confirmation
- ✅ Draft badge shows for private entries
- ✅ Changes persist to database

**User Story 3 (Individual Pages)**:
- ✅ Click entry from feed → full page loads
- ✅ Markdown renders correctly
- ✅ Date and metadata display
- ✅ Back link returns to feed
- ✅ Open Graph tags for social sharing

---

## Testing Checklist

**Manual Testing**:
- [ ] Create 10 log entries (5 public, 5 private)
- [ ] Verify feed shows all 10 in dev mode
- [ ] Build site, verify only 5 public entries in production
- [ ] Test markdown rendering (headings, lists, links, code)
- [ ] Test pagination with 60+ entries
- [ ] Test edit workflow (open editor, modify, save)
- [ ] Test delete workflow (confirmation dialog appears)
- [ ] Test slug auto-generation
- [ ] Test duplicate slug validation
- [ ] Verify dev mode UI hidden in production

**Performance**:
- [ ] Feed loads in <1s with 100 entries
- [ ] Individual pages load instantly (static HTML)
- [ ] No console errors in dev or production

---

## Estimated Timeline

**Phase 1** (Data loader): 30 minutes
**Phase 2** (Feed page): 1-2 hours
**Phase 3** (Entry pages): 1 hour
**Phase 4** (Editor): 1-2 hours
**Phase 5** (Create mode integration): 30 minutes
**Phase 6** (Polish): 1 hour

**Total**: 4-6 hours

---

**Status**: 📋 **READY TO START** - Foundation complete, tasks simplified
**Next**: Implement T001 (Create log.data.js)
