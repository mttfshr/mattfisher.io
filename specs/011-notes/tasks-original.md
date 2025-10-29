# Tasks: Notes

**Feature ID**: 011
**Feature Name**: Notes
**Status**: Ready for Implementation
**Created**: 2025-10-25
**Last Updated**: 2025-10-25

---

## Task Summary

**Total Tasks**: 78
**Parallelizable**: 45 (58%)
**User Stories**: 3

**Dependency Structure**:
- **Foundation** (T001-T020): Database, utilities, query/mutation functions
- **US1: Note Browser** (T045-T058): Filesystem-style listing
- **US2: Create Mode** (T029-T044): Admin overlay (NoteEditor, DraftBadge, admin UI)
- **US3: Note Pages** (T021-T028): Individual note content pages
- **Testing & QA** (T059-T078): Tests, build verification, deployment

---

## Legend

- `[P]`: Parallelizable (no dependencies, can run concurrently)
- `[US1]`, `[US2]`, `[US3]`: User Story identifier
- Dependencies listed as `Depends: T001, T002`

---

## Foundation Tasks (T001-T020)

### Database & Migration

- [ ] **T001** [P] Create database migration script at `migrations/011-create-notes-table.js` with `notes` table schema (id, title, path, content, created_at, updated_at, data JSON)
- [ ] **T002** Run migration script to create `notes` table and indexes (`idx_notes_path`, `idx_notes_updated_at`)
  - **Depends**: T001

### Environment Detection

- [ ] **T015** [P] Create (or reuse from spec 005) environment detection utility at `docs/.vitepress/utils/env.js` with `isCreateMode()` function checking `NODE_ENV === 'development'`

### Query Functions

- [ ] **T003** [P] Create notes query module at `docs/.vitepress/utils/content/notes.js` with database helper `getDatabase()`
- [ ] **T004** Implement `getNotesByPath(pathPrefix)` query (all notes under path, all visibility, sorted by updated_at DESC)
  - **Depends**: T003
- [ ] **T005** Implement `getPublicNotesByPath(pathPrefix)` query (public notes only, sorted by updated_at DESC)
  - **Depends**: T003
- [ ] **T006** Implement `getNoteByPath(notePath)` query (single note, any visibility)
  - **Depends**: T003
- [ ] **T007** Implement `getPublicNoteByPath(notePath)` query (single note, public only, returns null if private)
  - **Depends**: T003
- [ ] **T008** Implement `extractFolderItems(notes, currentPath)` function to compute folders + files from flat note list
  - **Depends**: T003
- [ ] **T009** Implement `extractUniqueFolders(notes)` function to get all unique folder paths from notes
  - **Depends**: T003
- [ ] **T010** Implement `getAllPublicNotes()` query for SSG path generation
  - **Depends**: T003

### Mutation Functions (Create Mode Only)

- [ ] **T016** [P] Create notes mutation module at `docs/.vitepress/utils/mutations/notes.js` with `getDatabase()`, `validatePath()`, `generateExcerpt()` helpers
- [ ] **T017** Implement `createNote(note)` mutation with path validation, excerpt auto-generation, and Create mode check
  - **Depends**: T016, T015
- [ ] **T018** Implement `updateNote(notePath, updates)` mutation with partial updates and path change support (move note)
  - **Depends**: T016, T015
- [ ] **T019** Implement `deleteNote(notePath)` mutation with Create mode check
  - **Depends**: T016, T015
- [ ] **T020** Implement `moveNote(notePath, newPath)` and `publishNote(notePath)` convenience wrappers
  - **Depends**: T018

---

## User Story 3: Individual Note Pages (T021-T028)

**Priority**: P1
**Description**: Full note content pages with markdown rendering

- [ ] **T021** [P] Create NotePage component at `docs/.vitepress/theme/components/NotePage.vue` with props (note object with title, path, content, dates, tags)
- [ ] **T022** Add markdown rendering to NotePage using `marked` with GFM, syntax highlighting (highlight.js)
  - **Depends**: T021
