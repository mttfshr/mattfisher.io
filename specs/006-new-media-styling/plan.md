# Implementation Plan: Contemporary Art New-Media Styling

**Feature ID**: 006
**Feature Name**: New-Media Styling
**Status**: Planning Phase
**Created**: 2025-10-25
**Last Updated**: 2025-10-25

---

## Overview

This feature establishes a contemporary art "new-media" aesthetic across the entire visitor-facing site through typography, color, layout, and visual design choices. Unlike content features (specs 005, 011), this is a **design system and styling layer** that will be applied to all public pages.

**Key Distinction**: This is not a functional feature with database operations - it's a visual/aesthetic layer that transforms how existing content is presented.

---

## Design Philosophy

### New-Media Aesthetic Principles

1. **Dark-First**: Single cohesive dark aesthetic (no light mode, no user toggle)
2. **Context-Specific Palettes**:
   - **Immersive zones** (video/media): Minimal dark (deep blacks, restrained UI)
   - **Vibrant zones** (microblog, idea space): Electric colors against dark backgrounds
3. **Experimental Typography**: Distinctive font choices that signal "art project" not "corporate blog"
4. **Generous Whitespace**: Art-gallery spacing, not dense content packing
5. **Readability First**: Artistic styling must not sacrifice content usability

---

## Technical Architecture

### CSS Architecture Strategy

**Approach**: CSS Custom Properties (CSS Variables) + Tailwind-style utility classes

```css
/* Design tokens as CSS variables */
:root {
  /* Color palette - Vibrant zone */
  --color-vibrant-primary: #00ff9f;
  --color-vibrant-accent: #ff006e;
  --color-vibrant-bg: #0a0a0f;

  /* Color palette - Immersive zone */
  --color-immersive-bg: #000000;
  --color-immersive-text: #e0e0e0;
  --color-immersive-muted: #404040;

  /* Typography */
  --font-display: 'Archivo', system-ui;
  --font-body: 'Inter', system-ui;
  --font-mono: 'Fira Code', monospace;

  /* Spacing rhythm */
  --space-unit: 1rem;
  --space-xs: calc(var(--space-unit) * 0.5);
  --space-sm: var(--space-unit);
  --space-md: calc(var(--space-unit) * 1.5);
  --space-lg: calc(var(--space-unit) * 3);
  --space-xl: calc(var(--space-unit) * 6);
}
```

### File Structure

```
docs/
├─ .vitepress/
│  ├─ theme/
│  │  ├─ index.js                    # Theme entry point
│  │  ├─ styles/
│  │  │  ├─ design-tokens.css        # CSS variables (colors, typography, spacing)
│  │  │  ├─ base.css                 # Reset, typography, global styles
│  │  │  ├─ zones/
│  │  │  │  ├─ vibrant.css           # Vibrant zone styling (microblog, ideas)
│  │  │  │  └─ immersive.css         # Immersive zone styling (video, media)
│  │  │  ├─ components/
│  │  │  │  ├─ cards.css             # Card component patterns
│  │  │  │  ├─ typography.css        # Text component patterns
│  │  │  │  └─ navigation.css        # Nav component patterns
│  │  │  └─ utilities.css            # Utility classes
│  │  └─ components/
│  │     └─ [existing components with updated styling]
│  └─ config.js                      # VitePress config (fonts, meta)
```

---

## Constitution Check

### Principle I: Portability First ✅

- **Compliance**: Design system is pure CSS, no proprietary theming engine
- **Portability**: CSS variables can be extracted/documented for migration
- **No Lock-in**: Standard web technologies (CSS Custom Properties, web fonts)

### Principle II: Exploration Over Automation ✅

- **Compliance**: No algorithmic theme generation or AI styling
- **Manual Curation**: All design decisions explicitly authored
- **No Automation**: N/A - this is a styling feature, no automation concerns

### Principle III: Public/Private Boundary is Explicit ✅

- **Compliance**: Styling applies only to public-facing pages (Show mode)
- **No Private Impact**: Create mode (Studio) can have separate/minimal styling
- **Visitor-Focused**: Aesthetic is for Gallery (public), not Studio (private)

### Principle IV: Simple Data Model, Extensible Structure ✅

- **Compliance**: No data model changes - purely presentational
- **YAGNI**: Start with essential tokens, add complexity only when needed
- **Simple Foundation**: CSS variables + standard classes, no complex framework

### Principle V: Spatial Metaphor Over Technical Model ✅

- **Compliance**: Visual design enhances spatial metaphor (idea space explorer)
- **Art-Gallery Feel**: Generous spacing supports spatial thinking
- **No Technical Exposure**: Design system hidden from users, serves UX

