# Tasks: Item Detail Pages

**Input**: Design documents from `/specs/016-item-detail-pages/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: Manual testing only - no automated test tasks included per plan.md specification

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions
- VitePress project structure
- Components: `docs/.vitepress/components/`
- Pages: `docs/items/`
- Config: `docs/.vitepress/config.mts`

## Existing Components (Discovered)

**Simple Content Renderers** (in `docs/.vitepress/components/items/`):
- ✅ VideoDetail.vue - Vimeo iframe with aspect ratio handling
- ✅ ImageDetail.vue - Uses ImageViewer primitive with metadata
- ✅ SoundDetail.vue - Uses AudioPlayer primitive with waveform
- ✅ InteractiveDetail.vue - Uses InteractiveEmbed primitive
- ✅ PostDetail.vue - Uses MarkdownRenderer with excerpt
- ✅ NoteDetail.vue - Uses MarkdownRenderer with date
- ❌ PinDetail.vue - **Need to create**
- ❌ LogDetail.vue - **Need to create** (extract content logic from LogEntry.vue)

**Note**: LogEntry.vue exists at `docs/.vitepress/components/log/LogEntry.vue` but is a full-page component for `/log/[slug]` pages with breadcrumbs, edit controls, and SEO metadata. For unified `/items/[slug]` pages, we need a simple LogDetail.vue renderer (similar to NoteDetail.vue) that just displays content, while ItemDetailView.vue handles page structure.

**Approach**: ItemDetailView.vue will be a wrapper that switches between these *Detail.vue components based on `item.type`, and provides unified page structure (breadcrumbs, metadata panel, SEO) for all item types.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and component structure

- [x] T001 Create items component directory at docs/.vitepress/components/items/
- [x] T002 Verify items.data.js follows ADR-011 visibility pattern (already fixed 2025-11-01)

**Checkpoint**: Component structure ready

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core VitePress dynamic routing that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Create VitePress dynamic route template at docs/items/[slug].md
- [x] T004 Create VitePress paths generator at docs/items/[slug].paths.js implementing ADR-011 visibility (all items in dev, public only in prod)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Direct Item Access via URL (Priority: P1) 🎯 MVP

**Goal**: Enable canonical URLs at `/items/[slug]` with full-screen rendering for all 8 item types, SEO metadata, and proper 404 handling

**Independent Test**: Navigate to `/items/[any-slug]` and verify item loads with content displayed in full-screen layout. Try non-existent slug and verify 404. Try private item in production and verify 404.

### Implementation for User Story 1

- [x] T005 [US1] Create ItemDetailView.vue wrapper component at docs/.vitepress/components/items/ItemDetailView.vue (switches between existing *Detail.vue components based on item.type)
- [x] T006 [US1] Implement full-screen layout structure in ItemDetailView.vue (reuse Spec 006 layout patterns)
- [x] T007 [P] [US1] Create PinDetail.vue component at docs/.vitepress/components/items/PinDetail.vue (bookmark preview with "Visit Original" button)
- [x] T008 [P] [US1] Create LogDetail.vue component at docs/.vitepress/components/items/LogDetail.vue (simple markdown renderer, extract content-only logic from existing LogEntry.vue)
- [x] T009 [US1] Wire existing VideoDetail.vue to ItemDetailView.vue type switch
- [x] T010 [US1] Wire existing ImageDetail.vue to ItemDetailView.vue type switch
- [x] T011 [US1] Wire existing SoundDetail.vue to ItemDetailView.vue type switch
- [x] T012 [US1] Wire existing InteractiveDetail.vue to ItemDetailView.vue type switch
- [x] T013 [US1] Wire existing PostDetail.vue to ItemDetailView.vue type switch
- [x] T014 [US1] Wire existing NoteDetail.vue to ItemDetailView.vue type switch
- [x] T015 [US1] Wire new PinDetail.vue to ItemDetailView.vue type switch
- [x] T016 [US1] Wire new LogDetail.vue to ItemDetailView.vue type switch
- [x] T017 [US1] Wire ItemDetailView.vue to [slug].md template
- [x] T018 [US1] Implement SEO meta tags in docs/.vitepress/config.mts using transformHead API (page title, description, Open Graph, Twitter Cards)
- [x] T019 [US1] Add thumbnail fallback logic for og:image (item thumbnail or site default)
- [x] T020 [US1] Implement 404 handling for non-existent slugs in [slug].md
- [x] T021 [US1] Add draft/private indicator for dev mode in ItemDetailView.vue

**Checkpoint**: At this point, all items should be accessible via `/items/[slug]`, render correctly for all types, have proper SEO metadata, and handle 404s correctly. This is a fully functional MVP.

---

## Phase 4: User Story 2 - Full-Screen Viewing with Metadata Toggle (Priority: P1)

**Goal**: Add toggleable metadata panel showing title, description, tags, dates, source URL, and collections with clickable navigation

**Independent Test**: Load any item detail page, click metadata toggle FAB, verify metadata panel slides in with all fields. Click tags to filter items. Click "Visit Original" for pins.

### Implementation for User Story 2

- [x] T022 [US2] Create ItemMetadataPanel.vue component scaffold at docs/.vitepress/components/items/ItemMetadataPanel.vue
- [x] T023 [US2] Implement metadata panel layout (sidebar for desktop, bottom sheet for mobile)
- [x] T024 [P] [US2] Add title display to ItemMetadataPanel.vue
- [x] T025 [P] [US2] Add description display to ItemMetadataPanel.vue
- [x] T026 [P] [US2] Add type badge to ItemMetadataPanel.vue
- [x] T027 [P] [US2] Add tags display with clickable chips to ItemMetadataPanel.vue (links to /items/?tag={tagName})
- [x] T028 [P] [US2] Add created/updated dates to ItemMetadataPanel.vue
- [x] T029 [P] [US2] Add source URL "Visit Original" button to ItemMetadataPanel.vue (for pins, external items)
- [x] T030 [US2] Add metadata toggle FAB to ItemDetailView.vue (reuse MetadataFAB pattern from Spec 012)
- [x] T031 [US2] Implement show/hide state management using provide/inject pattern
- [x] T032 [US2] Add slide-in/slide-out animation for metadata panel
- [x] T033 [US2] Implement keyboard navigation (ESC to close metadata panel)
- [x] T034 [US2] Add outside-click handler to close metadata panel

**Checkpoint**: At this point, metadata panel should be fully functional with all fields displaying correctly and navigation working

---

## Phase 5: User Story 3 - Context-Aware Navigation (Priority: P2)

**Goal**: Add breadcrumb/back navigation based on referrer context and display collection memberships in metadata

**Independent Test**: Navigate to an item from a collection, verify "← Collection Name" appears. Navigate to item directly, verify "← All Items" appears. Check metadata shows all collection memberships.

### Implementation for User Story 3

- [ ] T035 [US3] Implement navigation context detection from route query parameters in ItemDetailView.vue
- [ ] T036 [US3] Add breadcrumb component to ItemDetailView.vue (displayed above content)
- [ ] T037 [US3] Implement "back to collection" link when from=collection-slug exists
- [ ] T038 [US3] Implement "back to items" link when no referrer context
- [ ] T039 [US3] Fetch collection memberships for current item from collections data loader
- [ ] T040 [US3] Add "Part of Collections" section to ItemMetadataPanel.vue
- [ ] T041 [US3] Make collection links navigable to /collections/{slug}
- [ ] T042 [US3] Preserve view mode in collection navigation (?view={mode})

**Checkpoint**: At this point, context-aware navigation should work correctly and collection memberships should display in metadata

---

## Phase 6: User Story 4 - Sequential Item Navigation (Priority: P3)

**Goal**: Add next/previous navigation controls that respect context (collection vs global scope)

**Independent Test**: Navigate to an item, use next/previous buttons to move through sequence. Verify order is correct (chronological or collection-based). Verify first/last items disable appropriate buttons.

### Implementation for User Story 4

- [ ] T043 [US4] Create sequential navigation calculation logic in ItemDetailView.vue
- [ ] T044 [US4] Implement context-aware item sequence (collection items vs all items)
- [ ] T045 [US4] Add next/previous navigation controls to ItemDetailView.vue
- [ ] T046 [US4] Implement navigation to next item with context preservation (?from={context})
- [ ] T047 [US4] Implement navigation to previous item with context preservation (?from={context})
- [ ] T048 [US4] Disable/hide next button when at newest item
- [ ] T049 [US4] Disable/hide previous button when at oldest item
- [ ] T050 [US4] Add keyboard shortcuts (arrow keys for next/previous)

**Checkpoint**: All user stories should now be independently functional

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Manual testing, visual validation, and documentation

- [ ] T051 [P] Manual test video items (verify YouTube/Vimeo embeds work, aspect ratio correct)
- [ ] T052 [P] Manual test image items (verify full-screen display, zoom if applicable)
- [ ] T053 [P] Manual test sound items (verify audio player works)
- [ ] T054 [P] Manual test interactive items (verify iframes load correctly)
- [ ] T055 [P] Manual test post items (verify markdown renders with vibrant styling)
- [ ] T056 [P] Manual test note items (verify markdown renders with vibrant styling)
- [ ] T057 [P] Manual test pin items (verify bookmark preview and "Visit Original" button)
- [ ] T058 [P] Manual test log items (verify markdown renders with vibrant styling)
- [ ] T059 Test keyboard navigation (tab through controls, ESC to close metadata, arrow keys for next/prev)
- [ ] T060 Test mobile layout (metadata panel as bottom sheet, touch interactions)
- [ ] T061 Test social sharing preview (Open Graph tags on Twitter, Facebook, LinkedIn)
- [ ] T062 Test 404 handling (non-existent slugs, private items in production)
- [ ] T063 Test draft indicators in dev mode (private items show "Draft" badge)
- [ ] T064 Visual regression test all item types against design requirements
- [ ] T065 Verify performance goals (<2s page load, <200ms metadata toggle)
- [ ] T066 Update spec.md with implementation notes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User Story 1 (P1): Can start after Foundational - No dependencies on other stories
  - User Story 2 (P1): Can start after Foundational - No dependencies on other stories (US1 + US2 together = complete MVP)
  - User Story 3 (P2): Can start after Foundational - No dependencies, but enhances US1/US2
  - User Story 4 (P3): Can start after Foundational - No dependencies, but enhances US1/US2
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - Fully independent
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Fully independent, integrates with US1
- **User Story 3 (P2)**: Can start after Foundational (Phase 2) - Fully independent, enhances US1/US2
- **User Story 4 (P3)**: Can start after Foundational (Phase 2) - Fully independent, enhances US1/US2

### Within Each User Story

- **US1**: Type-specific renderers (T007-T014) can all run in parallel
- **US2**: Metadata panel fields (T022-T027) can all run in parallel
- **Across stories**: US1 and US2 tasks can run in parallel after Foundational phase
- **Across stories**: US3 and US4 can start in parallel with or after US1/US2

### Parallel Opportunities

- **Setup (Phase 1)**: All tasks can run in parallel
- **US1 Type Renderers**: T007-T014 (8 tasks) can all run in parallel
- **US1 SEO/404**: T016, T017, T018, T019 have minimal dependencies
- **US2 Metadata Fields**: T022-T027 (6 tasks) can all run in parallel
- **Across User Stories**: Once Foundational is complete, all user stories can be worked in parallel
- **Polish Testing**: T049-T056 (type-specific tests) can all run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch all type-specific renderers together:
Task T007: "Implement video type rendering in ItemDetailView.vue"
Task T008: "Implement image type rendering in ItemDetailView.vue"
Task T009: "Implement sound type rendering in ItemDetailView.vue"
Task T010: "Implement interactive type rendering in ItemDetailView.vue"
Task T011: "Implement post type rendering in ItemDetailView.vue"
Task T012: "Implement note type rendering in ItemDetailView.vue"
Task T013: "Implement pin type rendering in ItemDetailView.vue"
Task T014: "Implement log type rendering in ItemDetailView.vue"

# Then wire together:
Task T015: "Wire ItemDetailView.vue to [slug].md template"

# SEO and error handling can run in parallel:
Task T016: "Implement SEO meta tags in config.mts"
Task T017: "Add thumbnail fallback logic"
Task T018: "Implement 404 handling"
Task T019: "Add draft/private indicator"
```