- [ ] **T023** Add breadcrumb navigation to NotePage showing full path hierarchy
  - **Depends**: T021
- [ ] **T024** Add metadata display to NotePage (title, created date, updated date, tags)
  - **Depends**: T021
- [ ] **T025** Add "Back to folder" link to NotePage navigating to parent folder
  - **Depends**: T021
- [ ] **T026** Add lazy loading to images in NotePage markdown content
  - **Depends**: T022
- [ ] **T027** [P] Create note page data loader at `docs/notes/[...path].data.js` for dynamic routes (load single note or folder listing)
- [ ] **T028** Integrate NotePage with data loader, handle both note pages and folder listings
  - **Depends**: T021, T027

---

## User Story 2: Create Mode (Admin Overlay) (T029-T044)

**Priority**: P1
**Description**: Note creation, editing, and management UI (dev only)

### NoteEditor Component

- [ ] **T029** [P] Create NoteEditor component at `docs/.vitepress/theme/components/NoteEditor.vue` with props (note object or null for create mode)
- [ ] **T030** Add title input field to NoteEditor with required validation
  - **Depends**: T029
- [ ] **T031** Add path input field to NoteEditor with format validation (lowercase alphanumeric with slashes/hyphens)
  - **Depends**: T029
- [ ] **T032** Add "Generate slug from title" helper button to NoteEditor
  - **Depends**: T031
- [ ] **T033** Add content textarea to NoteEditor with markdown support
  - **Depends**: T029
- [ ] **T034** Add visibility select dropdown to NoteEditor (public/private options)
  - **Depends**: T029
- [ ] **T035** Add tags input to NoteEditor using PrimeVue Chips component
  - **Depends**: T029
- [ ] **T036** Add excerpt textarea to NoteEditor (optional, with auto-generation note)
  - **Depends**: T029
- [ ] **T037** Add save/cancel buttons to NoteEditor with form validation (disable save if invalid)
  - **Depends**: T030, T031, T033
- [ ] **T038** Integrate NoteEditor with mutation functions (createNote, updateNote) and emit save/cancel events
  - **Depends**: T029, T017, T018

### DraftBadge Component

- [ ] **T039** [P] Create (or reuse from spec 005) DraftBadge component at `docs/.vitepress/theme/components/DraftBadge.vue` with props (visibility, size)
- [ ] **T040** Add conditional rendering logic to DraftBadge (Draft for private, Published for public)
  - **Depends**: T039
- [ ] **T041** Add PrimeVue Tag styling to DraftBadge with severity colors (warning for draft, success for published)
  - **Depends**: T039

### Admin UI Integration

- [ ] **T042** Add conditional floating "+" button to NoteBrowser (Create mode only, opens NoteEditor dialog)
  - **Depends**: T045, T029
- [ ] **T043** Add conditional edit/move/delete buttons to NoteCard (Create mode only)
  - **Depends**: T046, T029
- [ ] **T044** Add delete confirmation dialog to NoteBrowser using PrimeVue ConfirmDialog
  - **Depends**: T045, T019

---

## User Story 1: Filesystem-Style Note Browser (T045-T058)

**Priority**: P1
**Description**: Hierarchical note browser with folders and files

### NoteCard Component

- [ ] **T046** [P] Create NoteCard component at `docs/.vitepress/theme/components/NoteCard.vue` with props (item: folder or file, isCreateMode boolean)
- [ ] **T047** Add folder rendering to NoteCard (folder icon, name, last modified date)
  - **Depends**: T046
- [ ] **T048** Add file rendering to NoteCard (file icon, title, excerpt, tags, last modified date)
  - **Depends**: T046
- [ ] **T049** Add DraftBadge to NoteCard for private files (Create mode only)
  - **Depends**: T046, T039
- [ ] **T050** Add click navigation to NoteCard (folder → folder listing, file → note page)
  - **Depends**: T046
- [ ] **T051** Add conditional admin actions slot to NoteCard (edit/move/delete buttons, Create mode only)
  - **Depends**: T046

### NoteBrowser Component