**Verdict**: ✅ All principles aligned, no violations

---

## Design System Components

### Typography Scale

**Display Fonts** (headings, titles):
- Primary: **Archivo** (geometric, contemporary)
- Fallback: System UI fonts

**Body Fonts** (reading content):
- Primary: **Inter** (highly legible, modern)
- Fallback: System UI fonts

**Mono Fonts** (code, technical content):
- Primary: **Fira Code** (ligatures, tech aesthetic)
- Fallback: Monospace system fonts

**Scale** (based on perfect fourth ratio - 1.333):
```css
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.333rem;   /* ~21px */
--text-xl: 1.777rem;   /* ~28px */
--text-2xl: 2.369rem;  /* ~38px */
--text-3xl: 3.157rem;  /* ~51px */
--text-4xl: 4.209rem;  /* ~67px */
```

---

### Color Palette

**Vibrant Zone** (Microblog, Idea Space, Bookmarks):
```css
/* Primary brand colors */
--vibrant-cyan: #00ff9f;      /* Electric cyan */
--vibrant-magenta: #ff006e;   /* Hot magenta */
--vibrant-yellow: #ffed4e;    /* Bright yellow */

/* Backgrounds */
--vibrant-bg-primary: #0a0a0f;   /* Near-black with blue tint */
--vibrant-bg-secondary: #141419; /* Slightly lighter */
--vibrant-bg-tertiary: #1e1e26;  /* Card backgrounds */

/* Text */
--vibrant-text-primary: #ffffff;
--vibrant-text-secondary: #b8b8c0;
--vibrant-text-tertiary: #6e6e76;
```

**Immersive Zone** (Video, Media Pages):
```css
/* Minimal palette */
--immersive-bg: #000000;         /* Pure black */
--immersive-text: #e0e0e0;       /* Soft white */
--immersive-muted: #404040;      /* Very subtle gray */
--immersive-accent: #1a1a1a;     /* Barely visible dividers */
```

**Semantic Colors** (States, Feedback):
```css
--color-success: #00ff9f;
--color-warning: #ffed4e;
--color-error: #ff006e;
--color-info: #00d9ff;
```

---

### Spacing System

**Based on 16px base unit**:
```css
--space-0: 0;
--space-1: 0.25rem;  /* 4px */
--space-2: 0.5rem;   /* 8px */
--space-3: 0.75rem;  /* 12px */
--space-4: 1rem;     /* 16px - base unit */
--space-6: 1.5rem;   /* 24px */
--space-8: 2rem;     /* 32px */
--space-12: 3rem;    /* 48px */
--space-16: 4rem;    /* 64px */
--space-24: 6rem;    /* 96px */
--space-32: 8rem;    /* 128px */
```

**Usage**:
- Tight spacing (UI components): `space-2` to `space-4`
- Medium spacing (content sections): `space-8` to `space-12`
- Generous spacing (art-gallery feel): `space-16` to `space-32`

---

### Layout Patterns

**Content Width Constraints**:
```css
--width-prose: 65ch;      /* Readable line length for body text */
--width-narrow: 45rem;    /* ~720px - tight content */
--width-medium: 60rem;    /* ~960px - standard content */
--width-wide: 80rem;      /* ~1280px - wide content */
--width-full: 100%;       /* Full viewport */
```

**Grid System**:
```css
/* Vibrant zone: asymmetric grid */
.grid-vibrant {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--space-8);
}

/* Immersive zone: centered single column */
.grid-immersive {
  display: grid;
  grid-template-columns: 1fr min(var(--width-medium), 100%) 1fr;
}
```

---

## Zone-Specific Styling

### Vibrant Zone Characteristics

**Pages**: Microblog (`/log/`), Idea Space (`/ideas/`), Bookmarks

**Visual Identity**:
- Electric accent colors (cyan, magenta, yellow)
- High contrast against dark background
- Visible borders and dividers
- Energetic, exploratory feel

**Example - Microblog Card**:
```css
.log-entry-card {
  background: var(--vibrant-bg-tertiary);
  border: 1px solid var(--vibrant-cyan);
  border-radius: 0.5rem;
  padding: var(--space-6);
  transition: transform 0.2s, border-color 0.2s;
}

.log-entry-card:hover {
  transform: translateY(-2px);
  border-color: var(--vibrant-magenta);
  box-shadow: 0 4px 12px rgba(0, 255, 159, 0.2);
}
```

---

### Immersive Zone Characteristics

**Pages**: Video pages, Media galleries

**Visual Identity**:
- Pure black background
- Minimal UI chrome
- Subtle, barely-visible dividers
- Focus on content, not interface