---

## Parallel Example: User Story 2

```bash
# Launch all metadata panel fields together:
Task T022: "Add title display to ItemMetadataPanel.vue"
Task T023: "Add description display to ItemMetadataPanel.vue"
Task T024: "Add type badge to ItemMetadataPanel.vue"
Task T025: "Add tags display with clickable chips to ItemMetadataPanel.vue"
Task T026: "Add created/updated dates to ItemMetadataPanel.vue"
Task T027: "Add source URL button to ItemMetadataPanel.vue"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

1. Complete Phase 1: Setup (2 tasks)
2. Complete Phase 2: Foundational (2 tasks - CRITICAL)
3. Complete Phase 3: User Story 1 (15 tasks - canonical URLs and rendering)
4. Complete Phase 4: User Story 2 (13 tasks - metadata panel)
5. **STOP and VALIDATE**: Test both stories independently
6. Run manual tests from Phase 7 for completed stories
7. Deploy/demo if ready (this is a complete MVP!)

### Incremental Delivery

1. **MVP Release**: US1 + US2 → Canonical URLs + Full-screen viewing + Metadata
2. **Enhancement 1**: Add US3 → Context-aware navigation + Collection memberships
3. **Enhancement 2**: Add US4 → Sequential navigation
4. Each increment adds value without breaking previous functionality

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (4 tasks)
2. Once Foundational is done:
   - **Developer A**: User Story 1 (focus on type renderers T007-T014)
   - **Developer B**: User Story 2 (focus on metadata panel T022-T027)
   - **Developer C**: User Story 3 (can start in parallel)
3. User Story 4 can be added by any developer after their story completes
4. All developers participate in Phase 7 testing

### Single Developer Strategy

1. Complete Setup + Foundational (4 tasks)
2. Complete User Story 1 (15 tasks) - test independently
3. Complete User Story 2 (13 tasks) - test independently with US1
4. **STOP for MVP validation and deployment**
5. Add User Story 3 (8 tasks) when ready for enhancement
6. Add User Story 4 (8 tasks) when ready for enhancement
7. Polish and manual testing (16 tasks)

---

## Notes

- **[P] tasks**: Different files or independent features, can run in parallel
- **[Story] label**: Maps task to specific user story for traceability
- **Each user story is independently testable**: Can validate each story works on its own
- **No automated tests**: Manual testing only per plan.md specification
- **Pattern reuse**: Heavily leverages existing components (MetadataFAB, ItemCard, Layout.vue)
- **ADR-011 compliance**: Visibility pattern enforced in paths.js and component rendering
- **Commit frequency**: Commit after each task or logical group
- **Checkpoints**: Stop at any checkpoint to validate story independently
- **Type coverage**: All 8 item types must be tested (video, image, sound, interactive, post, note, pin, log)

---

## Task Count Summary

- **Phase 1 (Setup)**: 2 tasks
- **Phase 2 (Foundational)**: 2 tasks
- **Phase 3 (US1 - P1)**: 17 tasks
- **Phase 4 (US2 - P1)**: 13 tasks
- **Phase 5 (US3 - P2)**: 8 tasks
- **Phase 6 (US4 - P3)**: 8 tasks
- **Phase 7 (Polish)**: 16 tasks

**Total**: 66 tasks

**MVP Scope** (US1 + US2): 34 tasks (Setup + Foundational + US1 + US2)

**Component Reuse**: 6 of 8 item type renderers already exist - only need to create PinDetail.vue and LogDetail.vue, then wire all 8 to ItemDetailView.vue

**Parallel Opportunities**:
- 2 new components (T007-T008) can be created in parallel
- 8 metadata panel fields (T024-T029) can be built in parallel
- 8 manual tests (T051-T058) can run in parallel
- Total: ~18 tasks marked [P] can run in parallel within their phase
