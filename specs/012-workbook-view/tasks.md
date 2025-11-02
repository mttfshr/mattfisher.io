# Tasks: Workbook View

**Feature**: 012-workbook-view
**Status**: Phase 1-3 Complete ✅ | Phase 4+ Pending
**Completed**: 2025-11-01 (Phases 1-3)
**Input**: spec.md, research.md, quickstart.md, plan.md
**Prerequisites**: Spec 010 (Multi-Type Creative Work), Spec 007 (Collections), Spec 001 (Idea-Space Explorer)

**Tests**: Manual testing (E2E with Playwright optional)

**Organization**: Tasks follow quickstart.md implementation order

**Architecture Notes**:
- **View Switching**: Implemented via ViewSwitcherFAB (floating action button) instead of header-based toggle
- **Full-Screen Views**: Spatial and Workbook views now use shared full-screen container
- **Exit Navigation**: FAB handles all view switching; individual exit buttons removed
- **Props-Based**: WorkbookViewer accepts collection/items as props (no URL-based loading)
- **Global Navigation**: FABStack moved to Layout.vue (theme-level) for site-wide navigation
- **Layout Composition**: Custom Layout wraps DefaultTheme.Layout with context-aware FAB system
- **State Management**: View mode and metadata visibility shared via Vue provide/inject
- **Reserved Space**: Content padding-right ensures FABs don't overlap with content

---

## Phase 1: Composables & Utilities ✅ COMPLETE

**Purpose**: Create reusable logic for collection context and keyboard navigation

- [x] T001 [P] Create `useCollectionContext` composable in `docs/.vitepress/composables/useCollectionContext.js`
  - Parse `?collection=` query parameter from URL
  - Load collection data from API endpoints
  - Filter media items (exclude pins)
  - Compute current/previous/next items
  - Return reactive refs for navigation

- [x] T002 [P] Create `useKeyboardNav` composable in `docs/.vitepress/composables/useKeyboardNav.js`
  - Arrow Left (←): Previous item
  - Arrow Right (→): Next item
  - Escape: Exit workbook
  - Space: Play/pause media
  - Attach/detach keyboard listeners on mount/unmount

**Checkpoint**: ✅ Composables created and ready to use

---

## Phase 2: Workbook Components ✅ COMPLETE

**Purpose**: Build UI for full-screen viewer and controls

- [x] T003 Create `WorkbookControls.vue` component in `docs/.vitepress/components/workbook/WorkbookControls.vue`
  - Top bar: Collection name + Exit button
  - Bottom bar: Navigation (←/→) + Item counter + View switcher
  - Auto-hide after 3 seconds of inactivity
  - Show on mouse movement
  - Emit events for navigation/exit/view-switch
  - Metadata toggle button

- [x] T004 Create `WorkbookViewer.vue` component in `docs/.vitepress/components/workbook/WorkbookViewer.vue`
  - Full-screen container (position: fixed, black background)
  - Dynamic component loading based on item type
  - Integrate `useCollectionContext` for navigation
  - Integrate `useKeyboardNav` for keyboard shortcuts
  - Use `WorkbookControls` for UI chrome
  - Handle loading/error/empty states
  - Metadata overlay with slide animation

- [x] T005 Update item page template (`docs/items/[slug].md`) to support workbook view
  - Check for `?collection=` query param
  - If present: Render `WorkbookViewer`
  - If absent: Render standard detail page (spec 010)
  - Conditional rendering based on isWorkbookView computed

**Checkpoint**: ✅ Workbook viewer renders with controls and navigation

---

## Phase 3: Collection Integration ✅ COMPLETE

**Purpose**: Add entry points from collection pages

- [x] T006 Create ViewSwitcherFAB component
  - **Implemented as**: `docs/.vitepress/components/collections/ViewSwitcherFAB.vue`
  - Floating action button (bottom-right)
  - Expands to show Grid/List/Spatial/Workbook options
  - Always visible in all view modes (works in full-screen)
  - Replaces header-based ViewToggle for unified UX

- [x] T007 Update CollectionView to use FAB
  - Integrated ViewSwitcherFAB into CollectionView
  - Removed ViewToggle from header
  - WorkbookViewer and IdeaSpaceViewer render directly on collection page
  - No URL navigation - views switch via component state
  - Shared `.items-container.fullscreen` class for spatial/workbook

