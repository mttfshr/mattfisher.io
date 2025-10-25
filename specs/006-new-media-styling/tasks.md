# Tasks: Contemporary Art New-Media Styling

**Feature ID**: 006
**Feature Name**: New-Media Styling
**Status**: Ready for Implementation
**Created**: 2025-10-25
**Last Updated**: 2025-10-25

---

## Task Summary

**Total Tasks**: 42
**Parallelizable**: 28 (67%)
**User Stories**: 3

**Organization**:
- **Phase 1**: Setup & Foundation (T001-T012)
- **Phase 2**: User Story 1 - First-Time Visitor Experience (T013-T024) [P1]
- **Phase 3**: User Story 2 - Content Readability (T025-T033) [P2]
- **Phase 4**: User Story 3 - Visual Distinctiveness (T034-T039) [P3]
- **Phase 5**: Polish & Cross-Cutting (T040-T042)

---

## Legend

- `[P]`: Parallelizable (no dependencies, can run concurrently)
- `[US1]`, `[US2]`, `[US3]`: User Story identifier
- File paths are absolute from repo root

---

## Phase 1: Setup & Foundation (T001-T012)

**Goal**: Establish design system infrastructure and design tokens

### Directory Structure

- [ ] **T001** [P] Create directory structure at `docs/.vitepress/theme/styles/` with subdirectories: `tokens/`, `zones/`, `components/`
- [ ] **T002** [P] Create directory `docs/.vitepress/theme/styles/tokens/` for design token CSS files
- [ ] **T003** [P] Create directory `docs/.vitepress/theme/styles/zones/` for zone-specific styling
- [ ] **T004** [P] Create directory `docs/.vitepress/theme/styles/components/` for component patterns

### Design Tokens

