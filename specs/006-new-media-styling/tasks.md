# Tasks: Contemporary Art New-Media Styling

**Feature**: 006-new-media-styling  
**Input**: Design documents from `/specs/006-new-media-styling/`  
**Prerequisites**: plan.md, spec.md, research.md, quickstart.md

**Tests**: Not included - styling is presentation-only with manual visual validation

**Organization**: Tasks grouped by user story to enable independent implementation

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create design token foundation and base styling structure

- [ ] T001 Create design token files structure in `docs/.vitepress/theme/styles/tokens/`
- [ ] T002 [P] Create `tokens/colors-vibrant.css` with vibrant zone color palette (cyan, magenta, yellow accents on dark)
- [ ] T003 [P] Create `tokens/colors-immersive.css` with minimal immersive zone palette (deep blacks, subtle grays)
- [ ] T004 [P] Create `tokens/typography.css` with font families (Archivo display, Inter body, Fira Code mono), sizes, weights, line heights
- [ ] T005 [P] Create `tokens/spacing.css` with generous spacing scale (space-1 through space-12)
- [ ] T006 [P] Create `tokens/layout.css` with grid, breakpoint, and container variables
- [ ] T007 Update `docs/.vitepress/theme/styles/base.css` to import all token files

**Checkpoint**: All design tokens defined and available as CSS variables

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Typography, reset, and base styles that ALL pages depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T008 Set up web font loading in `docs/.vitepress/config.mts` head configuration (Google Fonts CDN or self-hosted)
- [ ] T009 Create `docs/.vitepress/theme/styles/01-foundation/reset.css` with comprehensive CSS reset
- [ ] T010 Create `docs/.vitepress/theme/styles/01-foundation/typography.css` with base typography styles using design tokens
- [ ] T011 Update `docs/.vitepress/theme/index.ts` to import foundation styles
- [ ] T012 Test font loading and base typography renders correctly across browsers

**Checkpoint**: Foundation ready - typography, reset, and design tokens working globally

---

## Phase 3: User Story 1 - First-Time Visitor Experience (Priority: P1) 🎯 MVP

**Goal**: Site immediately feels like contemporary art/new-media project through visual design

**Independent Test**: Load any public page, verify distinctive art-project aesthetic vs generic blog/portfolio

### Implementation for User Story 1

- [ ] T013 [P] [US1] Create `styles/zones/vibrant.css` with vibrant zone styling (default for most pages)
- [ ] T014 [P] [US1] Create `styles/zones/immersive.css` with immersive zone styling (video/media pages)
- [ ] T015 [P] [US1] Create VitePress layout `docs/.vitepress/theme/layouts/VibrantZone.vue` wrapping content with vibrant zone class
- [ ] T016 [P] [US1] Create VitePress layout `docs/.vitepress/theme/layouts/ImmersiveZone.vue` wrapping content with immersive zone class
- [ ] T017 [US1] Update homepage `docs/index.md` frontmatter to use vibrant zone layout
- [ ] T018 [US1] Test homepage renders with correct vibrant dark aesthetic (cyan/magenta/yellow accents)

**Checkpoint**: Homepage has distinctive new-media feel, immediately recognizable as art project

---

## Phase 4: User Story 2 - Content Readability (Priority: P2)

**Goal**: Typography, contrast, and spacing support comfortable reading within artistic aesthetic

**Independent Test**: Read microblog posts and long-form content, verify readability without sacrificing style

### Implementation for User Story 2

- [ ] T019 [P] [US2] Create `styles/04-components/prose.css` with markdown content styling (headings, paragraphs, lists, code blocks)
- [ ] T020 [P] [US2] Create `styles/04-components/cards.css` with card component patterns for content items
- [ ] T021 [P] [US2] Create `styles/04-components/buttons.css` with button and link treatments aligned to aesthetic
- [ ] T022 [US2] Update existing log/microblog pages to use prose styling (wrap content in `.prose` class)
- [ ] T023 [US2] Update existing notes pages to use prose styling
- [ ] T024 [US2] Test readability: verify contrast ratios meet minimum 4.5:1 for body text, test with long-form content
- [ ] T025 [US2] Test responsive behavior: verify typography scales appropriately on mobile/tablet/desktop

**Checkpoint**: All text content is readable and scannable while maintaining art-project aesthetic

---

## Phase 5: User Story 3 - Visual Distinctiveness Across Sections (Priority: P3)

