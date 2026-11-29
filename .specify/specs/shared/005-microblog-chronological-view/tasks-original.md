# Tasks: Log (Chronological Microblog)

**Input**: Design documents from `/specs/005-microblog-chronological-view/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested in specification - tests omitted per OPTIONAL guidance.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions
- VitePress project: `docs/.vitepress/`, `docs/log/`
- Utils: `docs/.vitepress/utils/`
- Components: `docs/.vitepress/theme/components/`
- Database: `data/mattfisher.db`
- Scripts: `scripts/`, `migrations/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Database schema and entry creation infrastructure

- [ ] T001 Create migrations directory at migrations/
- [ ] T002 Create migration script migrations/005-create-log-entries-table.js with log_entries table schema (id, content, published_at, updated_at, slug, data JSON) and indexes
- [ ] T003 Run migration to create log_entries table in data/mattfisher.db
- [ ] T004 [P] Create helper script scripts/create-log-entry.js for CLI-based entry creation (fallback to Create mode)
- [ ] T005 [P] Add npm script "create-log-entry" to package.json calling scripts/create-log-entry.js

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core query and mutation infrastructure that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T006 Create log entries utility module at docs/.vitepress/utils/content/log.js
- [ ] T007 Implement getPublicLogEntries({ limit, offset }) query in docs/.vitepress/utils/content/log.js with visibility filtering
- [ ] T008 [P] Implement getAllLogEntries({ limit, offset }) query in docs/.vitepress/utils/content/log.js (Create mode - no visibility filter)
- [ ] T009 [P] Implement getPublicLogEntryCount() query in docs/.vitepress/utils/content/log.js
- [ ] T010 [P] Implement getAllLogEntryCount() query in docs/.vitepress/utils/content/log.js
- [ ] T011 [P] Implement getPublicLogEntryBySlug(slug) query in docs/.vitepress/utils/content/log.js
- [ ] T012 [P] Implement getLogEntryBySlug(slug) query in docs/.vitepress/utils/content/log.js (Create mode - no visibility filter)
- [ ] T013 [P] Create utility function getExcerpt(entry) in docs/.vitepress/utils/content/log.js to auto-generate excerpts (200 chars from content if data.excerpt is null)
- [ ] T014 [P] Create utility function formatDate(isoString) in docs/.vitepress/utils/date.js to format ISO 8601 timestamps for display
- [ ] T015 [P] Create environment detection utility at docs/.vitepress/utils/env.js with isCreateMode() function checking NODE_ENV === 'development'
- [ ] T016 Create mutations module at docs/.vitepress/utils/mutations/log.js
- [ ] T017 [P] Implement createLogEntry(entry) mutation in docs/.vitepress/utils/mutations/log.js
- [ ] T018 [P] Implement updateLogEntry(slug, updates) mutation in docs/.vitepress/utils/mutations/log.js
- [ ] T019 [P] Implement deleteLogEntry(slug) mutation in docs/.vitepress/utils/mutations/log.js
- [ ] T020 [P] Implement publishLogEntry(slug) mutation in docs/.vitepress/utils/mutations/log.js

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 3 - Individual Entry Pages (Priority: P1) 🎯 MVP

**Goal**: Visitors can click any log entry in the feed to view full content with metadata and navigation back to feed

**Independent Test**: Create 5 test log entries, generate entry pages at build time, click from feed to entry page, verify full content displays with markdown rendering, dates, tags, and "Back to Feed" link works

### Implementation for User Story 3

- [ ] T021 [P] [US3] Create LogEntryPage component at docs/.vitepress/theme/components/LogEntryPage.vue with header (date, tags), markdown rendering, and footer (back link)
- [ ] T022 [US3] Add marked dependency for markdown rendering in LogEntryPage.vue with GFM, syntax highlighting, external link handling
- [ ] T023 [US3] Create VitePress paths loader at docs/.vitepress/log.paths.js using getPublicLogEntries() for Show mode
- [ ] T024 [US3] Create markdown template at docs/log/[slug].md with LogEntryPage component integration
- [ ] T025 [US3] Register LogEntryPage component in docs/.vitepress/theme/index.js
- [ ] T026 [US3] Add OpenGraph metadata to LogEntryPage.vue (og:title, og:description, og:url, article:published_time)
- [ ] T027 [US3] Add lazy loading to images in markdown rendering (inject loading="lazy" attribute)
- [ ] T028 [US3] Update docs/.vitepress/config.js to add /log/ routes