**Example - Video Page**:
```css
.video-page {
  background: var(--immersive-bg);
  color: var(--immersive-text);
}

.video-container {
  max-width: var(--width-wide);
  margin: var(--space-16) auto;
}

.video-meta {
  color: var(--immersive-muted);
  font-size: var(--text-sm);
  margin-top: var(--space-4);
  border-top: 1px solid var(--immersive-accent);
  padding-top: var(--space-4);
}
```

---

## Component Patterns

### Card Component

**Usage**: Note cards, log entry cards, bookmark cards

```css
.card {
  background: var(--vibrant-bg-tertiary);
  border: 1px solid var(--vibrant-bg-secondary);
  border-radius: 0.5rem;
  padding: var(--space-6);
  transition: all 0.2s ease;
}

.card:hover {
  border-color: var(--vibrant-cyan);
  transform: translateY(-2px);
}

.card-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 600;
  margin-bottom: var(--space-3);
  color: var(--vibrant-text-primary);
}

.card-excerpt {
  font-family: var(--font-body);
  font-size: var(--text-base);
  line-height: 1.6;
  color: var(--vibrant-text-secondary);
}

.card-meta {
  font-size: var(--text-sm);
  color: var(--vibrant-text-tertiary);
  margin-top: var(--space-4);
  display: flex;
  gap: var(--space-4);
  align-items: center;
}
```

---

### Typography Component

**Usage**: Markdown content rendering

```css
.prose {
  font-family: var(--font-body);
  font-size: var(--text-base);
  line-height: 1.7;
  color: var(--vibrant-text-primary);
  max-width: var(--width-prose);
}

.prose h1 {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  font-weight: 700;
  margin-top: var(--space-12);
  margin-bottom: var(--space-6);
  line-height: 1.2;
}

.prose h2 {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: 600;
  margin-top: var(--space-8);
  margin-bottom: var(--space-4);
  line-height: 1.3;
  border-bottom: 1px solid var(--vibrant-cyan);
  padding-bottom: var(--space-2);
}

.prose p {
  margin-bottom: var(--space-4);
}

.prose a {
  color: var(--vibrant-cyan);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 2px;
  transition: color 0.2s;
}

.prose a:hover {
  color: var(--vibrant-magenta);
}

.prose code {
  font-family: var(--font-mono);
  font-size: 0.9em;
  background: var(--vibrant-bg-tertiary);
  padding: 0.2em 0.4em;
  border-radius: 0.25rem;
  border: 1px solid var(--vibrant-bg-secondary);
}

.prose pre {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  background: var(--vibrant-bg-tertiary);
  padding: var(--space-6);
  border-radius: 0.5rem;
  border: 1px solid var(--vibrant-cyan);
  overflow-x: auto;
  margin: var(--space-6) 0;
}
```

---

## Implementation Strategy

### Phase 1: Foundation (Design Tokens)

1. **Create design-tokens.css** with all CSS variables
2. **Set up web font loading** (Google Fonts or self-hosted)
3. **Create base.css** with CSS reset and global styles
4. **Test in isolation** before applying to components

### Phase 2: Zone Styling

1. **Implement vibrant.css** for microblog, idea space
2. **Implement immersive.css** for video/media pages
3. **Create zone detection logic** (URL-based or component-based)
4. **Test transitions** between zones

### Phase 3: Component Patterns

1. **Style card components** (NoteCard, LogEntryCard, etc.)
2. **Style typography** (prose content, headings, links)
3. **Style navigation** (breadcrumbs, nav menu)
4. **Style forms** (NoteEditor, LogEditor if applicable)

### Phase 4: Responsive & Polish

1. **Add responsive breakpoints** (mobile, tablet, desktop)
2. **Test readability** across viewport sizes
3. **Performance optimization** (font loading, CSS bundle size)
4. **Accessibility audit** (contrast ratios, focus states)

---

## Responsive Design

### Breakpoints

```css
/* Mobile-first approach */
--breakpoint-sm: 640px;   /* Tablets portrait */
--breakpoint-md: 768px;   /* Tablets landscape */
--breakpoint-lg: 1024px;  /* Laptops */
--breakpoint-xl: 1280px;  /* Desktops */
--breakpoint-2xl: 1536px; /* Large desktops */
```

### Typography Scaling

```css
/* Mobile (default) */
html {
  font-size: 16px;
}

/* Tablet and up */
@media (min-width: 768px) {
  html {
    font-size: 18px;
  }
}

/* Desktop and up */
@media (min-width: 1024px) {
  html {
    font-size: 20px;
  }
}
```

### Grid Adjustments

