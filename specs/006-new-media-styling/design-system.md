# Design System: Contemporary Art New-Media Styling

**Feature ID**: 006
**Status**: Design Phase
**Created**: 2025-10-25
**Last Updated**: 2025-10-25

---

## Overview

This document defines the complete design system as CSS Custom Properties (design tokens), component patterns, and usage guidelines for the contemporary art new-media aesthetic.

---

## Design Tokens (CSS Variables)

### Color Palette

#### Vibrant Zone Colors

**File**: `docs/.vitepress/theme/styles/tokens/colors-vibrant.css`

```css
:root {
  /* Primary brand colors - electric/digital aesthetic */
  --vibrant-cyan: #00ff9f;
  --vibrant-magenta: #ff006e;
  --vibrant-yellow: #ffed4e;
  --vibrant-blue: #0096ff;

  /* Background layers */
  --vibrant-bg-base: #0a0a0f;         /* Deep dark with blue tint */
  --vibrant-bg-elevated-1: #141419;   /* Slightly lighter (cards) */
  --vibrant-bg-elevated-2: #1e1e26;   /* Card hover states */
  --vibrant-bg-elevated-3: #28282f;   /* Interactive elements */

  /* Text hierarchy */
  --vibrant-text-primary: #ffffff;    /* Headings, important text */
  --vibrant-text-secondary: #b8b8c0;  /* Body text, descriptions */
  --vibrant-text-tertiary: #6e6e76;   /* Metadata, timestamps */

  /* Interactive states */
  --vibrant-link: var(--vibrant-cyan);
  --vibrant-link-hover: var(--vibrant-magenta);
  --vibrant-border: var(--vibrant-cyan);
  --vibrant-border-hover: var(--vibrant-magenta);
  --vibrant-focus: var(--vibrant-yellow);

  /* Semantic colors */
  --vibrant-success: #00ff9f;
  --vibrant-warning: #ffed4e;
  --vibrant-error: #ff006e;
  --vibrant-info: #00d9ff;
}
```

#### Immersive Zone Colors

**File**: `docs/.vitepress/theme/styles/tokens/colors-immersive.css`

```css
:root {
  /* Minimal palette for focused viewing */
  --immersive-bg-base: #000000;       /* Pure black */
  --immersive-bg-elevated: #0a0a0a;   /* Barely visible elevation */

  /* Text (very subtle) */
  --immersive-text-primary: #e0e0e0;  /* Soft white */
  --immersive-text-secondary: #808080; /* Muted gray */
  --immersive-text-tertiary: #404040;  /* Very subtle */

  /* UI chrome (minimal) */
  --immersive-border: #1a1a1a;        /* Barely visible dividers */
  --immersive-accent: #2a2a2a;        /* Subtle interactive hint */
}
```

---

### Typography Scale

**File**: `docs/.vitepress/theme/styles/tokens/typography.css`

```css
:root {
  /* Font families */
  --font-display: 'Archivo', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-body: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'Fira Code', 'SF Mono', Monaco, 'Cascadia Code', monospace;

  /* Font weights */
  --weight-normal: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;

  /* Font sizes - Perfect Fourth scale (1.333 ratio) */
  --text-xs: 0.75rem;      /* 12px */
  --text-sm: 0.875rem;     /* 14px */
  --text-base: 1rem;       /* 16px */
  --text-lg: 1.333rem;     /* ~21px */
  --text-xl: 1.777rem;     /* ~28px */
  --text-2xl: 2.369rem;    /* ~38px */
  --text-3xl: 3.157rem;    /* ~51px */
  --text-4xl: 4.209rem;    /* ~67px */

  /* Line heights */
  --leading-none: 1;
  --leading-tight: 1.2;
  --leading-snug: 1.4;
  --leading-normal: 1.6;
  --leading-relaxed: 1.8;

  /* Letter spacing */
  --tracking-tight: -0.02em;
  --tracking-normal: 0;
  --tracking-wide: 0.02em;
  --tracking-wider: 0.05em;
}
```

---

### Spacing Scale

**File**: `docs/.vitepress/theme/styles/tokens/spacing.css`

```css
:root {
  /* Base unit: 16px (1rem) */
  --space-0: 0;
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px - base unit */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-24: 6rem;     /* 96px */
  --space-32: 8rem;     /* 128px */

  /* Semantic spacing */
  --space-tight: var(--space-2);
  --space-normal: var(--space-4);
  --space-relaxed: var(--space-8);
  --space-generous: var(--space-16);
  --space-gallery: var(--space-24); /* Art-gallery feel */
}
```

