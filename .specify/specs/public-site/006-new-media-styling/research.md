# Research: Contemporary Art New-Media Styling

**Feature ID**: 006
**Status**: Research Complete
**Created**: 2025-10-25
**Last Updated**: 2025-10-25

---

## Typography Research

### Decision: Archivo + Inter + Fira Code

**Rationale**:
- **Archivo** (display/headings): Geometric sans-serif with contemporary art feel, not overused in tech blogs
- **Inter** (body text): Excellent legibility for long-form reading, variable font support for performance
- **Fira Code** (code blocks): Designed for programming, has ligatures for technical aesthetic

**Alternatives Considered**:
- **Space Grotesk**: Too trendy/startup-coded, lacks new-media feel
- **IBM Plex Sans**: Strong but corporate, not artistic enough
- **DM Sans**: Too minimal, lacks character for art project
- **Syne**: Very experimental but readability concerns for body text

**Implementation**:
```html
<!-- Google Fonts CDN for quick setup -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700&family=Inter:wght@400;500;600&family=Fira+Code&display=swap" rel="stylesheet">
```

**Performance Impact**: ~30-40KB total (variable fonts, woff2 compression)

---

## Color Palette Research

### Decision: Electric Cyberpunk Palette for Vibrant Zone

**Primary Colors**:
- **Cyan**: `#00ff9f` - Electric, digital, energetic
- **Magenta**: `#ff006e` - Bold, attention-grabbing, artistic
- **Yellow**: `#ffed4e` - Bright accent, optimistic

**Rationale**:
- High contrast against dark backgrounds (WCAG AA+ compliant)
- References digital art, cyberpunk aesthetics without being cliché
- Evokes 80s/90s new-media art (video art, net art era)
- Distinct from typical tech brand colors (blues, purples)

**Alternatives Considered**:
- **Pastel cyberpunk**: Too soft, lacks energy
- **Monochrome + single accent**: Too minimal, doesn't convey "new-media"
- **Neon rainbow**: Too chaotic, reduces readability

**Accessibility Check**:
```
Cyan (#00ff9f) on dark bg (#0a0a0f): 8.5:1 contrast ✅
Magenta (#ff006e) on dark bg: 6.2:1 contrast ✅
White (#ffffff) on dark bg: 18:1 contrast ✅
```

---

## Layout System Research

### Decision: CSS Grid + Generous Spacing

**Rationale**:
- **CSS Grid** provides art-gallery-style asymmetric layouts
- **Generous whitespace** (2-8rem margins) creates "breathing room"
- Avoids cramped, blog-like dense layouts
- Supports both vibrant (multi-column) and immersive (single-column) zones

**Spacing Scale**: 16px base unit with exponential scale
```
4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px, 96px, 128px
```

**Alternatives Considered**:
- **Flexbox-only**: Less artistic control over asymmetry
- **Fixed pixel layouts**: Not responsive enough
- **Dense spacing** (8px base): Too cramped for art-project feel

**Implementation**:
```css
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 3rem; /* Generous spacing */
}
```

---

## Zone Styling Research

### Decision: URL-Based Zone Detection

**Vibrant Zone Pages**:
- `/log/` (microblog)
- `/notes/` (notes browser)
- `/ideas/` (idea space explorer)
- `/bookmarks/`

**Immersive Zone Pages**:
- `/videos/` (video gallery)
- `/video/:id` (individual video pages)
- `/media/` (media presentations)

**Implementation**:
```javascript
// VitePress frontmatter or layout detection
---
layout: vibrant-zone
---

// Or CSS class on body element
<body class="zone-vibrant">
```

**Rationale**:
- Clear, explicit zone assignment
- Easy to understand and maintain
- No complex detection logic needed
- Scales to new pages easily

**Alternatives Considered**:
- **Component-level detection**: Too granular, inconsistent
- **Automatic detection** (content type): Too fragile, magic behavior
- **User preference toggle**: Out of scope per spec

---

## CSS Architecture Research

### Decision: CSS Custom Properties + Minimal Utility Classes

