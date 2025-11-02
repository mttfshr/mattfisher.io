# Design Requirements - Visual Treatments Needed

**Status**: Paused pending design work (Figma/wireframes)
**Created**: 2025-11-01

## Purpose

This document outlines the visual components and patterns that need design treatment before implementation can continue. Use this as a checklist for creating Figma designs or HTML wireframes.

---

## 1. Navigation System

**Contexts**:
- Global site navigation (persistent across pages)
- Mobile navigation (hamburger/drawer)
- Breadcrumb navigation (contextual location)

**Design Decisions Needed**:
- [ ] Navigation placement (top bar, side rail, floating?)
- [ ] Navigation items (which pages, hierarchy)
- [ ] Icon system (which library? custom SVGs? style?)
- [ ] Mobile behavior (hamburger menu, bottom nav, slide-out drawer?)
- [ ] Active state indicators
- [ ] Hover/interaction states
- [ ] Typography treatment (all caps, mixed case, sizing)
- [ ] Background treatment (transparent, solid, blur?)

**Key Questions**:
- Should navigation be minimal/hidden by default?
- Does it change between zones (vibrant vs immersive)?
- How does it work in full-screen modes?

---

## 2. Page Frame / Layout System

**Contexts**:
- Standard content pages (log, notes, collections index)
- Full-screen experiences (canvas, workbook viewer)
- Admin/management interfaces

**Design Decisions Needed**:
- [ ] Max content width
- [ ] Sidebar placement and behavior
- [ ] Header/footer treatment
- [ ] Margin/padding scale
- [ ] Background treatments (solid, gradient, texture?)
- [ ] Container styles (cards, sections, dividers)
- [ ] Scroll behavior (smooth scroll, snap points?)

**Key Questions**:
- Do different content types need different frames?
- How do we transition between framed and full-screen?

---

## 3. Controls & Interactive Elements

**Component Types**:
- Buttons (primary, secondary, tertiary, icon-only)
- Form inputs (text, select, checkbox, radio)
- Toggles and switches
- FABs (floating action buttons)
- Toolbar/control panels
- Sliders and range controls

**Design Decisions Needed**:
- [ ] Button styles (filled, outlined, ghost, icon)
- [ ] Button sizing scale (small, medium, large)
- [ ] Icon-only button treatment
- [ ] Input field styling (borders, backgrounds, focus states)
- [ ] Dropdown/select styling
- [ ] Toggle/switch design
- [ ] FAB placement and style
- [ ] Control panel layout (toolbar, sidebar, floating?)
- [ ] Hover states
- [ ] Active/pressed states
- [ ] Disabled states
- [ ] Loading states

**Key Questions**:
- Should controls be vibrant (colorful) or subtle?
- When should controls be visible vs. hidden until needed?

---

## 4. Idea-Space Explorer

**Visual Elements**:
- Canvas background
- Item thumbnails
- Selection indicators
- Search results highlighting
- Zoom/pan controls
- Collection header/info
- Bulk action controls
- Metadata displays

**Design Decisions Needed**:
- [ ] Thumbnail size options
- [ ] Thumbnail card design (border, shadow, corners, hover)
- [ ] Thumbnail content (image, title, metadata visible?)
- [ ] Selection state (checkmark, border, overlay, glow?)
- [ ] Multi-select visual feedback
- [ ] Search result highlighting
- [ ] Canvas grid/guides (visible or hidden?)
- [ ] Zoom control placement and style
- [ ] Pan/navigation affordances
- [ ] Collection info display (always visible, collapsible, overlay?)
- [ ] Keyboard shortcut hints
- [ ] Full-screen mode vs. framed mode

**Key Questions**:
- How minimal should the canvas be?
- What shows on hover vs. always visible?
- How do we indicate item types (pins vs. log entries vs. notes)?

---

## 5. Workbook View (Spec 012)

**Visual Elements**:
- Media viewer (full-screen)
- Video/audio player controls
- Image display
- Navigation arrows (prev/next)
- Metadata overlay
- View switcher (canvas ↔ workbook)
- Progress indicators

**Design Decisions Needed**:
- [ ] Player control placement (bottom, sides, floating?)
- [ ] Player control style (custom or native browser?)
- [ ] Navigation arrow design and placement
- [ ] Metadata overlay design (always visible, on-demand, slide-in?)
- [ ] View switcher design (toggle, tabs, icon buttons?)
- [ ] Progress/position indicator (dots, bar, numbers?)
- [ ] Background treatment (pure black, blurred content?)
- [ ] Text overlay contrast treatment
- [ ] Gesture/keyboard navigation

**Key Questions**:
- How minimal? (only show controls on hover/interaction?)
- Should metadata be prominent or minimal?
- Auto-advance or manual navigation?

---

## 6. Modal Components

**Modal Types**:
- Bulk tag editor
- Rename/merge tag dialogs
- Collection creation/edit
- Confirmation dialogs
- Settings panels

**Design Decisions Needed**:
- [ ] Modal backdrop (blur, darken, vibrant overlay?)
- [ ] Modal container (centered, slide-in, full-screen?)
- [ ] Modal background color/treatment
- [ ] Modal border/shadow/glow
- [ ] Header design (title, close button placement)
- [ ] Content area styling
- [ ] Footer/action button layout
- [ ] Backdrop dismiss behavior
- [ ] Animation/transition style
- [ ] Max width constraints

**Key Questions**:
- Should modals feel vibrant or immersive?
- How do they relate to the underlying content?

---

## 7. Typography System