---

### Layout Tokens

**File**: `docs/.vitepress/theme/styles/tokens/layout.css`

```css
:root {
  /* Content width constraints */
  --width-prose: 65ch;      /* Optimal line length for reading */
  --width-narrow: 45rem;    /* ~720px */
  --width-medium: 60rem;    /* ~960px */
  --width-wide: 80rem;      /* ~1280px */
  --width-full: 100%;

  /* Border radius */
  --radius-sm: 0.25rem;     /* 4px */
  --radius-md: 0.5rem;      /* 8px */
  --radius-lg: 0.75rem;     /* 12px */
  --radius-xl: 1rem;        /* 16px */
  --radius-full: 9999px;    /* Pills/circles */

  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgba(0, 255, 159, 0.1);
  --shadow-md: 0 4px 6px -1px rgba(0, 255, 159, 0.15);
  --shadow-lg: 0 10px 15px -3px rgba(0, 255, 159, 0.2);
  --shadow-xl: 0 20px 25px -5px rgba(0, 255, 159, 0.25);

  /* Z-index layers */
  --z-base: 0;
  --z-elevated: 10;
  --z-dropdown: 100;
  --z-modal: 1000;
  --z-toast: 10000;

  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-normal: 200ms ease;
  --transition-slow: 300ms ease;
}
```

---

### Breakpoints

**File**: `docs/.vitepress/theme/styles/tokens/breakpoints.css`

```css
/* Media query breakpoints (mobile-first) */
:root {
  --breakpoint-sm: 640px;   /* Tablets portrait */
  --breakpoint-md: 768px;   /* Tablets landscape */
  --breakpoint-lg: 1024px;  /* Laptops */
  --breakpoint-xl: 1280px;  /* Desktops */
  --breakpoint-2xl: 1536px; /* Large desktops */
}

/* Usage in CSS */
@custom-media --screen-sm (min-width: 640px);
@custom-media --screen-md (min-width: 768px);
@custom-media --screen-lg (min-width: 1024px);
@custom-media --screen-xl (min-width: 1280px);
@custom-media --screen-2xl (min-width: 1536px);
```

---

## Component Patterns

### Card Component

**Usage**: Note cards, log entry cards, bookmark cards, idea cards

**HTML Structure**:
```html
<div class="card card--vibrant">
  <div class="card__header">
    <h3 class="card__title">Card Title</h3>
    <span class="card__meta">Metadata</span>
  </div>
  <div class="card__body">
    <p class="card__excerpt">Card excerpt or description text...</p>
  </div>
  <div class="card__footer">
    <div class="card__tags">
      <span class="tag">tag1</span>
      <span class="tag">tag2</span>
    </div>
  </div>
</div>
```

**CSS Implementation**:
```css
/* Base card */
.card {
  background: var(--vibrant-bg-elevated-1);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  padding: var(--space-6);
  transition: transform var(--transition-normal),
              border-color var(--transition-normal),
              box-shadow var(--transition-normal);
}

.card:hover {
  transform: translateY(-2px);
  border-color: var(--vibrant-cyan);
  box-shadow: var(--shadow-md);
}

.card__header {
  margin-bottom: var(--space-4);
}

.card__title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-semibold);
  color: var(--vibrant-text-primary);
  margin: 0;
}

.card__meta {
  font-size: var(--text-sm);
  color: var(--vibrant-text-tertiary);
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-2);
}

.card__body {
  margin-bottom: var(--space-4);
}

.card__excerpt {
  font-family: var(--font-body);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
  color: var(--vibrant-text-secondary);
  margin: 0;
}

.card__footer {
  padding-top: var(--space-4);
  border-top: 1px solid var(--vibrant-bg-elevated-2);
}

.card__tags {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.tag {
  background: var(--vibrant-bg-elevated-3);
  color: var(--vibrant-text-secondary);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
}
```

---

### Prose/Typography Component

**Usage**: Markdown content rendering in notes, log entries

**HTML Structure**:
```html
<div class="prose prose--vibrant">
  <!-- Markdown-generated HTML -->
  <h1>Heading 1</h1>
  <p>Paragraph text...</p>
  <a href="#">Link</a>
  <code>Inline code</code>
  <pre><code>Code block</code></pre>
</div>
```