- [x] T008 Remove individual exit buttons
  - Removed exit button from IdeaSpaceViewer
  - Removed exit button from WorkbookControls
  - Removed view switcher from WorkbookControls
  - FAB handles all view switching

**Checkpoint**: ✅ Can switch between all views using FAB; full-screen views work consistently

**Implementation Notes**:
- Workbook no longer navigates to `/items/[slug]?collection=...`
- Workbook renders in-place on collection page like Spatial view
- Browser back button exits collection entirely (not individual items)
- Deep links to specific items still go to item detail page (not workbook)

---

## Phase 4: Data Loading & Filtering

**Purpose**: Pre-load collection data with media items at build time

- [ ] T008 Update VitePress config to load collections with media filtering
  - Query collections from database
  - Evaluate tag queries to get collection items
  - Filter out pins (keep video, image, sound, interactive, post, note)
  - Sort by reverse chronological order
  - Store in `site.themeConfig.collections`

- [ ] T009 Test data loading in dev mode
  - Verify collections available via `useData().site.themeConfig.collections`
  - Verify media items filtered correctly
  - Verify order is reverse chronological

**Checkpoint**: Collections with media items available at runtime

---

## Phase 5: Media Components Integration

**Purpose**: Reuse spec 010 components for different media types

- [ ] T010 Integrate `VideoEmbed.vue` with autoplay
  - Add autoplay param support
  - Vimeo iframe with `?autoplay=1&muted=1`
  - Handle play/pause events

- [ ] T011 Integrate `AudioPlayer.vue` without autoplay
  - No autoplay (browser restriction)
  - Show play button
  - Handle play/pause with Space key

- [ ] T012 Integrate `ImageViewer.vue` for images
  - Display full-screen
  - Support zoom (optional)

- [ ] T013 Integrate `InteractiveEmbed.vue` for interactive works
  - Iframe embed
  - No autoplay

- [ ] T014 Integrate `MarkdownRenderer.vue` for posts/notes
  - Render markdown content
  - Support code syntax highlighting

**Checkpoint**: All media types render correctly in workbook

---

## Phase 6: View Switching

**Purpose**: Toggle between workbook and idea-space explorer views

- [ ] T015 Implement view switcher in `WorkbookControls.vue`
  - "Workbook" button (active state)
  - "Explorer" button
  - Update URL query param: `?view=workbook` or `?view=explorer`
  - Emit `switch-view` event

- [ ] T016 Handle view switching in item page
  - Watch `?view=` query param
  - If `view=workbook`: Render WorkbookViewer
  - If `view=explorer`: Render IdeaSpaceExplorer (spec 001)
  - Default to workbook if collection param present

**Checkpoint**: Can switch between workbook and explorer views

---

## Phase 7: Navigation & URL Management

**Purpose**: Ensure URLs update correctly during navigation

- [ ] T017 Implement previous/next navigation
  - Update URL on arrow key press
  - Update URL on button click
  - Preserve collection and view params
  - Handle edge cases (first/last item)

- [ ] T018 Implement exit navigation
  - Escape key returns to collection page
  - Exit button returns to collection page
  - URL: `/collections/[collection-slug]`

- [ ] T019 Test browser back/forward buttons
  - Verify URL history stack correct
  - Verify back button works as expected
  - Verify forward button works

**Checkpoint**: Navigation works with correct URL updates

---

## Phase 8: Autoplay & Media Behavior

**Purpose**: Configure autoplay rules per media type

- [ ] T020 Implement video autoplay
  - Videos autoplay muted
  - Unmute control available
  - Space key toggles play/pause

- [ ] T021 Implement audio no-autoplay
  - Audio shows play button
  - Requires user click to play
  - Space key toggles play/pause

- [ ] T022 Optional: Auto-advance to next item
  - When video ends, navigate to next item (configurable)
  - Listen to video `ended` event
  - Only if user preference enabled

**Checkpoint**: Autoplay behavior matches browser policies

---

## Phase 9: Polish & UX

**Purpose**: Refinements and edge cases

