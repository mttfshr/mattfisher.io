# Tasks: External Media Strategy

**Input**: Design documents from `/specs/003-external-media-strategy/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and dependencies

- [ ] T001 Install open-graph-scraper dependency via npm (npm install --save open-graph-scraper)
- [ ] T002 [P] Create placeholder SVG at .vitepress/theme/assets/placeholder-pin.svg per quickstart.md
- [ ] T003 [P] Create database migration file at data/migrations/003-add-thumbnail-url.sql

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T004 Run database migration to add thumbnail_url column to pins table (node scripts/migrate.js)
- [ ] T005 Create thumbnail extraction service at services/thumbnail-extraction.js with extractThumbnailUrl() function
- [ ] T006 [P] Create platform CDN detection utility with getPlatformThumbnail() function in services/thumbnail-extraction.js
- [ ] T007 [P] Create test script at scripts/test-og-extraction.js for testing OpenGraph extraction

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Fast Page Load with External Images (Priority: P1) 🎯 MVP

**Goal**: Display pin thumbnails from external sources with fast page loads (no local media files in build)

**Independent Test**: Load a page with 100 pins and verify all thumbnails load from external URLs (not local files), page loads in under 3 seconds on 3G, and repository size remains minimal after deployment

### Implementation for User Story 1

- [ ] T008 [P] [US1] Update PinCard component at .vitepress/theme/components/PinCard.vue to add lazy loading (loading="lazy" attribute)
- [ ] T009 [P] [US1] Add @error event handler to PinCard.vue for fallback to placeholder image
- [ ] T010 [P] [US1] Add CSS background gradient to .pin-thumbnail in PinCard.vue for visual fallback while loading
- [ ] T011 [US1] Update PinEditor component at .vitepress/theme/studio/PinEditor.vue to integrate thumbnail extraction on pin creation
- [ ] T012 [US1] Import and call extractThumbnailUrl() in PinEditor.vue when creating new pin
- [ ] T013 [US1] Update pin creation to store extracted thumbnail_url in database via pin-queries.ts
- [ ] T014 [P] [US1] Update pin-queries.ts at services/db/pin-queries.ts to include thumbnail_url in CREATE operation
- [ ] T015 [P] [US1] Update pin-queries.ts to include thumbnail_url in READ operations (getPin, getAllPins)
- [ ] T016 [P] [US1] Update pins.data.ts at .vitepress/loaders/pins.data.ts to include thumbnail_url in data loader queries
- [ ] T017 [P] [US1] Update generateGallery.ts at .vitepress/build/generateGallery.ts to include thumbnail_url in Gallery build queries
- [ ] T018 [US1] Test PinCard component displays external thumbnails with lazy loading in Studio
- [ ] T019 [US1] Test Gallery build includes thumbnail URLs in static data (no image downloads to dist/)
- [ ] T020 [US1] Validate build process completes without downloading external images (check dist/ directory)

**Checkpoint**: At this point, User Story 1 should be fully functional - pins display external thumbnails with lazy loading, no local media in builds

---

## Phase 4: User Story 2 - Graceful Fallback for Missing Images (Priority: P2)

**Goal**: Display placeholder images when external URLs fail to load (404, CORS, network errors)

**Independent Test**: Create pins with invalid image URLs, view them in Studio/Gallery, and verify that placeholder images appear instead of broken image icons

### Implementation for User Story 2

- [ ] T021 [P] [US2] Verify @error event handler in PinCard.vue swaps src to placeholder on load failure
- [ ] T022 [P] [US2] Add console.warn logging in handleImageError() for debugging failed thumbnail loads
- [ ] T023 [P] [US2] Test 404 error scenario - create pin with invalid URL and verify placeholder displays
- [ ] T024 [P] [US2] Test CORS blocked scenario - create pin with CORS-restricted URL and verify placeholder displays
- [ ] T025 [US2] Add validation in PinEditor.vue to use placeholder when thumbnail_url is null/empty
- [ ] T026 [US2] Test manual pin creation without thumbnail URL shows placeholder
- [ ] T027 [US2] Test network timeout scenario - verify CSS background visible while loading, placeholder on timeout
- [ ] T028 [US2] Validate all fallback scenarios work in both Studio and Gallery

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - external thumbnails load gracefully with robust fallback handling

---

## Phase 5: User Story 3 - Efficient Build & Deployment (Priority: P3)

**Goal**: Build process skips downloading external media files, keeping deployments fast and repository lightweight

**Independent Test**: Run a build with 1000 pins, verify no external thumbnails are downloaded to dist/, and confirm build completes in under 2 minutes

### Implementation for User Story 3

- [ ] T029 [P] [US3] Review generateGallery.ts build script to confirm no fetch() calls for thumbnail URLs
- [ ] T030 [P] [US3] Verify pins.data.ts loader only stores thumbnail URLs in JSON (no image downloads)
- [ ] T031 [US3] Create build validation script to check dist/ directory for unexpected image files
- [ ] T032 [US3] Add build validation step to package.json scripts (e.g., npm run validate-build)
- [ ] T033 [US3] Test build with 100 pins and measure build time (should be <30 seconds)
- [ ] T034 [US3] Test build with 1000 pins and measure build time (should be <2 minutes per SC-003)
- [ ] T035 [US3] Verify dist/ directory size remains under 10MB excluding code dependencies (per SC-002)
- [ ] T036 [US3] Validate repository size increase is minimal (<100KB per 500 pins added per SC-005)
- [ ] T037 [US3] Document build validation procedure in quickstart.md (verify no images in dist/)

**Checkpoint**: All user stories should now be independently functional - builds are fast and lightweight with zero pin-specific media files in dist/

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final validation

- [ ] T038 [P] Add manual thumbnail URL override functionality to PinEditor.vue (updatePinThumbnail operation)
- [ ] T039 [P] Create unit tests for extractThumbnailUrl() at tests/unit/thumbnail-extraction.test.ts
- [ ] T040 [P] Create unit tests for getPlatformThumbnail() at tests/unit/thumbnail-extraction.test.ts
- [ ] T041 [P] Create E2E test for lazy loading behavior at tests/e2e/lazy-loading.spec.ts
- [ ] T042 Add ARIA labels and accessibility attributes to PinCard.vue per thumbnail-display.md contract
- [ ] T043 [P] Add performance monitoring for page load time with 100 pins (Network tab validation)
- [ ] T044 [P] Add performance monitoring for lazy loading effectiveness (measure deferred image count)
- [ ] T045 Update export functionality to include thumbnail_url in JSON export format
- [ ] T046 Update import functionality to restore thumbnail_url from JSON import
- [ ] T047 [P] Code cleanup and refactoring (remove any unused placeholder patterns from data.thumbnail)
- [ ] T048 Run quickstart.md validation procedures (OpenGraph extraction test, lazy loading test, build validation)
- [ ] T049 Final performance validation - confirm all success criteria met (SC-001 through SC-008)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Extends US1 PinCard.vue but can be independently tested
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Validates US1 build behavior but independently verifiable

### Within Each User Story

- US1: PinCard updates → PinEditor integration → Database queries → Build queries → Validation
- US2: Fallback handlers → Validation → Testing all error scenarios
- US3: Build script review → Validation scripts → Performance testing → Documentation

### Parallel Opportunities

**Phase 1 (Setup)**: All 3 tasks can run in parallel (different files, no dependencies)
- T001 (npm install), T002 (placeholder SVG), T003 (migration file)

**Phase 2 (Foundational)**: 2 parallel groups
- Group 1: T004 (run migration) - BLOCKS everything else
- Group 2: T005, T006, T007 can run in parallel after T004 completes

**Phase 3 (US1)**: 3 parallel groups
- Group 1: T008, T009, T010 (PinCard updates)
- Group 2: T014, T015, T016, T017 (database/loader updates) - can run parallel with Group 1
- Group 3: T011, T012, T013 (PinEditor integration) - depends on extraction service from Phase 2
- Group 4: T018, T019, T020 (validation) - depends on all implementation tasks

**Phase 4 (US2)**: 2 parallel groups
- Group 1: T021, T022, T023, T024 (fallback testing)
- Group 2: T025, T026, T027, T028 (validation scenarios)

**Phase 5 (US3)**: 2 parallel groups
- Group 1: T029, T030, T031, T032 (validation scripts)
- Group 2: T033, T034, T035, T036, T037 (performance testing and documentation)

**Phase 6 (Polish)**: Many parallel opportunities
- Group 1: T038, T039, T040, T041, T042 (all independent features)
- Group 2: T043, T044 (performance monitoring)
- Group 3: T045, T046 (export/import)
- Group 4: T047, T048, T049 (cleanup and final validation)

**Total Parallelizable Tasks**: 35 tasks marked [P] out of 49 total tasks

---

## Parallel Example: User Story 1

```bash
# Launch PinCard updates in parallel:
Task: "Update PinCard component at .vitepress/theme/components/PinCard.vue to add lazy loading"
Task: "Add @error event handler to PinCard.vue for fallback to placeholder image"
Task: "Add CSS background gradient to .pin-thumbnail in PinCard.vue"

