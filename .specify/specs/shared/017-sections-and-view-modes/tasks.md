# Tasks: Sections and View Modes Architecture

**Input**: Design documents from `/specs/017-sections-and-view-modes/`
**Prerequisites**: plan.md, spec.md

**Tests**: No automated tests required - manual QA only per testing checklist in plan.md

**Organization**: Tasks organized by functional increment (user story) to enable independent implementation and validation.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions
- **Frontend**: `docs/.vitepress/` (Vue components, utilities)
- **Pages**: `docs/` (VitePress markdown pages)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify current state and prepare branch

- [ ] T001 Verify current branch is 017-sections-and-view-modes
- [ ] T002 Verify iconRegistry.js currently has `workbook: BookOpen` in viewModeIcons
- [ ] T003 Document current components using "workbook" view mode for reference

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core icon and naming changes that all subsequent work depends on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T004 Update viewModeIcons in docs/.vitepress/utils/iconRegistry.js - rename `workbook: BookOpen` to `folio: BookOpen`
- [ ] T005 Add backward compatibility alias `workbook: BookOpen` in viewModeIcons in docs/.vitepress/utils/iconRegistry.js
- [ ] T006 Verify iconRegistry exports with `npm run dev` - no build errors

**Checkpoint**: Icon registry updated - view mode renaming can now begin

---

## Phase 3: User Story 1 - View Mode Renaming (Priority: P1) 🎯 MVP

**Goal**: Replace all "Workbook" view mode references with "Folio" throughout the application

**Independent Test**:
1. Run `npm run dev`
2. Navigate to any collection page
3. View switcher should show "Folio" instead of "Workbook"
4. Clicking Folio view should work correctly

### Implementation for User Story 1

- [ ] T007 [P] [US1] Find/replace `'workbook'` → `'folio'` in docs/.vitepress/components/navigation/AppMenu.vue
- [ ] T008 [P] [US1] Find/replace `'workbook'` → `'folio'` in docs/.vitepress/components/navigation/UnifiedToolbar.vue
- [ ] T009 [P] [US1] Find/replace `isWorkbookView` → `isFolioView` in docs/.vitepress/components/navigation/AppMenu.vue (if exists)
- [ ] T010 [P] [US1] Find/replace `isWorkbookView` → `isFolioView` in docs/.vitepress/components/navigation/UnifiedToolbar.vue (if exists)
- [ ] T011 [P] [US1] Find/replace `"Workbook view"` → `"Folio view"` in docs/.vitepress/components/navigation/AppMenu.vue (if exists)
- [ ] T012 [P] [US1] Find/replace `"Workbook view"` → `"Folio view"` in docs/.vitepress/components/navigation/UnifiedToolbar.vue (if exists)
- [ ] T013 [P] [US1] Search all Vue files in docs/.vitepress/components/items/ for 'workbook' view mode and replace with 'folio'
- [ ] T014 [P] [US1] Search all Vue files in docs/.vitepress/components/collections/ for 'workbook' view mode and replace with 'folio'
- [ ] T015 [P] [US1] Search all Vue files in docs/.vitepress/components/gallery/ for 'workbook' view mode and replace with 'folio'
- [ ] T016 [US1] Test dev server: Verify no build errors after replacements
- [ ] T017 [US1] Manual QA: View switcher shows "Folio" on collection pages
- [ ] T018 [US1] Manual QA: Folio view mode works correctly when selected

**Checkpoint**: All "Workbook" view references replaced with "Folio" - view mode renaming complete

---

## Phase 4: User Story 2 - Section Navigation (Priority: P2)

**Goal**: Update AppMenu to show 4 sections in Create mode (Workbook, Log, Notes, Pins), 3 in Show mode (Workbook, Log, Notes)

**Independent Test**:
1. Run `npm run dev` (Create mode)
2. Open AppMenu
3. Sections submenu should show 4 items: Workbook, Log, Notes, Pins
4. Run production build: `npm run build` (Show mode)
5. Sections submenu should show 3 items: Workbook, Log, Notes (no Pins)

### Implementation for User Story 2

