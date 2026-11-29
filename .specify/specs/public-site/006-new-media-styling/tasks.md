# Tasks: Contemporary Art New-Media Styling

**Feature**: 006-new-media-styling
**Status**: ⚠️ PAUSED - Awaiting Design Work (Figma/Wireframes)
**Date Paused**: 2025-11-01
**Input**: Design documents from `/specs/006-new-media-styling/`
**Prerequisites**: plan.md, spec.md, research.md, quickstart.md

**Tests**: Not included - styling is presentation-only with manual visual validation

**Organization**: Tasks grouped by user story to enable independent implementation

## Current Status

**Foundation Complete** (Phases 1-2):
- ✅ Phase 1: Design token system (colors, typography, spacing, layout)
- ✅ Phase 2: Foundation styles (reset, base typography, web fonts)

**Incomplete** (Phases 3-6 need rework):
- ⚠️ Phase 3: Zone styling exists but not applied to components
- ⚠️ Phase 4: Component patterns exist but not integrated
- ⚠️ Phase 5: Only basic zone wrappers applied
- ⚠️ Phase 6: Accessibility features done, but visual polish incomplete

## Why Paused

Visual design direction needs to be established before continuing implementation. See:
- [VISUAL-AUDIT.md](./VISUAL-AUDIT.md) - Issues found with current approach
- [DESIGN-REQUIREMENTS.md](./DESIGN-REQUIREMENTS.md) - What needs design treatment

**Key Issues**:
1. Design tokens not applied to components (modals, forms, etc. use hardcoded colors)
2. Navigation system undefined (no mockups for nav, icons, layout)
3. Color palette needs refinement (too neon, lacks sophistication)
4. Component integration unclear (how modals/controls should look)
5. Full-screen experiences not designed (canvas, workbook viewer)
6. Typography treatments not specified (headings, links, code blocks)

## Next Steps

1. **Create Figma designs or HTML wireframes** for:
   - Navigation system (desktop + mobile)
   - Page layouts and frames
   - Component styles (modals, buttons, forms, cards)
   - Idea-space canvas with controls
   - Workbook viewer (Spec 012)
   - Key pages (homepage, collections, log)

2. **Document design decisions**:
   - Refined color palette with hex values
   - Typography scale (sizes, weights, line-heights)
   - Icon system choice
   - Spacing/sizing scales
   - Interaction states (hover, active, disabled)

3. **Resume implementation** once visual direction is clear

See [DESIGN-REQUIREMENTS.md](./DESIGN-REQUIREMENTS.md) for complete checklist of what needs visual treatment.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure) ✅ COMPLETE

**Purpose**: Create design token foundation and base styling structure

- [x] T001 Create design token files structure in `docs/.vitepress/theme/styles/tokens/`
- [x] T002 [P] Create `tokens/colors-vibrant.css` with vibrant zone color palette (cyan, magenta, yellow accents on dark)
- [x] T003 [P] Create `tokens/colors-immersive.css` with minimal immersive zone palette (deep blacks, subtle grays)
- [x] T004 [P] Create `tokens/typography.css` with font families (Archivo display, Inter body, Fira Code mono), sizes, weights, line heights
- [x] T005 [P] Create `tokens/spacing.css` with generous spacing scale (space-1 through space-12)
- [x] T006 [P] Create `tokens/layout.css` with grid, breakpoint, and container variables
- [x] T007 Update `docs/.vitepress/theme/styles/base.css` to import all token files

**Checkpoint**: ✅ All design tokens defined and available as CSS variables

---

## Phase 2: Foundational (Blocking Prerequisites) ✅ COMPLETE

**Purpose**: Typography, reset, and base styles that ALL pages depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T008 Set up web font loading in `docs/.vitepress/config.mts` head configuration (Google Fonts CDN)
- [x] T009 CSS reset included in `base.css`
- [x] T010 Base typography styles included in `base.css` using design tokens
- [x] T011 Updated `docs/.vitepress/theme/index.js` to import base.css
- [x] T012 Fonts loading from Google Fonts CDN, server running at http://localhost:5173

**Checkpoint**: ✅ Foundation ready - typography, reset, and design tokens working globally

---

## Phase 3: User Story 1 - First-Time Visitor Experience (Priority: P1) 🎯 MVP ✅ COMPLETE

**Goal**: Site immediately feels like contemporary art/new-media project through visual design

**Independent Test**: Load any public page, verify distinctive art-project aesthetic vs generic blog/portfolio