# Launch database/loader updates in parallel:
Task: "Update pin-queries.ts to include thumbnail_url in CREATE operation"
Task: "Update pin-queries.ts to include thumbnail_url in READ operations"
Task: "Update pins.data.ts to include thumbnail_url in data loader queries"
Task: "Update generateGallery.ts to include thumbnail_url in Gallery build queries"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: Foundational (T004-T007) - CRITICAL
3. Complete Phase 3: User Story 1 (T008-T020)
4. **STOP and VALIDATE**: Test User Story 1 independently
   - Load 100 pins in Gallery
   - Verify external thumbnails load with lazy loading
   - Confirm no images in dist/ directory
   - Measure page load time on 3G (<3s per SC-001)
5. Deploy/demo if ready

**MVP Scope**: 20 tasks (T001-T020)
**Estimated Effort**: 12-16 hours

### Incremental Delivery

1. Complete Setup + Foundational (T001-T007) → Foundation ready
2. Add User Story 1 (T008-T020) → Test independently → Deploy/Demo (MVP!)
   - **Value**: External thumbnails, lazy loading, no repo bloat
3. Add User Story 2 (T021-T028) → Test independently → Deploy/Demo
   - **Value**: Robust fallback handling for failed external URLs
4. Add User Story 3 (T029-T037) → Test independently → Deploy/Demo
   - **Value**: Build validation and performance optimization