**CSS Implementation**:
```css
/* Base prose container */
.prose {
  font-family: var(--font-body);
  font-size: var(--text-base);
  line-height: var(--leading-relaxed);
  color: var(--vibrant-text-primary);
  max-width: var(--width-prose);
}

/* Headings */
.prose h1 {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  font-weight: var(--weight-bold);
  line-height: var(--leading-tight);
  margin-top: var(--space-12);
  margin-bottom: var(--space-6);
  color: var(--vibrant-text-primary);
}

.prose h2 {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--weight-semibold);
  line-height: var(--leading-tight);
  margin-top: var(--space-8);
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-2);
  border-bottom: 2px solid var(--vibrant-cyan);
}

.prose h3 {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-semibold);
  margin-top: var(--space-6);
  margin-bottom: var(--space-3);
}

/* Paragraphs */
.prose p {
  margin-bottom: var(--space-4);
  color: var(--vibrant-text-secondary);
}

/* Links */
.prose a {
  color: var(--vibrant-link);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 2px;
  transition: color var(--transition-fast);
}

.prose a:hover {
  color: var(--vibrant-link-hover);
}

/* Inline code */
.prose code {
  font-family: var(--font-mono);
  font-size: 0.9em;
  background: var(--vibrant-bg-elevated-2);
  color: var(--vibrant-cyan);
  padding: 0.2em 0.4em;
  border-radius: var(--radius-sm);
  border: 1px solid var(--vibrant-bg-elevated-3);
}

/* Code blocks */
.prose pre {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
  background: var(--vibrant-bg-elevated-2);
  padding: var(--space-6);
  border-radius: var(--radius-md);
  border: 1px solid var(--vibrant-cyan);
  overflow-x: auto;
  margin: var(--space-6) 0;
}

.prose pre code {
  background: none;
  border: none;
  padding: 0;
  font-size: inherit;
  color: var(--vibrant-text-primary);
}

/* Lists */
.prose ul, .prose ol {
  margin: var(--space-4) 0;
  padding-left: var(--space-6);
}

.prose li {
  margin-bottom: var(--space-2);
  color: var(--vibrant-text-secondary);
}

/* Blockquotes */
.prose blockquote {
  border-left: 4px solid var(--vibrant-cyan);
  padding-left: var(--space-4);
  margin: var(--space-6) 0;
  font-style: italic;
  color: var(--vibrant-text-tertiary);
}

/* Horizontal rules */
.prose hr {
  border: none;
  border-top: 2px solid var(--vibrant-cyan);
  margin: var(--space-8) 0;
}

/* Tables */
.prose table {
  width: 100%;
  border-collapse: collapse;
  margin: var(--space-6) 0;
}

.prose th, .prose td {
  padding: var(--space-3);
  border: 1px solid var(--vibrant-bg-elevated-3);
}

.prose th {
  background: var(--vibrant-bg-elevated-2);
  font-weight: var(--weight-semibold);
  text-align: left;
}
```

---

### Button Component

**Usage**: Interactive buttons, CTAs

**HTML Structure**:
```html
<button class="btn btn--primary">Primary Button</button>
<button class="btn btn--secondary">Secondary Button</button>
<button class="btn btn--ghost">Ghost Button</button>
```

**CSS Implementation**:
```css
/* Base button */
.btn {
  font-family: var(--font-display);
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-md);
  border: none;
  cursor: pointer;
  transition: all var(--transition-normal);
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.btn:focus-visible {
  outline: 2px solid var(--vibrant-focus);
  outline-offset: 2px;
}

/* Primary button */
.btn--primary {
  background: var(--vibrant-cyan);
  color: var(--vibrant-bg-base);
}

.btn--primary:hover {
  background: var(--vibrant-magenta);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

/* Secondary button */
.btn--secondary {
  background: transparent;
  color: var(--vibrant-cyan);
  border: 1px solid var(--vibrant-cyan);
}

.btn--secondary:hover {
  background: var(--vibrant-cyan);
  color: var(--vibrant-bg-base);
}

/* Ghost button */
.btn--ghost {
  background: transparent;
  color: var(--vibrant-text-secondary);
}

.btn--ghost:hover {
  background: var(--vibrant-bg-elevated-2);
  color: var(--vibrant-text-primary);
}
```

---

### Navigation Component

**Usage**: Site navigation, breadcrumbs