```css
.grid-vibrant {
  grid-template-columns: 1fr; /* Mobile: single column */
}

@media (min-width: 768px) {
  .grid-vibrant {
    grid-template-columns: repeat(2, 1fr); /* Tablet: 2 columns */
  }
}

@media (min-width: 1024px) {
  .grid-vibrant {
    grid-template-columns: repeat(3, 1fr); /* Desktop: 3 columns */
  }
}
```

---

## Performance Considerations

### Font Loading Strategy

**Use `font-display: swap`** to avoid FOIT (Flash of Invisible Text):

```css
@font-face {
  font-family: 'Archivo';
  src: url('/fonts/Archivo-Variable.woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}

@font-face {
  font-family: 'Inter';
  src: url('/fonts/Inter-Variable.woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}
```

### CSS Bundle Size

**Target**: < 50KB compressed CSS

**Strategy**:
- Use CSS variables to reduce repetition
- Critical CSS inline in `<head>`
- Non-critical CSS loaded async
- PurgeCSS/UnCSS for unused styles

---

## Accessibility Compliance

**Target**: Best-effort accessibility (not formal WCAG AA)

### Contrast Ratios

**Text Contrast** (WCAG AA minimum):
- Large text (18pt+): 3:1 contrast
- Normal text (16pt): 4.5:1 contrast

**Vibrant Zone**:
```css
/* Example: cyan on dark background */
--vibrant-cyan: #00ff9f;         /* Primary */
--vibrant-bg-primary: #0a0a0f;   /* Background */
/* Contrast ratio: ~8.5:1 ✅ */
```

**Immersive Zone**:
```css
/* Example: soft white on black */
--immersive-text: #e0e0e0;   /* Text */
--immersive-bg: #000000;     /* Background */
/* Contrast ratio: ~13:1 ✅ */
```

### Focus States

```css
:focus-visible {
  outline: 2px solid var(--vibrant-cyan);
  outline-offset: 2px;
  border-radius: 0.25rem;
}

button:focus-visible,
a:focus-visible {
  outline: 2px solid var(--vibrant-magenta);
  outline-offset: 4px;
}
```

---

## Testing Checklist

- [ ] Typography renders correctly across browsers (Chrome, Firefox, Safari)
- [ ] Font fallbacks work when web fonts fail to load
- [ ] Color contrast meets minimum ratios for body text
- [ ] Spacing feels consistent across components
- [ ] Card hover states are smooth and performant
- [ ] Responsive breakpoints adapt correctly on mobile/tablet/desktop
- [ ] Zone transitions (vibrant ↔ immersive) feel intentional
- [ ] Focus states are visible for keyboard navigation
- [ ] Page load time under 3 seconds (including font loading)
- [ ] CSS bundle size under 50KB compressed

---

## Migration Plan

### Existing Components to Update

1. **LogFeed.vue** (spec 005) - Apply vibrant zone styling
2. **LogEntryCard.vue** (spec 005) - Apply card component pattern
3. **NoteBrowser.vue** (spec 011) - Apply vibrant zone styling
4. **NoteCard.vue** (spec 011) - Apply card component pattern
5. **Video pages** (spec 003) - Apply immersive zone styling

### Rollout Strategy

1. **Phase 1**: Apply design tokens globally (CSS variables available)
2. **Phase 2**: Update homepage and about page (low-risk)
3. **Phase 3**: Update microblog/log pages (vibrant zone)
4. **Phase 4**: Update notes browser (vibrant zone)
5. **Phase 5**: Update video/media pages (immersive zone)

---

## Dependencies

### Required Packages

```json
{
  "devDependencies": {
    "postcss": "^8.4.47",
    "autoprefixer": "^10.4.20"
  }
}
```

### Web Fonts

**Option A**: Google Fonts CDN (faster setup, CDN caching)
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700&family=Inter:wght@400;500;600&family=Fira+Code&display=swap" rel="stylesheet">
```

**Option B**: Self-hosted (better privacy, no external dependencies)
- Download variable fonts from Google Fonts
- Store in `docs/public/fonts/`
- Reference via `@font-face` in CSS

---

## Open Questions

1. **Font hosting**: Google Fonts CDN or self-hosted? (Suggest: self-hosted for privacy)
2. **Dark mode only**: Confirm no light mode needed? (Spec says dark only - confirmed)
3. **Animation budget**: Any micro-interactions allowed? (Spec says no transitions, but hover states OK)
4. **Zone detection**: URL-based or component-based? (Suggest: URL-based via VitePress frontmatter)
5. **External media styling**: Truly no wrappers/filters? (Spec confirms: display as-is)

---

**Status**: Plan complete, ready for research and design phase ✅