- [ ] T019 [US2] Update sections submenu in docs/.vitepress/components/navigation/AppMenu.vue to add Workbook section with route '/workbook/'
- [ ] T020 [US2] Update sections submenu in docs/.vitepress/components/navigation/AppMenu.vue to conditionally add Pins section based on isCreateMode prop
- [ ] T021 [US2] Verify sections array in AppMenu.vue returns 4 items when isCreateMode=true
- [ ] T022 [US2] Verify sections array in AppMenu.vue returns 3 items when isCreateMode=false
- [ ] T023 [US2] Test dev server: AppMenu sections submenu shows 4 sections
- [ ] T024 [US2] Manual QA: All 4 section links are clickable in Create mode

**Checkpoint**: Navigation menu correctly shows sections based on Create/Show mode

---

## Phase 5: User Story 3 - Section Pages (Priority: P3)

**Goal**: Create Workbook and Pins section pages with proper type filtering

**Independent Test**:
1. Navigate to `/workbook/` - should show only video, image, sound, interactive, post items
2. Navigate to `/pins/` - should show only pin items
3. Verify item counts match expected types from database

### Implementation for User Story 3

- [ ] T025 [P] [US3] Create docs/workbook/index.md with frontmatter (title: Workbook, description: All digital work)
- [ ] T026 [US3] Add script setup to docs/workbook/index.md: import itemsData, ContentGallery, computed from vue
- [ ] T027 [US3] Implement workbookItems filter in docs/workbook/index.md: filter itemsData for types ['video', 'image', 'sound', 'interactive', 'post']
- [ ] T028 [US3] Add ContentGallery component to docs/workbook/index.md with defaultView="folio"
- [ ] T029 [P] [US3] Create docs/pins/index.md with frontmatter (title: Pins, description: All pins - Create mode only)
- [ ] T030 [US3] Add script setup to docs/pins/index.md: import itemsData, ContentGallery, computed from vue
- [ ] T031 [US3] Implement pins filter in docs/pins/index.md: filter itemsData for type='pin'
- [ ] T032 [US3] Add ContentGallery component to docs/pins/index.md with defaultView="grid"
- [ ] T033 [US3] Test: Navigate to /workbook/ and verify page loads
- [ ] T034 [US3] Test: Navigate to /pins/ and verify page loads
- [ ] T035 [US3] Manual QA: Workbook shows only workbook-type items (video, image, sound, interactive, post)
- [ ] T036 [US3] Manual QA: Pins shows only pin-type items
- [ ] T037 [US3] Manual QA: Workbook defaults to Folio view
- [ ] T038 [US3] Manual QA: Pins defaults to Grid view

**Checkpoint**: Section pages created and filtering correctly by item type

---

## Phase 6: User Story 4 - Route Guards (Priority: P4)

**Goal**: Block /pins/ route access in Show mode (production), allow in Create mode (dev)

**Independent Test**:
1. Run `npm run dev` - navigate to `/pins/` - should work
2. Run `npm run build && npm run preview` - navigate to `/pins/` - should redirect to home
3. Verify no errors in console

### Implementation for User Story 4

- [ ] T039 [US4] Add imports to docs/.vitepress/theme/Layout.vue: useRoute from vitepress, onMounted from vue
- [ ] T040 [US4] Get route instance in docs/.vitepress/theme/Layout.vue: `const route = useRoute()`
- [ ] T041 [US4] Add onMounted hook to docs/.vitepress/theme/Layout.vue
- [ ] T042 [US4] Implement route guard in docs/.vitepress/theme/Layout.vue: if path starts with '/pins/' and !import.meta.env.DEV, redirect to '/'
- [ ] T043 [US4] Test dev mode: /pins/ route should work normally
- [ ] T044 [US4] Test production build: /pins/ route should redirect to home
- [ ] T045 [US4] Manual QA: Create mode (dev) - Pins section accessible from menu and direct URL
- [ ] T046 [US4] Manual QA: Show mode (prod) - Pins section hidden from menu, direct URL redirects

**Checkpoint**: Route guards enforcing Create/Show mode visibility for Pins section

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and documentation