- [ ] **T005** [P] Create `docs/.vitepress/theme/styles/tokens/colors-vibrant.css` with vibrant zone color palette (cyan #00ff9f, magenta #ff006e, yellow #ffed4e, dark backgrounds)
- [ ] **T006** [P] Create `docs/.vitepress/theme/styles/tokens/colors-immersive.css` with immersive zone color palette (pure black #000000, soft white #e0e0e0, minimal grays)
- [ ] **T007** [P] Create `docs/.vitepress/theme/styles/tokens/typography.css` with font families (Archivo display, Inter body, Fira Code mono) and size scale (Perfect Fourth ratio: 0.75rem to 4.209rem)
- [ ] **T008** [P] Create `docs/.vitepress/theme/styles/tokens/spacing.css` with spacing scale (16px base unit: 4px to 128px) and semantic spacing variables
- [ ] **T009** [P] Create `docs/.vitepress/theme/styles/tokens/layout.css` with width constraints (prose: 65ch, narrow: 45rem, medium: 60rem, wide: 80rem), border radius, shadows, z-index, transitions

### Base Styles

- [ ] **T010** Create `docs/.vitepress/theme/styles/base.css` with CSS reset, base typography (font smoothing, responsive font sizing 16px→18px→20px), focus states, and reduced motion support
  - **Depends**: T005, T006, T007, T008, T009

### Web Fonts

- [ ] **T011** [P] Add web font loading to `docs/.vitepress/config.js` head configuration with Google Fonts preconnect and font stylesheet link for Archivo, Inter, and Fira Code with `font-display: swap`

### Theme Registration

- [ ] **T012** Update `docs/.vitepress/theme/index.js` to import base.css and extend DefaultTheme
  - **Depends**: T010

---

## Phase 2: User Story 1 - First-Time Visitor Experience (P1)

**Goal**: Establish immediate contemporary art/new-media visual identity

**Independent Test**: Load homepage and verify distinctive artistic aesthetic (typography, electric colors, generous spacing) clearly signals "art project" not "corporate blog"

### Typography & Layout Foundation

- [ ] **T013** [P] [US1] Create `docs/.vitepress/theme/styles/components/typography.css` with prose component styles (headings h1-h3 with Archivo font, paragraph styling, link colors cyan→magenta hover, inline code with vibrant background, code blocks with cyan border)
- [ ] **T014** [P] [US1] Create `docs/.vitepress/theme/styles/components/navigation.css` with primary nav styling (logo with Archivo font, nav links with hover states, breadcrumbs with separators)

### Vibrant Zone Styling

- [ ] **T015** [P] [US1] Create `docs/.vitepress/theme/styles/zones/vibrant.css` with vibrant zone base styles (dark background #0a0a0f, electric accent colors, high contrast borders)
- [ ] **T016** [US1] Update `docs/.vitepress/theme/index.js` to import vibrant.css
  - **Depends**: T015

### Card Component Pattern

- [ ] **T017** [P] [US1] Create `docs/.vitepress/theme/styles/components/cards.css` with card component styles (elevated background, transparent border, border-radius 0.5rem, hover transform translateY(-2px), cyan border on hover, title with Archivo font, excerpt with Inter font, meta text styling, tag chips)

### Homepage Styling

- [ ] **T018** [US1] Create or update `docs/index.md` frontmatter to specify vibrant zone layout
  - **Depends**: T015, T016
- [ ] **T019** [US1] Apply typography component styles to homepage content
  - **Depends**: T013, T018
- [ ] **T020** [US1] Apply navigation component styles to site header
  - **Depends**: T014

### Visual Testing

- [ ] **T021** [US1] Test homepage in Chrome, Firefox, Safari to verify Archivo headings, Inter body text, Fira Code for code blocks render correctly
  - **Depends**: T018, T019, T020
- [ ] **T022** [US1] Verify electric color palette (cyan, magenta, yellow) appears on homepage with high contrast against dark background
  - **Depends**: T018, T019, T020
- [ ] **T023** [US1] Verify generous spacing (3rem+ margins) creates art-gallery feel on homepage
  - **Depends**: T018, T019, T020
- [ ] **T024** [US1] Verify homepage clearly distinguishable from standard blog/portfolio sites through distinctive visual choices
  - **Depends**: T021, T022, T023

---

## Phase 3: User Story 2 - Content Readability (P2)

**Goal**: Ensure artistic styling enhances (not hinders) content consumption

**Independent Test**: Read microblog/log entry and note content with varying lengths (100-2000 words) and confirm typography, contrast, spacing support comfortable reading

### Content Page Styling

- [ ] **T025** [P] [US2] Update `docs/log/index.md` (microblog) to use vibrant zone layout
- [ ] **T026** [P] [US2] Update `docs/notes/index.md` (notes browser) to use vibrant zone layout

### LogEntryCard Styling

- [ ] **T027** [US2] Update `docs/.vitepress/theme/components/LogEntryCard.vue` to use card component pattern from cards.css (replace existing styles with design system tokens)
  - **Depends**: T017

### NoteCard Styling

- [ ] **T028** [US2] Update `docs/.vitepress/theme/components/NoteCard.vue` to use card component pattern from cards.css (replace existing styles with design system tokens)
  - **Depends**: T017

### Prose Content Styling

- [ ] **T029** [US2] Apply prose component styles to LogEntryPage.vue markdown rendering
  - **Depends**: T013
- [ ] **T030** [US2] Apply prose component styles to NotePage.vue markdown rendering
  - **Depends**: T013

### Readability Testing

- [ ] **T031** [US2] Test reading short content (100-300 words) on microblog page and verify font size (1rem base), line height (1.6), and color contrast support easy reading
  - **Depends**: T025, T027, T029
- [ ] **T032** [US2] Test reading long-form content (1000-2000 words) on note page and verify prose max-width (65ch) and line spacing prevent eye strain
  - **Depends**: T026, T028, T030
- [ ] **T033** [US2] Test scanning multiple cards in grid layout and verify visual hierarchy (title prominence, excerpt readability, meta text subtlety)
  - **Depends**: T027, T028

---

## Phase 4: User Story 3 - Visual Distinctiveness (P3)

**Goal**: Create distinct zone aesthetics (vibrant vs immersive) while maintaining cohesion

**Independent Test**: Navigate from video page to microblog and verify immersive zone (black background, minimal UI) feels distinct from vibrant zone (electric colors, energetic) yet both recognizably part of same artistic vision

### Immersive Zone Styling

- [ ] **T034** [P] [US3] Create `docs/.vitepress/theme/styles/zones/immersive.css` with immersive zone base styles (pure black background #000000, minimal UI chrome, subtle borders #1a1a1a, no shadows)
- [ ] **T035** [US3] Update `docs/.vitepress/theme/index.js` to import immersive.css
  - **Depends**: T034

### Video/Media Page Styling

- [ ] **T036** [US3] Create or update video presentation page template to use immersive zone layout
  - **Depends**: T034, T035
- [ ] **T037** [US3] Apply immersive styling to video container (centered, max-width 80rem, minimal metadata display with muted text #808080)
  - **Depends**: T036

### Zone Transition Testing

- [ ] **T038** [US3] Test navigation from vibrant zone page (/log/) to immersive zone page (/videos/) and verify instant context switch (no animated transition, immediate aesthetic shift)
  - **Depends**: T025, T036
- [ ] **T039** [US3] Verify both zones feel part of same artistic project (typography consistency: Archivo headings across zones, shared new-media aesthetic) while having distinct visual intensity
  - **Depends**: T038

---

## Phase 5: Polish & Cross-Cutting Concerns (T040-T042)

**Goal**: Responsive design, accessibility, and performance optimization

### Responsive Design

- [ ] **T040** Add responsive breakpoints to base.css (mobile: 640px, tablet: 768px, desktop: 1024px) and test typography scaling (16px mobile → 18px tablet → 20px desktop) and grid layouts (1 col → 2 col → 3 col)
  - **Depends**: T010

### Accessibility Audit

- [ ] **T041** Run Lighthouse accessibility audit on homepage, microblog, and video pages and verify WCAG AA contrast ratios (cyan #00ff9f on dark: 8.5:1, white on dark: 18:1) and focus states visible
  - **Depends**: T024, T033, T039

### Performance Optimization

- [ ] **T042** Verify web fonts load with `font-display: swap` (no FOIT), CSS bundle size under 50KB compressed, and Lighthouse Performance score 90+ with page load under 3 seconds
  - **Depends**: T011, T012, T041

---

## Task Dependencies (Graph)

```
Setup Phase:
T001, T002, T003, T004 → (parallel directory creation)
T005, T006, T007, T008, T009 → (parallel token creation)
T005, T006, T007, T008, T009 → T010 (base.css needs all tokens)
T010 → T012 (theme registration needs base.css)
T011 (parallel, independent web font loading)

User Story 1:
T013, T014 → (parallel component CSS creation)
T015 → T016 (vibrant zone registration)
T017 (parallel card component)
T015, T016 → T018 (homepage needs vibrant zone)
T013, T018 → T019 (typography styles need component CSS)
T014 → T020 (navigation styles need component CSS)
T018, T019, T020 → T021, T022, T023 (testing depends on all styles applied)
T021, T022, T023 → T024 (final test depends on all prior tests)

User Story 2:
T025, T026 → (parallel layout updates)
T017 → T027, T028 (card updates need card component)
T013 → T029, T030 (prose styling needs typography component)
T025, T027, T029 → T031 (short content test)
T026, T028, T030 → T032 (long content test)
T027, T028 → T033 (scanning test)

User Story 3:
T034 → T035 (immersive zone registration)
T034, T035 → T036 (video template needs immersive zone)
T036 → T037 (video styling needs template)
T025, T036 → T038 (zone transition test)
T038 → T039 (cohesion test)

Polish Phase:
T010 → T040 (responsive needs base.css)
T024, T033, T039 → T041 (accessibility audit after all UX complete)
T011, T012, T041 → T042 (performance optimization last)
```

---

## Parallel Execution Opportunities

### Phase 1 (Setup) - 9 parallel tasks:
- T001, T002, T003, T004 (directories)
- T005, T006, T007, T008, T009 (design tokens)
- T011 (web fonts)

### Phase 2 (US1) - 3 parallel tasks:
- T013, T014, T017 (component CSS files)

### Phase 3 (US2) - 2 parallel tasks:
- T025, T026 (layout updates)

### Phase 4 (US3) - 1 parallel task:
- T034 (immersive zone CSS)

**Total Parallelizable**: 28 tasks (67%)

---

## Implementation Strategy

### MVP Scope (User Story 1 Only)

**Minimum Viable Product**: Complete Phase 1 + Phase 2 (T001-T024)

**Deliverable**: Homepage with distinctive contemporary art aesthetic
- Electric color palette (cyan, magenta, yellow)
- Experimental typography (Archivo, Inter, Fira Code)
- Generous art-gallery spacing
- Dark-first aesthetic

**Test**: Load homepage and verify immediate recognition as art project site

### Incremental Delivery

**Phase 1**: Foundation (T001-T012) → ~2-3 hours
- Design tokens established
- Web fonts loaded
- Base styles applied

**Phase 2**: Visual Identity (T013-T024) → ~3-4 hours
- Homepage styled with new-media aesthetic
- Navigation and typography components
- Visual testing complete

**Phase 3**: Content Styling (T025-T033) → ~2-3 hours
- Microblog and notes styled
- Prose content readable
- Card components updated

**Phase 4**: Zone Differentiation (T034-T039) → ~2-3 hours
- Immersive zone for videos
- Zone transition tested
- Cohesion verified

**Phase 5**: Polish (T040-T042) → ~1-2 hours
- Responsive design
- Accessibility audit
- Performance optimization

**Total Estimated Time**: 10-15 hours

---

## Completion Criteria

**Phase 1 (Setup)**:
- [ ] All design token files created with correct CSS variables
- [ ] Base styles applied globally
- [ ] Web fonts loading with `font-display: swap`
- [ ] Theme registered in VitePress

**Phase 2 (US1 - Visual Identity)**:
- [ ] Homepage displays electric color palette (cyan, magenta, yellow)
- [ ] Typography uses Archivo (headings), Inter (body), Fira Code (code)
- [ ] Spacing creates art-gallery feel (generous margins)
- [ ] Site clearly distinguishable from standard blog/portfolio

**Phase 3 (US2 - Content Readability)**:
- [ ] Microblog posts readable with artistic styling
- [ ] Notes content readable with artistic styling
- [ ] Prose max-width prevents eye strain
- [ ] Visual hierarchy clear in card layouts

**Phase 4 (US3 - Visual Distinctiveness)**:
- [ ] Vibrant zone (microblog, notes) has electric colors
- [ ] Immersive zone (videos) has minimal black aesthetic
- [ ] Zone transitions instant (no animation)
- [ ] Both zones recognizably part of same artistic project

**Phase 5 (Polish)**:
- [ ] Responsive breakpoints work (mobile, tablet, desktop)
- [ ] WCAG AA contrast ratios met
- [ ] Lighthouse Performance 90+
- [ ] Page load under 3 seconds

---

**Status**: Tasks ready for implementation ✅

**Next Step**: Run `/speckit.implement 006` to begin execution