- [ ] T023 [P] Add controls auto-hide logic
  - Hide after 3 seconds without mouse movement
  - Show on mouse movement
  - Show on keyboard interaction

- [ ] T024 [P] Add loading states
  - Show spinner while item loads
  - Handle slow network
  - Error states for failed loads

- [ ] T025 [P] Add empty state handling
  - Collection has no media items → Show message
  - Link back to explorer or collection page

- [ ] T026 [P] Improve focus indicators for accessibility
  - Visible focus states on buttons
  - Skip-to-content link
  - Screen reader announcements ("Item 2 of 12")

- [ ] T027 [P] Add keyboard shortcuts help
  - Press `?` to show shortcuts overlay
  - Show all available keys

- [ ] T028 [P] Mobile touch gestures (optional)
  - Swipe left/right for navigation
  - Touch-friendly control sizes

**Checkpoint**: Workbook feels polished and accessible

---

## Phase 10: Testing & Documentation

**Purpose**: Validate functionality and document usage

- [ ] T029 Manual testing checklist
  - Test all media types (video, audio, image, interactive, post, note)
  - Test keyboard navigation (arrows, escape, space)
  - Test view switching
  - Test direct links (with/without collection param)
  - Test browser back/forward
  - Test autoplay behavior
  - Test controls auto-hide

- [ ] T030 [P] Optional: Write E2E tests with Playwright
  - Test navigation flow
  - Test keyboard shortcuts
  - Test URL updates

- [ ] T031 [P] Update user documentation (if needed)
  - How to use workbook view
  - Keyboard shortcuts reference

**Checkpoint**: Workbook view fully tested and documented

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Composables)**: No dependencies - can start immediately
- **Phase 2 (Components)**: Depends on Phase 1 (composables)
- **Phase 3 (Collection Integration)**: Depends on Phase 2 (WorkbookViewer exists)
- **Phase 4 (Data Loading)**: Can run in parallel with Phases 1-3
- **Phase 5 (Media Components)**: Depends on Phase 2 (WorkbookViewer exists)
- **Phase 6 (View Switching)**: Depends on Phase 2
- **Phase 7 (Navigation)**: Depends on Phase 1 & 2
- **Phase 8 (Autoplay)**: Depends on Phase 5 (media components integrated)
- **Phase 9 (Polish)**: Can start after Phase 2, continue throughout
- **Phase 10 (Testing)**: Depends on all previous phases

### Critical Path (Sequential)

1. T001-T002 (Composables - foundation for everything)
2. T003-T004 (Workbook components - core UI)
3. T005 (Item page integration - entry point)
4. T008 (Data loading - provides data)
5. T010-T014 (Media components - display content)
6. T017-T019 (Navigation - core functionality)
7. T029 (Testing - validation)

### Parallel Opportunities

- Phase 1 tasks (T001-T002) can run in parallel (different files)
- Phase 3 tasks (T006-T007) can run in parallel
- Phase 5 tasks (T010-T014) can run in parallel (different components)
- Phase 9 tasks (T023-T028) can run in parallel

---

## Estimated Time

- **Phase 1**: 30 minutes (composables)
- **Phase 2**: 2 hours (WorkbookViewer + controls)
- **Phase 3**: 45 minutes (collection integration)
- **Phase 4**: 30 minutes (data loading)
- **Phase 5**: 1 hour (media component integration)
- **Phase 6**: 30 minutes (view switching)
- **Phase 7**: 1 hour (navigation & URL management)
- **Phase 8**: 45 minutes (autoplay behavior)
- **Phase 9**: 2 hours (polish & UX)
- **Phase 10**: 1 hour (testing & documentation)

**Total**: ~10 hours for complete implementation

**MVP (Phases 1-7)**: ~6 hours for working workbook viewer

---

## Notes

- No database changes required (presentation layer only)
- Reuses all spec 010 media components
- URL structure matches decisions in research.md
- Keyboard navigation matches research.md implementation
- Autoplay behavior follows browser policies documented in research.md
- All component code provided in quickstart.md can be used directly

---

## Current Status

**Phase 1**: Not started
**Phase 2**: Not started
...

Ready to begin implementation. See quickstart.md for step-by-step code.