- [ ] T047 [P] Run full manual testing checklist from plan.md
- [ ] T048 [P] Test backward compatibility: navigate to `?view=workbook` URL - should work (map to folio)
- [ ] T049 [P] Verify Log section still works with existing views
- [ ] T050 [P] Verify Notes section still works with existing views
- [ ] T051 [P] Verify Collections still work with all view modes
- [ ] T052 Test all view mode combinations per testing checklist in plan.md
- [ ] T053 Verify no console errors in dev mode
- [ ] T054 Build production: `npm run build` - verify no build errors
- [ ] T055 Verify all success criteria from plan.md are met

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - US1 (View Mode Renaming): Must complete before US2-4 (they depend on folio name)
  - US2 (Section Navigation): Can start after US1
  - US3 (Section Pages): Can start after US1, independent of US2
  - US4 (Route Guards): Can start after US3 (needs pages to exist)
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Depends on Foundational (Phase 2) - BLOCKS all other stories
- **User Story 2 (P2)**: Depends on US1 (needs folio name) - Independent of US3/US4
- **User Story 3 (P3)**: Depends on US1 (needs folio name) - Independent of US2/US4
- **User Story 4 (P4)**: Depends on US3 (needs /pins/ page to exist) - Independent of US2

### Within Each User Story

- US1: All find/replace tasks marked [P] can run in parallel
- US2: Tasks are sequential (updating same file)
- US3: Creating workbook/index.md and pins/index.md can run in parallel [P]
- US4: Tasks are sequential (updating same file)

### Parallel Opportunities

- Phase 1: T001, T002, T003 can run in parallel
- Phase 2: T004, T005 must be sequential (same file)
- US1: T007-T015 can all run in parallel (different files or independent searches)
- US3: T025-T028 (workbook page) and T029-T032 (pins page) can run in parallel
- Phase 7: T047, T048, T049, T050, T051 can run in parallel

---

## Parallel Example: User Story 1 (View Mode Renaming)

```bash
# Launch all find/replace tasks together (different files):
Task: "Find/replace 'workbook' → 'folio' in docs/.vitepress/components/navigation/AppMenu.vue"
Task: "Find/replace 'workbook' → 'folio' in docs/.vitepress/components/navigation/UnifiedToolbar.vue"
Task: "Search all Vue files in docs/.vitepress/components/items/ for 'workbook' and replace with 'folio'"
Task: "Search all Vue files in docs/.vitepress/components/collections/ for 'workbook' and replace with 'folio'"
Task: "Search all Vue files in docs/.vitepress/components/gallery/ for 'workbook' and replace with 'folio'"
```

## Parallel Example: User Story 3 (Section Pages)

```bash
# Create both section pages in parallel:
Task: "Create docs/workbook/index.md with frontmatter, filtering, and ContentGallery"
Task: "Create docs/pins/index.md with frontmatter, filtering, and ContentGallery"
```

---

## Implementation Strategy

### MVP First (User Stories 1-2 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - icon registry)
3. Complete Phase 3: User Story 1 (View mode renaming)
4. Complete Phase 4: User Story 2 (Section navigation)
5. **STOP and VALIDATE**: Test that Folio view works and menu shows sections
6. Can deploy/demo if ready

### Full Feature (All User Stories)

1. Complete Setup + Foundational → Icon registry ready
2. Add User Story 1 → Test independently → Folio view works
3. Add User Story 2 → Test independently → Menu shows 4 sections in Create mode
4. Add User Story 3 → Test independently → Section pages filter correctly
5. Add User Story 4 → Test independently → Route guards enforce Show/Create mode
6. Polish → Full manual QA

### Parallel Team Strategy

With multiple developers (after Foundational Phase 2):

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: Complete User Story 1 (BLOCKS others)
3. Once US1 is done:
   - Developer A: User Story 2 (navigation)
   - Developer B: User Story 3 (pages)
4. Once US3 is done:
   - Developer C: User Story 4 (route guards)

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently testable
- Commit after completing each user story phase
- Stop at checkpoints to validate independently
- No automated tests - use manual testing checklist from plan.md
- Constitution compliance verified in plan.md - no violations

---

## Task Summary

**Total Tasks**: 55
- Phase 1 (Setup): 3 tasks
- Phase 2 (Foundational): 3 tasks
- Phase 3 (US1 - View Mode Renaming): 12 tasks
- Phase 4 (US2 - Section Navigation): 6 tasks
- Phase 5 (US3 - Section Pages): 14 tasks
- Phase 6 (US4 - Route Guards): 8 tasks
- Phase 7 (Polish): 9 tasks

**Parallel Opportunities**: 19 tasks marked [P]

**User Story Breakdown**:
- US1: 12 tasks (view mode renaming)
- US2: 6 tasks (navigation menu)
- US3: 14 tasks (section pages)
- US4: 8 tasks (route guards)

**MVP Scope**: Phases 1-4 (US1-US2 only) = 24 tasks
**Full Feature**: All phases = 55 tasks