- [ ] **T045** [P] Create NoteBrowser component at `docs/.vitepress/theme/components/NoteBrowser.vue` with props (items array, currentPath, isCreateMode)
- [ ] **T052** Add breadcrumb navigation to NoteBrowser showing current path hierarchy
  - **Depends**: T045
- [ ] **T053** Add grid layout to NoteBrowser with responsive columns
  - **Depends**: T045
- [ ] **T054** Add sorting to NoteBrowser (folders first, then by updated date DESC)
  - **Depends**: T045
- [ ] **T055** Add empty state to NoteBrowser when no items (e.g., "No notes in this folder")
  - **Depends**: T045
- [ ] **T056** Integrate NoteBrowser with NoteCard components
  - **Depends**: T045, T046
- [ ] **T057** Add NoteEditor dialog to NoteBrowser (Create mode only, triggered by "+" button)
  - **Depends**: T045, T029
- [ ] **T058** Add admin action handlers to NoteBrowser (edit, move, delete with confirmation)
  - **Depends**: T045, T017, T018, T019

---

## Data Loaders & Routes (T011-T014)

- [ ] **T011** [P] Create root notes data loader at `docs/notes.data.js` loading root folder items with conditional visibility (Show vs Create)
  - **Depends**: T004, T005, T008, T015
- [ ] **T012** [P] Create dynamic note/folder data loader at `docs/notes/[...path].data.js` for both note pages and folder listings
  - **Depends**: T004, T005, T006, T007, T008, T015
- [ ] **T013** [P] Create path generator at `docs/notes/[...path].paths.js` for SSG using `getAllPublicNotes()` and `extractUniqueFolders()`
  - **Depends**: T009, T010
- [ ] **T014** [P] Create markdown pages at `docs/notes/index.md` (root browser) and `docs/notes/[...path].md` (dynamic route template)

---

## VitePress Configuration (T059-T062)

- [ ] **T059** [P] Update VitePress config at `docs/.vitepress/config.js` to add `/notes/` route to nav menu
- [ ] **T060** [P] Register NoteBrowser, NoteCard, NotePage, NoteEditor, DraftBadge components in `docs/.vitepress/theme/index.js`
- [ ] **T061** [P] Add PrimeVue dependencies to VitePress theme config (Dialog, Button, Tag, Card, Chips, Select, Textarea, InputText, ConfirmDialog)
- [ ] **T062** [P] Add highlight.js to VitePress config for syntax highlighting in code blocks

---

## Styling & UI (T063-T066)

- [ ] **T063** [P] Add NoteBrowser CSS with grid layout, breadcrumb styles, folder/file icons
- [ ] **T064** [P] Add NoteCard CSS with hover effects, card styling, admin action button positioning
- [ ] **T065** [P] Add NotePage CSS with markdown content styles, breadcrumb styles, metadata layout
- [ ] **T066** [P] Add NoteEditor CSS with form layout, field spacing, dialog styles

---

## Testing (T067-T074)

### Unit Tests

- [ ] **T067** [P] Write unit tests for `validatePath()` function (valid/invalid path formats)
- [ ] **T068** [P] Write unit tests for `extractFolderItems()` function (folder/file separation, sorting)
- [ ] **T069** [P] Write unit tests for `extractUniqueFolders()` function (folder extraction from paths)
- [ ] **T070** [P] Write unit tests for `generateExcerpt()` function (markdown stripping, length limits)
- [ ] **T071** [P] Write unit tests for mutation functions (createNote, updateNote, deleteNote validation)

### E2E Tests

- [ ] **T072** [P] Write E2E test for browsing notes hierarchy (navigate folders, view notes)
- [ ] **T073** [P] Write E2E test for Create mode CRUD operations (create, edit, move, delete notes)
- [ ] **T074** [P] Write E2E test for Show mode visibility filtering (private notes return 404)

---

## Build & Deploy (T075-T078)

- [ ] **T075** Build static site with `npm run docs:build` and verify notes pages generated correctly
  - **Depends**: T011, T012, T013, T014, T059, T060