**Checkpoint**: At this point, User Story 3 should be fully functional - individual entry pages accessible, full content displays, navigation works

---

## Phase 4: User Story 2 - Create Mode (Admin Overlay) (Priority: P1) 🎯 MVP

**Goal**: Site owner can create, edit, and manage log entries through the browser in dev mode

**Independent Test**: Run dev server, click "+" button in /log/, create a draft entry, edit it, publish it. Verify draft entries visible in Create mode but not in production build. Verify admin UI only shows in dev mode.

### Implementation for User Story 2

- [ ] T029 [P] [US2] Create LogEditor component at docs/.vitepress/theme/components/LogEditor.vue with PrimeVue Dialog, form fields (content, slug, tags, visibility)
- [ ] T030 [P] [US2] Create DraftBadge component at docs/.vitepress/theme/components/DraftBadge.vue with PrimeVue Tag showing "DRAFT" for private entries
- [ ] T031 [US2] Add form validation to LogEditor.vue (required content, unique slug, valid timestamp format)
- [ ] T032 [US2] Implement save handler in LogEditor.vue calling createLogEntry() or updateLogEntry() based on mode
- [ ] T033 [US2] Add PrimeVue ConfirmDialog for delete confirmations in LogEditor.vue
- [ ] T034 [US2] Register LogEditor and DraftBadge components in docs/.vitepress/theme/index.js
- [ ] T035 [US2] Add error handling and toast notifications to LogEditor.vue (PrimeVue Toast for success/error messages)
- [ ] T036 [US2] Add slug auto-generation in LogEditor.vue (from content preview or timestamp if slug field empty)
- [ ] T037 [US2] Add publish/unpublish toggle in LogEditor.vue calling publishLogEntry() mutation
- [ ] T038 [US2] Add markdown preview panel in LogEditor.vue (split view: edit | preview)

**Checkpoint**: At this point, User Story 2 should be fully functional - LogEditor creates/edits entries, validations work, mutations persist to database

---

## Phase 5: User Story 1 - Chronological Log Feed (Priority: P2)

**Goal**: Visitors see chronological feed of log entries in reverse-chronological order with pagination

**Independent Test**: Create 60 log entries with different dates, view feed at /log/, verify entries display newest first, pagination shows at 50 entries, page 2 loads correctly

### Implementation for User Story 1

- [ ] T039 [P] [US1] Create VitePress data loader at docs/.vitepress/log.data.js with conditional loading (isCreateMode() ? getAllLogEntries() : getPublicLogEntries())
- [ ] T040 [P] [US1] Create LogFeed component at docs/.vitepress/theme/components/LogFeed.vue with header, entry list, PrimeVue Paginator
- [ ] T041 [P] [US1] Create LogEntryCard component at docs/.vitepress/theme/components/LogEntryCard.vue with PrimeVue Card, date, content excerpt, "read more" link
- [ ] T042 [US1] Add conditional admin UI to LogFeed.vue (floating "+" button visible only if isCreateMode())
- [ ] T043 [US1] Add conditional admin UI to LogEntryCard.vue (edit/delete buttons visible on hover only if isCreateMode())
- [ ] T044 [US1] Add DraftBadge to LogEntryCard.vue (visible only if isCreateMode() and entry.data.visibility === 'private')
- [ ] T045 [US1] Integrate LogEditor dialog in LogFeed.vue (opens on "+" button click or edit button click)
- [ ] T046 [US1] Implement delete handler in LogFeed.vue calling deleteLogEntry() with confirmation dialog
- [ ] T047 [US1] Register LogFeed and LogEntryCard components in docs/.vitepress/theme/index.js
- [ ] T048 [US1] Create feed page at docs/log/index.md with LogFeed component and log.data.js loader
- [ ] T049 [US1] Implement pagination logic in LogFeed.vue to navigate between /log/, /log/page/2, /log/page/3, etc.
- [ ] T050 [US1] Add pagination route generation in docs/.vitepress/config.js buildEnd hook to create static pages for /log/page/{n}
- [ ] T051 [US1] Update docs/.vitepress/config.js to add "Log" navigation link (/log/)