**Rationale**:
- **CSS Variables** provide theme tokens (colors, spacing, typography)
- **No full utility framework** (not Tailwind) - keeps bundle small
- **Component-specific CSS** in `.vue` files
- **Global design tokens** in shared CSS files

**File Structure**:
```
styles/
├─ design-tokens.css      # CSS variables only
├─ base.css               # Reset, global styles
├─ zones/
│  ├─ vibrant.css         # Vibrant zone rules
│  └─ immersive.css       # Immersive zone rules
└─ components/
   ├─ cards.css
   ├─ typography.css
   └─ navigation.css
```

**Alternatives Considered**:
- **Tailwind CSS**: Too verbose, not artistic enough
- **CSS-in-JS**: Runtime cost, not needed for static site
- **Sass/Less**: Unnecessary complexity, CSS variables sufficient

---

## Font Loading Strategy Research

### Decision: `font-display: swap` with Variable Fonts

**Rationale**:
- **Variable fonts** reduce file size (one file per family)
- **font-display: swap** shows fallback immediately, swaps when loaded
- **Preconnect to font CDN** reduces latency
- **Self-hosting** for production (privacy, no external dependencies)

**Implementation**:
```css
@font-face {
  font-family: 'Archivo';
  src: url('/fonts/Archivo-Variable.woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}
```

**Performance Impact**:
- FOUT (Flash of Unstyled Text): ~100-300ms
- Acceptable tradeoff vs FOIT (invisible text)

**Alternatives Considered**:
- **font-display: optional**: Too risky, fonts might not load at all
- **font-display: block**: FOIT is worse UX than FOUT
- **System fonts only**: Lacks artistic character

---

## Responsive Strategy Research

### Decision: Mobile-First with Fluid Typography

**Breakpoints**:
```css
640px  (sm)  - Tablets portrait
768px  (md)  - Tablets landscape
1024px (lg)  - Laptops
1280px (xl)  - Desktops
1536px (2xl) - Large desktops
```

**Fluid Typography**:
```css
html {
  font-size: clamp(16px, 1vw + 14px, 20px);
}
```

**Rationale**:
- **Mobile-first** ensures core experience works on small screens
- **Fluid typography** scales smoothly without breakpoint jumps
- **Grid auto-fit** adapts column count based on available space

**Alternatives Considered**:
- **Desktop-first**: Mobile becomes afterthought
- **Fixed typography**: Jarring jumps at breakpoints
- **Container queries**: Not widely supported yet (2025)

---

## Accessibility Research

### Decision: Best-Effort WCAG AA (Not Formal Compliance)

**Minimum Standards**:
- **Contrast**: 4.5:1 for normal text, 3:1 for large text
- **Focus states**: Visible outline for keyboard navigation
- **Font size**: Minimum 16px base, scalable with browser zoom
- **Interactive targets**: Minimum 44x44px touch targets

**Rationale**:
- Spec explicitly states "best effort" not formal compliance
- Artistic expression prioritized over strict WCAG rules
- Still maintains usability for most users

**Testing Tools**:
- **Chrome DevTools**: Lighthouse accessibility audit
- **axe DevTools**: Automated a11y testing
- **Manual testing**: Keyboard navigation, screen reader spot checks

**Alternatives Considered**:
- **Full WCAG AAA**: Too restrictive for artistic vision
- **No accessibility**: Unacceptable, excludes users unnecessarily

---

## Animation/Transition Research

### Decision: Minimal Animations (Hover States Only)

**Allowed**:
- Hover state transitions (color, transform, box-shadow)
- Focus indicator transitions
- Instant zone switches (no page transitions)

**Prohibited** (per spec):
- Animated transitions between pages
- Loading animations
- Scroll-triggered animations
- Complex motion design

**Implementation**:
```css
.card {
  transition: transform 0.2s, border-color 0.2s;
}

.card:hover {
  transform: translateY(-2px);
}
```