**Text Types**:
- Display headings (H1, H2)
- Body text (paragraphs, lists)
- Labels and UI text
- Code/monospace
- Metadata/secondary text
- Links

**Design Decisions Needed**:
- [ ] Heading hierarchy (sizes, weights, spacing)
- [ ] Heading decorative elements (underlines, accents, icons?)
- [ ] Body text line length and leading
- [ ] Link styling (underline, color, hover effects)
- [ ] Code block design (background, borders, syntax highlighting?)
- [ ] Inline code styling
- [ ] Metadata text treatment (size, color, weight)
- [ ] Text colors for different contexts (vibrant, immersive, elevated surfaces)
- [ ] Letter spacing adjustments
- [ ] Text shadows or effects?

**Key Questions**:
- How expressive should typography be?
- Different treatments for vibrant vs. immersive zones?

---

## 8. Color Palette Refinement

**Current Issues**:
- Pure cyan/magenta/yellow feels too neon
- Missing intermediate tones for UI elements
- Needs better contrast for readability
- No semantic colors (success, warning, error)

**Design Decisions Needed**:
- [ ] Refined accent colors (less saturated? different hues?)
- [ ] UI element colors (borders, dividers, backgrounds)
- [ ] Semantic colors (success, warning, error, info)
- [ ] Text colors (primary, secondary, disabled, link, link-hover)
- [ ] Surface colors (base, elevated-1, elevated-2, elevated-3)
- [ ] Contrast ratios verified (WCAG AA minimum)
- [ ] Vibrant zone palette complete
- [ ] Immersive zone palette complete
- [ ] Tag/label color system

**Key Questions**:
- What mood should the colors evoke? (energetic, sophisticated, minimal?)
- How much color vs. grayscale in the UI?

---

## 9. Cards & Content Containers

**Card Types**:
- Collection cards (grid/list view)
- Item cards (gallery view)
- Log entry cards
- Note cards
- Preview cards

**Design Decisions Needed**:
- [ ] Card background treatment
- [ ] Border style (solid, none, gradient?)
- [ ] Corner radius
- [ ] Shadow/elevation
- [ ] Hover effects (lift, glow, border change?)
- [ ] Card header design
- [ ] Card footer design
- [ ] Image/media treatment in cards
- [ ] Tag display in cards
- [ ] Metadata layout in cards
- [ ] Grid spacing and sizing

**Key Questions**:
- Should cards feel like physical objects or integrated into background?
- Different card styles for different content types?

---

## 10. Iconography

**Icon Usage**:
- Navigation icons
- Action buttons (add, edit, delete, share)
- Status indicators (public, private, published)
- File type indicators (video, image, audio, note, pin)
- UI controls (close, expand, collapse, settings)

**Design Decisions Needed**:
- [ ] Icon library (Lucide, Heroicons, Phosphor, Feather, custom?)
- [ ] Icon style (outline, filled, duotone?)
- [ ] Icon sizing scale
- [ ] Icon color treatment (match text, accent color, contextual?)
- [ ] Icon spacing and alignment
- [ ] Icon-only buttons vs. icon+text
- [ ] Animated icons? (subtle transitions)

**Key Questions**:
- Should icons be minimal or decorative?
- Custom illustrations or standard library?

---

## Reference Points to Design

**Key Pages/Views to Mock Up**:
1. **Homepage** - First impression, navigation, links to main sections
2. **Collections Index** - Grid of collection cards
3. **Individual Collection Page** - With idea-space canvas OR workbook view
4. **Idea-Space Canvas** - Full view with thumbnails, controls, selection states
5. **Workbook Viewer** - Full-screen media player with minimal UI
6. **Log Feed** - Chronological microblog posts
7. **Individual Log Entry** - Full post with metadata
8. **Modal Example** - Bulk tag editor or collection settings
9. **Mobile Navigation** - How the site works on small screens
10. **Form Examples** - Input fields, dropdowns, buttons together

**States to Show**:
- Default/resting state
- Hover states
- Active/selected states
- Disabled states
- Loading states
- Error states (where applicable)
- Empty states (no content yet)

---

## Technical Constraints to Consider

**VitePress Framework**:
- Works with Vue 3 components
- Has default theme that can be extended
- Static site generation (build time)
- Dev mode for admin features

**Browser Support**:
- Modern browsers (Chrome, Firefox, Safari, Edge)
- CSS Grid and Flexbox available
- CSS custom properties (variables) available
- CSS backdrop-filter available

**Performance**:
- Minimize heavy animations
- Consider thumbnail loading states
- Canvas performance with 100+ items

---

## Deliverables Checklist

Before resuming implementation, create:

- [ ] Color palette swatches with hex/RGB values
- [ ] Typography scale with sizes, weights, line heights
- [ ] Icon set or library choice documented
- [ ] Navigation component mockups (desktop + mobile)
- [ ] Page frame/layout templates
- [ ] Control/button style guide
- [ ] Modal component template
- [ ] Card component templates
- [ ] Idea-space canvas mockup (with thumbnails, controls)
- [ ] Workbook viewer mockup (full-screen media)
- [ ] Key page mockups (homepage, collections, log, individual collection)
- [ ] Interactive states documented (hover, active, disabled)

---

## Next Steps

1. **Create Figma file or HTML wireframes** with visual treatments for above components
2. **Document design decisions** (colors, fonts, spacing values)
3. **Get feedback/approval** on visual direction
4. **Create design tokens** from finalized designs (CSS variables)
5. **Resume implementation** with clear visual guidance

This will save significant time in implementation and prevent rework from misaligned expectations.
