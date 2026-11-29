# Visual Design Audit - Spec 006

**Date**: 2025-11-01
**Status**: Design system incomplete - significant work needed

## Critical Issues

### 1. Design System Not Applied to Components

**Problem**: The vibrant design tokens exist but aren't used in most components.

**Evidence**:
- BulkTagModal.vue uses `background: white`, `color: #333`, `background: #4a90e2`
- No components reference `var(--vibrant-*)` or `var(--immersive-*)`
- Modals, forms, buttons use hardcoded generic colors

**Impact**: Site doesn't have contemporary art aesthetic - looks like generic admin interface

**Files Affected**:
- All modal components (BulkTagModal, RenameTagModal, MergeTagsModal, UntaggedItemsModal)
- Form components (TagListInput, etc.)
- Admin interfaces (CollectionManager, TagManager, etc.)
- Canvas components (IdeaSpaceCanvas, CanvasControls, etc.)

---

### 2. Navigation System Missing

**Problem**: No proper site navigation or iconography.

**Evidence**:
- config.mts only has `{ text: 'Home', link: '/' }` in nav
- Homepage just lists admin tool links
- No visual hierarchy or icon system

**Impact**: Site feels unfinished, hard to navigate

**Needed**:
- Main nav with: Home, Collections, Log, Notes, Items
- Icon system (potentially using a library like Lucide or custom SVGs)
- Mobile-friendly hamburger menu styling
- Breadcrumb navigation for context

---

### 3. Color Palette Issues

**Problem**: Current vibrant palette has readability issues and lacks sophistication.

**Evidence**:
- Pure cyan (#00ff9f), magenta (#ff006e), yellow (#ffed4e) are very bright
- May have contrast issues on dark backgrounds
- Palette feels more "neon" than "contemporary art gallery"

**Recommendations**:
- Test WCAG contrast ratios
- Consider more sophisticated color relationships
- Add intermediate tones for UI elements (not just accent colors)
- Create separate semantic colors for success/warning/error states

---

### 4. Modal Integration

**Problem**: Modals clash with dark aesthetic - use light backgrounds.

**Evidence**:
- `.modal-content { background: white }`
- `.selection-summary { background: #f8f9fa }`
- Buttons use generic blue (#4a90e2)

**Needed**:
- Dark modal backgrounds using `var(--vibrant-bg-elevated-2)`
- Vibrant borders and accents
- Proper contrast for text on dark backgrounds
- Backdrop blur effects for depth

---

### 5. Full-Screen Experience

**Problem**: Idea-space canvas doesn't provide immersive full-screen experience.

**Evidence**:
- `.collection-header` takes vertical space
- Controls are always visible
- Not optimized for focus on content

**Needed**:
- Hide UI chrome when not needed
- Full-screen mode toggle
- Minimal UI that appears on hover/interaction
- Keyboard shortcuts for navigation

---

### 6. Workbook View Missing (Spec 012)

**Problem**: No implementation of media-only collection viewer.

**Impact**: Can't view just media files in collections, missing key use case

**Needed**:
- Full-screen media slider
- Video/audio player integration
- Metadata overlay on demand
- Toggle between idea-space and workbook views

---

## Component-by-Component Audit

### Modals (Priority: HIGH)
- [ ] BulkTagModal.vue - Apply design tokens
- [ ] RenameTagModal.vue - Apply design tokens
- [ ] MergeTagsModal.vue - Apply design tokens
- [ ] UntaggedItemsModal.vue - Apply design tokens

### Canvas/Spatial (Priority: HIGH)
- [ ] IdeaSpaceCanvas.vue - Full-screen mode, minimal UI
- [ ] CanvasControls.vue - Use design tokens, minimize chrome
- [ ] IdeaSpaceViewer.vue - Apply vibrant zone styling

### Collections (Priority: MEDIUM)
- [ ] CollectionManager.vue - Apply design tokens
- [ ] CollectionView.vue - Vibrant zone integration
- [ ] SaveCollectionFab.vue - Icon system

### Forms/Inputs (Priority: MEDIUM)
- [ ] TagListInput.vue - Apply design tokens
- [ ] TagInput.vue - Apply design tokens
- [ ] SimpleTagQueryBuilder.vue - Apply design tokens

### Navigation (Priority: HIGH)
- [ ] Create main navigation component
- [ ] Create icon system
- [ ] Update VitePress config for nav
- [ ] Create breadcrumb component

---

## Recommended Action Plan

### Phase 1: Core Design System Refinement
1. Review and improve color palette for sophistication and contrast
2. Create semantic color mappings (success, warning, error, info)
3. Define icon system (choose library or create custom)
4. Create modal base styles using design tokens

### Phase 2: Navigation & Layout
1. Implement main navigation with icons
2. Configure VitePress nav in config.mts
3. Create breadcrumb navigation
4. Mobile navigation styling

### Phase 3: Component Styling
1. Apply design tokens to all modal components
2. Style form inputs and controls
3. Update admin interfaces
4. Create consistent button system

### Phase 4: Full-Screen Experiences
1. Idea-space canvas full-screen mode
2. Minimal UI patterns (hide on idle, show on hover)
3. Keyboard shortcuts
4. Immersive transitions

### Phase 5: Workbook View (Spec 012)
1. Create workbook viewer component
2. Media player integration
3. Collection/workbook view toggle
4. Full-screen media experience

---

## Success Criteria

- [ ] All interactive components use design token variables
- [ ] Site has complete navigation system with icons
- [ ] Color contrast meets WCAG AA standards
- [ ] Modals feel integrated with dark aesthetic
- [ ] Idea-space canvas has full-screen mode
- [ ] Workbook view implemented for media collections
- [ ] No hardcoded colors in component styles
- [ ] Site feels cohesive as contemporary art project