**HTML Structure**:
```html
<nav class="nav-primary">
  <a href="/" class="nav-primary__logo">mattfisher.io</a>
  <ul class="nav-primary__menu">
    <li><a href="/log/" class="nav-primary__link">Log</a></li>
    <li><a href="/notes/" class="nav-primary__link">Notes</a></li>
    <li><a href="/ideas/" class="nav-primary__link">Ideas</a></li>
    <li><a href="/videos/" class="nav-primary__link">Videos</a></li>
  </ul>
</nav>

<nav class="breadcrumbs">
  <a href="/notes/">Notes</a>
  <span class="breadcrumbs__separator">/</span>
  <a href="/notes/tech/">tech</a>
  <span class="breadcrumbs__separator">/</span>
  <span class="breadcrumbs__current">vitepress</span>
</nav>
```

**CSS Implementation**:
```css
/* Primary navigation */
.nav-primary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-6) var(--space-8);
  background: var(--vibrant-bg-base);
  border-bottom: 1px solid var(--vibrant-cyan);
}

.nav-primary__logo {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-bold);
  color: var(--vibrant-cyan);
  text-decoration: none;
  letter-spacing: var(--tracking-tight);
}

.nav-primary__menu {
  display: flex;
  gap: var(--space-6);
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-primary__link {
  font-family: var(--font-display);
  font-size: var(--text-base);
  color: var(--vibrant-text-secondary);
  text-decoration: none;
  transition: color var(--transition-fast);
}

.nav-primary__link:hover {
  color: var(--vibrant-cyan);
}

.nav-primary__link--active {
  color: var(--vibrant-magenta);
}

/* Breadcrumbs */
.breadcrumbs {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--vibrant-text-tertiary);
  margin-bottom: var(--space-6);
}

.breadcrumbs a {
  color: var(--vibrant-cyan);
  text-decoration: none;
  transition: color var(--transition-fast);
}

.breadcrumbs a:hover {
  color: var(--vibrant-magenta);
}

.breadcrumbs__separator {
  color: var(--vibrant-text-tertiary);
}

.breadcrumbs__current {
  color: var(--vibrant-text-primary);
  font-weight: var(--weight-medium);
}
```

---

## Zone-Specific Styling

### Vibrant Zone

**Activation**: Apply `.zone-vibrant` class to `<body>` or use CSS scoping

**Characteristics**:
- Electric color palette (cyan, magenta, yellow)
- High contrast borders and dividers
- Card-based layouts with hover states
- Energetic, exploratory feel

**Example Page Wrapper**:
```css
.zone-vibrant {
  background: var(--vibrant-bg-base);
  color: var(--vibrant-text-primary);
}

.zone-vibrant a {
  color: var(--vibrant-link);
}

.zone-vibrant a:hover {
  color: var(--vibrant-link-hover);
}
```

---

### Immersive Zone

**Activation**: Apply `.zone-immersive` class to `<body>`

**Characteristics**:
- Pure black background
- Minimal UI chrome
- Subtle, barely-visible dividers
- Focus on content (video/media)

**Example Page Wrapper**:
```css
.zone-immersive {
  background: var(--immersive-bg-base);
  color: var(--immersive-text-primary);
}

.zone-immersive .card {
  background: var(--immersive-bg-elevated);
  border: 1px solid var(--immersive-border);
}

.zone-immersive .card:hover {
  border-color: var(--immersive-accent);
  box-shadow: none; /* No shadows in immersive */
}
```

---

## Responsive Patterns

### Typography Scaling

```css
/* Base (mobile): 16px */
html {
  font-size: 16px;
}

/* Tablet and up: 18px */
@media (min-width: 768px) {
  html {
    font-size: 18px;
  }
}

/* Desktop and up: 20px */
@media (min-width: 1024px) {
  html {
    font-size: 20px;
  }
}

/* Fluid alternative (no breakpoints) */
html {
  font-size: clamp(16px, 1vw + 14px, 20px);
}
```

### Grid Layouts

```css
/* Mobile: 1 column */
.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-6);
}

/* Tablet: 2 columns */
@media (min-width: 768px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-8);
  }
}

/* Desktop: 3 columns */
@media (min-width: 1024px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-12);
  }
}

/* Auto-fit alternative (no breakpoints) */
.grid-auto {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-8);
}
```

---

## Accessibility Patterns

### Focus States

```css
/* Visible focus for keyboard navigation */
*:focus-visible {
  outline: 2px solid var(--vibrant-focus);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

/* Interactive elements */
button:focus-visible,
a:focus-visible {
  outline: 2px solid var(--vibrant-magenta);
  outline-offset: 4px;
}
```

### Reduced Motion

```css
/* Respect user preference for reduced motion */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

**Status**: Design system complete, ready for implementation ✅