**Checkpoint**: At this point, User Story 1 should be fully functional - chronological feed displays, pagination works, admin overlay works in Create mode, entries link to individual pages (US3)

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories, performance optimization, and documentation

- [ ] T052 [P] Add caching for entry count queries in docs/.vitepress/utils/content/log.js (1-minute TTL)
- [ ] T053 [P] Add error handling for empty feed state in LogFeed.vue ("No entries yet" message)
- [ ] T054 [P] Add error handling for invalid page numbers in pagination (redirect to page 1 or show 404)
- [ ] T055 [P] Add error handling for entry not found in LogEntryPage.vue (404 message with back link)
- [ ] T056 Add entry validation function validateLogEntry(entry) in docs/.vitepress/utils/content/log.js (check required fields, slug format, date format)
- [ ] T057 [P] Add responsive styles to LogEntryCard.vue for mobile (<768px), tablet (768-1024px), desktop (>1024px)
- [ ] T058 [P] Add responsive styles to LogFeed.vue for mobile layout
- [ ] T059 [P] Add responsive styles to LogEntryPage.vue for mobile reading experience
- [ ] T060 [P] Add responsive styles to LogEditor.vue for mobile editing
- [ ] T061 Test Show mode feed excludes private entries (create 5 public, 5 private, build for production, verify only 5 show)
- [ ] T062 Test Create mode feed includes all entries (run dev server, verify all 10 entries from T061 visible with draft badges)
- [ ] T063 Test entry pages with markdown rendering (headings, links, code blocks, lists, bold/italic)
- [ ] T064 Test pagination generates correct number of pages (120 entries → 3 pages at 50/page)
- [ ] T065 Test Create mode admin UI only visible in dev (verify "+" button, edit/delete buttons, draft badges not in production build)
- [ ] T066 Test LogEditor create workflow (click "+", fill form, save, verify entry appears with draft badge)
- [ ] T067 Test LogEditor edit workflow (click edit on entry, modify content, save, verify updates persist)
- [ ] T068 Test LogEditor delete workflow (click delete, confirm, verify entry removed from feed)
- [ ] T069 Test publish workflow (create draft, publish, build for production, verify appears in Show mode)
- [ ] T070 Test navigation from feed to entry and back to feed
- [ ] T071 Run build command (npm run docs:build) and verify all entry pages generate correctly
- [ ] T072 Verify Create mode routes (/create/log/) not built for production
- [ ] T073 Run quickstart.md validation (follow setup guide, create entries via Create mode, verify feed and pages)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion (T001-T005) - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion (T006-T020)
  - User Story 3 (P1) can start first (highest priority)
  - User Story 2 (P1) can start in parallel with US3
  - User Story 1 (P2) depends on User Story 2 (LogEditor) and User Story 3 (entry pages) being complete
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 3 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Integrates with US1 (feed) but independently testable via LogEditor component
- **User Story 1 (P2)**: Depends on User Story 2 (LogEditor component needed for Create mode) and User Story 3 (entry pages for links) - Brings everything together

### Within Each User Story

**User Story 3 (Individual Entry Pages)**:
- T021 LogEntryPage can run immediately after foundational
- T022 markdown setup can run in parallel with T021
- T023 paths loader can run after queries are ready (T007-T012)
- T024 markdown template can run in parallel with T021
- T025-T028 can run in parallel after core components complete

**User Story 2 (Create Mode Admin Overlay)**:
- T029 LogEditor and T030 DraftBadge can run in parallel
- T031-T038 all work on LogEditor, must run sequentially
- T034 component registration must happen after T029 and T030 complete

**User Story 1 (Chronological Feed)**:
- T039 data loader can run after foundational queries ready
- T040 LogFeed and T041 LogEntryCard can run in parallel
- T042-T046 add admin features to components, must run after T040-T041
- T045 requires LogEditor from US2 to be complete
- T047-T051 can run in parallel after core components complete

### Parallel Opportunities

- **Setup (Phase 1)**: T004 and T005 can run in parallel
- **Foundational (Phase 2)**: T007-T012 (all queries) can run in parallel, T015 env utility parallel, T017-T020 (all mutations) can run in parallel
- **User Story 3**: T021 and T024 can run in parallel, T025-T028 can run in parallel
- **User Story 2**: T029 and T030 can run in parallel
- **User Story 1**: T039, T040, T041 can run in parallel; T047-T051 can run in parallel
- **Polish (Phase 6)**: Most tasks (T052-T060 error handling/responsive) can run in parallel