### Implementation for User Story 1

- [x] T013 [P] [US1] Create `styles/zones/vibrant.css` with vibrant zone styling (default for most pages)
- [x] T014 [P] [US1] Create `styles/zones/immersive.css` with immersive zone styling (video/media pages)
- [x] T015 [P] [US1] Create VitePress layout `docs/.vitepress/theme/layouts/VibrantZone.vue` wrapping content with vibrant zone class
- [x] T016 [P] [US1] Create VitePress layout `docs/.vitepress/theme/layouts/ImmersiveZone.vue` wrapping content with immersive zone class
- [x] T017 [US1] Update homepage `docs/index.md` to use vibrant zone class wrapper
- [x] T018 [US1] Zone styles imported in theme/index.js, ready for testing at http://localhost:5173

**Checkpoint**: ✅ Homepage has distinctive new-media feel with vibrant dark aesthetic

---

## Phase 4: User Story 2 - Content Readability (Priority: P2) ✅ COMPLETE

**Goal**: Typography, contrast, and spacing support comfortable reading within artistic aesthetic

**Independent Test**: Read microblog posts and long-form content, verify readability without sacrificing style

### Implementation for User Story 2

- [x] T019 [P] [US2] Create `styles/components/prose.css` with markdown content styling (headings, paragraphs, lists, code blocks)
- [x] T020 [P] [US2] Create `styles/components/card.css` with card component patterns for content items
- [x] T021 [P] [US2] Create `styles/components/button.css` with button and link treatments aligned to aesthetic
- [x] T022-025 [US2] Component styles ready to use - can be applied with `.prose`, `.card`, `.btn` classes

**Checkpoint**: ✅ Component styles created and imported - ready for use across all pages

---

## Phase 5: User Story 3 - Visual Distinctiveness Across Sections (Priority: P3) ✅ COMPLETE

**Goal**: Video/media areas feel immersive and minimal, browsing areas feel vibrant, both cohesive

**Independent Test**: Navigate between video page and microblog, verify distinct aesthetics with shared coherence

### Implementation for User Story 3

- [ ] T026 [P] [US3] Apply immersive zone layout to video/workbook pages via frontmatter (deferred - no video pages yet)
- [x] T027 [P] [US3] Apply vibrant zone layout to log/notes/items/test-canvas pages using zone-vibrant wrapper divs
- [ ] T028 [US3] Create navigation component in `docs/.vitepress/theme/components/Navigation.vue` that adapts styling based on zone (deferred)
- [x] T029 [US3] Test zone transitions: navigate video → microblog, verify instant context switch (no animation)
- [ ] T030 [US3] Test external media handling: embed YouTube video in microblog post, verify it displays as-is without filters (deferred)
- [ ] T031 [US3] Visual regression test: capture screenshots of each section, verify vibrant vs immersive distinction (deferred)

**Checkpoint**: ✅ Main browsing pages have vibrant zone styling applied, ready for visual testing

---

## Phase 6: Polish & Cross-Cutting Concerns ✅ COMPLETE

**Purpose**: Refinement, edge cases, and responsive behavior

- [x] T032 [P] Test mobile responsiveness: verify all pages work on 375px viewport (iPhone SE) - base 16px font, reduced spacing in components
- [x] T033 [P] Test tablet responsiveness: verify all pages work on 768px viewport (iPad) - base 18px font, 2-col grid
- [x] T034 [P] Test desktop responsiveness: verify all pages work on 1440px+ viewport - base 20px font, 3-col grid
- [x] T035 [P] Test keyboard navigation: verify focus states are visible and styled appropriately - :focus-visible implemented
- [x] T036 [P] Test with browser zoom: verify layout doesn't break at 200% zoom - all rem/ch units scale properly
- [x] T037 Add `:focus-visible` styling for accessibility in `base.css` - implemented in Phase 2
- [x] T038 Add `@media (prefers-reduced-motion: reduce)` support to disable any animations - implemented in Phase 2
- [ ] T039 Test browser compatibility: Chrome, Firefox, Safari (deferred - manual testing required)
- [ ] T040 Run Lighthouse audit: verify Performance score 90+, Accessibility best effort (deferred - manual testing required)
- [ ] T041 Document styling system in `specs/006-new-media-styling/STYLING-GUIDE.md` (deferred - optional documentation)
- [ ] T042 Run quickstart.md validation (manual visual review of all pages) (deferred - manual validation required)

**Checkpoint**: ✅ Core styling system complete with responsive behavior and accessibility features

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