**Goal**: Video/media areas feel immersive and minimal, browsing areas feel vibrant, both cohesive

**Independent Test**: Navigate between video page and microblog, verify distinct aesthetics with shared coherence

### Implementation for User Story 3

- [ ] T026 [P] [US3] Apply immersive zone layout to video/workbook pages via frontmatter
- [ ] T027 [P] [US3] Apply vibrant zone layout to log/notes/pins pages via frontmatter  
- [ ] T028 [US3] Create navigation component in `docs/.vitepress/theme/components/Navigation.vue` that adapts styling based on zone
- [ ] T029 [US3] Test zone transitions: navigate video → microblog, verify instant context switch (no animation)
- [ ] T030 [US3] Test external media handling: embed YouTube video in microblog post, verify it displays as-is without filters
- [ ] T031 [US3] Visual regression test: capture screenshots of each section, verify vibrant vs immersive distinction

**Checkpoint**: All sections have distinct but cohesive aesthetics, immersive vs vibrant contexts clear

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Refinement, edge cases, and responsive behavior

- [ ] T032 [P] Test mobile responsiveness: verify all pages work on 375px viewport (iPhone SE)
- [ ] T033 [P] Test tablet responsiveness: verify all pages work on 768px viewport (iPad)
- [ ] T034 [P] Test desktop responsiveness: verify all pages work on 1440px+ viewport
- [ ] T035 [P] Test keyboard navigation: verify focus states are visible and styled appropriately
- [ ] T036 [P] Test with browser zoom: verify layout doesn't break at 200% zoom
- [ ] T037 Add `:focus-visible` styling for accessibility in `base.css`
- [ ] T038 Add `@media (prefers-reduced-motion: reduce)` support to disable any animations
- [ ] T039 Test browser compatibility: Chrome, Firefox, Safari
- [ ] T040 Run Lighthouse audit: verify Performance score 90+, Accessibility best effort
- [ ] T041 Document styling system in `specs/006-new-media-styling/STYLING-GUIDE.md`
- [ ] T042 Run quickstart.md validation (manual visual review of all pages)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - create token files immediately
- **Foundational (Phase 2)**: Depends on Setup - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - Can proceed in priority order: US1 → US2 → US3
  - US1 and US2 can partially overlap (different files)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - Creates zone styling foundation
- **User Story 2 (P2)**: Can start after Foundational - Applies styling to content components
- **User Story 3 (P3)**: Depends on US1 zones existing - Applies zones to specific pages

### Within Each User Story

- Zone CSS files can be created in parallel
- Layout components can be created in parallel
- Page updates depend on layouts and CSS existing
- Testing comes after implementation

### Parallel Opportunities

- All Setup token files (T002-T006) can run in parallel
- Zone CSS files (T013-T014) can run in parallel
- Zone layout components (T015-T016) can run in parallel
- Component CSS files in US2 (T019-T021) can run in parallel
- Final polish tasks (T032-T041) can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch zone styling together:
Task: "Create styles/zones/vibrant.css with vibrant zone styling"
Task: "Create styles/zones/immersive.css with immersive zone styling"

# Launch layout components together:
Task: "Create VitePress layout VibrantZone.vue"
Task: "Create VitePress layout ImmersiveZone.vue"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (design tokens)
2. Complete Phase 2: Foundational (typography, reset, base styles)
3. Complete Phase 3: User Story 1 (zone styling + homepage)
4. **STOP and VALIDATE**: Does homepage feel like art project?
5. Deploy/demo homepage if satisfied

### Incremental Delivery

1. Complete Setup + Foundational → Design system ready
2. Add User Story 1 → Test homepage → Deploy (MVP with art-project feel!)
3. Add User Story 2 → Test content readability → Deploy (readable + artistic)
4. Add User Story 3 → Test section distinctiveness → Deploy (complete experience)

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (zone styling)
   - Developer B: User Story 2 (component styling)
   - Developer C: Can start User Story 3 after US1 zones exist
3. Stories integrate naturally through CSS cascade

---

## Notes

- All styling is CSS-only, no JavaScript required
- Manual visual validation replaces automated tests for aesthetic evaluation
- Zone styling applied via VitePress layout frontmatter
- Design tokens enable consistent aesthetic across entire site
- [P] tasks = different CSS files, can work simultaneously
- Responsive behavior built into each component
- Accessibility: best effort (contrast, focus states) without formal WCAG compliance
- External media displays as-is per FR-005a (no filters or overlays)