- [ ] **T076** Verify Show mode build excludes admin UI (grep for "floating-create-btn", "NoteEditor" in dist/)
  - **Depends**: T075
- [ ] **T077** Verify private notes excluded from production build (check dist/ for private note paths)
  - **Depends**: T075
- [ ] **T078** Deploy to production and verify notes browser works with public notes only
  - **Depends**: T075, T076, T077

---

## Task Dependencies (Graph)

```
Foundation:
T001 → T002
T003 → T004, T005, T006, T007, T008, T009, T010
T016 → T017, T018, T019, T020
T015 (standalone, required for Create mode)

User Story 3 (Note Pages):
T021 → T022, T023, T024, T025, T026
T027 (standalone)
T021 + T027 → T028

User Story 2 (Create Mode):
T029 → T030, T031, T032, T033, T034, T035, T036, T037, T038
T039 → T040, T041
T045 + T029 → T042
T046 + T029 → T043
T045 + T019 → T044

User Story 1 (Note Browser):
T046 → T047, T048, T049, T050, T051
T045 → T052, T053, T054, T055, T056, T057, T058
T046 + T039 → T049
T045 + T046 → T056
T045 + T029 → T057
T045 + T017 + T018 + T019 → T058

Data Loaders:
T004 + T005 + T008 + T015 → T011
T004 + T005 + T006 + T007 + T008 + T015 → T012
T009 + T010 → T013
T014 (standalone)

Build:
T011 + T012 + T013 + T014 + T059 + T060 → T075
T075 → T076, T077, T078
```

---

## Parallelizable Tasks (45 total)

**Can be worked on simultaneously**:

T001, T003, T015, T016, T021, T027, T029, T039, T045, T046, T011, T012, T013, T014, T059, T060, T061, T062, T063, T064, T065, T066, T067, T068, T069, T070, T071, T072, T073, T074

---

## Critical Path (Longest Sequential Chain)

```
T001 → T002 → T003 → T004 → T011 → T075 → T076 → T077 → T078
```

**Estimated Time**: 8 sequential tasks (if all parallelizable tasks run concurrently)

---

## Implementation Phases

### Phase 1: Foundation (T001-T020)

**Goal**: Database, queries, mutations ready

**Tasks**: T001-T020, T015

**Parallelizable**: T001, T003, T015, T016

**Estimated Time**: 4-6 hours

---

### Phase 2: Core Components (T021-T051)

**Goal**: NotePage, NoteCard, NoteBrowser, NoteEditor, DraftBadge components

**Tasks**: T021-T051

**Parallelizable**: T021, T027, T029, T039, T045, T046

**Estimated Time**: 8-10 hours

---

### Phase 3: Integration (T011-T014, T052-T058, T059-T062)

**Goal**: Data loaders, routing, admin UI integration

**Tasks**: T011-T014, T052-T058, T059-T062

**Parallelizable**: T011, T012, T013, T014, T059, T060, T061, T062

**Estimated Time**: 4-6 hours

---

### Phase 4: Styling (T063-T066)

**Goal**: CSS for all components

**Tasks**: T063-T066

**Parallelizable**: T063, T064, T065, T066

**Estimated Time**: 3-4 hours

---

### Phase 5: Testing & Deployment (T067-T078)

**Goal**: Tests pass, production build verified

**Tasks**: T067-T078

**Parallelizable**: T067-T074 (tests can run in parallel)

**Estimated Time**: 4-6 hours

---

## Total Estimated Time

**Sequential**: ~35-45 hours
**With Parallelization** (3-4 developers): ~15-20 hours

---

## Completion Criteria

- [ ] All 78 tasks completed
- [ ] Unit tests pass (Vitest)
- [ ] E2E tests pass (Playwright)
- [ ] Production build succeeds
- [ ] Admin UI not present in production build
- [ ] Private notes excluded from production paths
- [ ] Notes browser works on local dev (Create mode)
- [ ] Notes browser works on production (Show mode, public only)

---

**Status**: Tasks ready for implementation ✅