5. Add Polish (T038-T049) → Test independently → Deploy/Demo
   - **Value**: Manual overrides, tests, accessibility, export/import

**Full Feature Scope**: 49 tasks
**Estimated Effort**: 26-35 hours

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (T001-T007)
2. Once Foundational is done:
   - **Developer A**: User Story 1 - PinCard updates (T008-T010)
   - **Developer B**: User Story 1 - Database/loader updates (T014-T017)
   - **Developer C**: User Story 1 - PinEditor integration (T011-T013)
3. Sync and test User Story 1 together (T018-T020)
4. Repeat for User Stories 2 and 3

---

## Success Criteria Mapping

Each user story maps to specific success criteria from spec.md:

**User Story 1** → SC-001, SC-002, SC-003, SC-004, SC-005, SC-008
- SC-001: Pages with 100 pins load <3s on 3G ✅ (T019)
- SC-002: Build output <10 MB excluding code ✅ (T020)
- SC-003: Build completes <2 min for 1000 pins ✅ (T019)
- SC-004: Zero pin-specific media in dist/ ✅ (T020)
- SC-005: Repository size stable (<100KB per 500 pins) ✅ (T020)
- SC-008: CI/CD completes <5 min for 2000+ pins ✅ (T019)

**User Story 2** → SC-006
- SC-006: 100% of failed URLs display placeholders ✅ (T023-T028)

**User Story 3** → SC-007
- SC-007: Lazy loading defers 70%+ images ✅ (T033-T036)

**Polish Phase** → All success criteria validated
- Final validation in T049 confirms all SC-001 through SC-008 met

---

## Notes

- [P] tasks = different files, no dependencies - can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Tests are OPTIONAL - only included per research.md guidance (Vitest/Playwright setup deferred to post-MVP)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- All file paths are relative to repository root
- External image URLs never downloaded to disk - only stored as TEXT in database
- Placeholder SVG is UI asset (not pin-specific media) - acceptable in dist/assets/