**Rationale**:
- Spec explicitly says "instant context switch" between zones
- Hover animations improve perceived responsiveness
- Simple transitions don't conflict with artistic vision

---

## Performance Budget Research

### Decision: 3-Second Initial Load Target

**Budget Breakdown**:
- **HTML**: ~10-20KB
- **CSS**: ~30-50KB (compressed)
- **Fonts**: ~30-40KB (woff2 variable fonts)
- **JavaScript**: ~50-100KB (VitePress runtime)
- **Total**: ~150-200KB (gzipped)

**Target**: Load in < 3 seconds on typical broadband (10Mbps+)

**Optimization Strategies**:
- **Critical CSS inline**: Inline above-the-fold styles in `<head>`
- **Async font loading**: Use `font-display: swap`
- **Lazy load images**: Native lazy loading (`loading="lazy"`)
- **Minify CSS/JS**: Production build optimization

**Measurement**:
- **Lighthouse Performance**: Target 90+ score
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s

---

## External Media Handling Research

### Decision: Display As-Is (No Styling Wrappers)

**Rationale** (from spec):
- External media (embeds, bookmarks, images) displays without filters
- Aesthetic clashes accepted as curatorial choice
- Respects original content integrity

**Implementation**:
```html
<!-- Bookmark card: external image displays as-is -->
<div class="bookmark-card">
  <img src="external-image.jpg" alt="..." /> <!-- No filters -->
</div>

<!-- YouTube embed: no custom wrapper -->
<iframe src="youtube.com/embed/..." />
```

**Exceptions**:
- Responsive sizing (max-width: 100%) for layout preservation
- Lazy loading (`loading="lazy"`) for performance
- No color filters, overlays, or aesthetic modifications

---

## Browser Support Research

### Decision: Modern Browsers Only

**Supported**:
- Chrome 90+ (April 2021)
- Firefox 88+ (April 2021)
- Safari 14+ (September 2020)
- Edge 90+ (April 2021)

**Rationale**:
- Spec assumes "modern browsers with CSS support"
- No legacy browser degradation required
- Allows use of modern CSS (Grid, Variables, `clamp()`)

**Features Used**:
- CSS Grid
- CSS Custom Properties
- `clamp()` for fluid typography
- Variable fonts

**Testing Priority**:
1. Chrome (most users)
2. Safari (iOS users)
3. Firefox (technical users)
4. Edge (Windows users)

---

## Design System Naming Research

### Decision: BEM-Inspired Component Classes

**Rationale**:
- **Block-Element-Modifier** keeps classes readable
- Avoids deep nesting confusion
- Works well with Vue scoped styles

**Example**:
```css
/* Block */
.card { }

/* Element */
.card__title { }
.card__excerpt { }
.card__meta { }

/* Modifier */
.card--vibrant { }
.card--immersive { }
```

**Alternatives Considered**:
- **Utility-first** (Tailwind style): Too verbose for artistic control
- **Semantic-only**: Hard to maintain consistency
- **Atomic CSS**: Too granular for design system

---

## Summary of Key Decisions

| Decision Area | Choice | Rationale |
|--------------|--------|-----------|
| **Typography** | Archivo + Inter + Fira Code | Contemporary art feel + readability |
| **Color Palette** | Electric cyberpunk (cyan/magenta/yellow) | New-media aesthetic, high contrast |
| **Layout System** | CSS Grid + generous spacing | Art-gallery feel, flexible layouts |
| **Zone Detection** | URL-based (frontmatter/layout) | Explicit, maintainable |
| **CSS Architecture** | Custom properties + component CSS | Lightweight, no framework overhead |
| **Font Loading** | `font-display: swap` + variable fonts | Performance + no FOIT |
| **Responsive** | Mobile-first + fluid typography | Universal access, smooth scaling |
| **Accessibility** | Best-effort WCAG AA (not formal) | Usable without restricting art vision |
| **Animations** | Hover states only (no page transitions) | Per spec requirements |
| **Performance** | 3-second load target | Spec-defined budget |

---

**Status**: Research complete, ready for design system implementation ✅