---

## Parallel Example: User Story 2 (Create Mode)

```bash
# Launch components in parallel:
Task T029: "Create LogEditor component at docs/.vitepress/theme/components/LogEditor.vue"
Task T030: "Create DraftBadge component at docs/.vitepress/theme/components/DraftBadge.vue"

# Then work sequentially on LogEditor features:
Task T031: "Add form validation to LogEditor.vue"
Task T032: "Implement save handler in LogEditor.vue"
Task T033: "Add ConfirmDialog for delete"
# ... etc
```

---

## Parallel Example: User Story 1 (Chronological Feed)

```bash
# Launch data loader and components in parallel:
Task T039: "Create VitePress data loader at docs/.vitepress/log.data.js"
Task T040: "Create LogFeed component at docs/.vitepress/theme/components/LogFeed.vue"
Task T041: "Create LogEntryCard component at docs/.vitepress/theme/components/LogEntryCard.vue"

# After admin features added, launch final setup in parallel:
Task T047: "Register LogFeed and LogEntryCard components"
Task T048: "Create feed page at docs/log/index.md"
Task T049: "Implement pagination logic"
Task T050: "Add pagination route generation"
Task T051: "Update config for Log nav link"
```

---

## Implementation Strategy

### MVP First (User Story 3 + User Story 2)

1. Complete Phase 1: Setup (T001-T005) - Database + CLI helper
2. Complete Phase 2: Foundational (T006-T020) - Query & mutation infrastructure **CRITICAL**
3. Complete Phase 3: User Story 3 (T021-T028) - Individual entry pages
4. Complete Phase 4: User Story 2 (T029-T038) - Create mode editor
5. **STOP and VALIDATE**: Create entries via LogEditor, verify they save to database, view entry pages
6. Can use Create mode for content creation before feed is built

**Result**: Can create and view individual log entries. This is minimally useful (no feed yet, but Create mode + direct entry links work).

### Full Feature MVP (All User Stories)

1. Complete Setup + Foundational → Foundation ready (T001-T020)
2. Add User Story 3 → Test independently → Individual entry pages work (T021-T028)
3. Add User Story 2 → Test independently → Create mode editing works (T029-T038)
4. Add User Story 1 → Test independently → Chronological feed works with admin overlay (T039-T051)
5. Polish → Error handling, responsive design, testing (T052-T073)

Each story adds value without breaking previous stories.

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (T001-T020)
2. Once Foundational is done:
   - **Developer A**: User Story 3 (Individual Entry Pages, T021-T028)
   - **Developer B**: User Story 2 (Create Mode Editor, T029-T038)
   - **Developer C**: Can start on User Story 1 components (T039-T041), waits for US2 LogEditor before T045
3. Stories complete and integrate independently

---

## MVP Scope Recommendation

**Minimal MVP** (48 tasks): Phase 1 + Phase 2 + Phase 3 + Phase 4 (US3 + US2)
- Database setup, query/mutation infrastructure, individual entry pages, Create mode editor
- Users can create entries via LogEditor and view them individually
- No feed yet, but complete content creation and viewing workflow

**Full Feature MVP** (59 tasks): Phase 1 + Phase 2 + Phase 3 + Phase 4 + Phase 5 (all user stories)
- Database setup, query/mutation infrastructure, entry pages, Create mode editor, chronological feed
- Complete Log experience with all core functionality
- Excludes polish tasks (error handling, responsive, documentation)

**Production Ready** (73 tasks): All phases
- All core functionality + error handling + responsive design + testing + documentation
- Ready for deployment with full validation

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- User Story 1 depends on User Story 2 (LogEditor) for Create mode integration
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Create mode features only visible when NODE_ENV === 'development'

**Total Tasks**: 73
- Setup: 5 tasks
- Foundational: 15 tasks (BLOCKS all stories)
- User Story 3 (P1): 8 tasks
- User Story 2 (P1): 10 tasks
- User Story 1 (P2): 13 tasks
- Polish: 22 tasks

**Parallel Opportunities**: 40 tasks marked [P] (55%)
