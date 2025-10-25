# Quickstart Guide: Contemporary Art New-Media Styling

**Feature ID**: 006
**Status**: Implementation Guide
**Created**: 2025-10-25
**Last Updated**: 2025-10-25

---

## Overview

This guide walks through implementing the contemporary art new-media aesthetic across the mattfisher.io site. Unlike content features (specs 005, 011), this is a styling layer applied to existing pages.

---

## Setup

### 1. Install Web Fonts

**Option A: Google Fonts CDN** (faster setup):

```html
<!-- docs/.vitepress/config.js head configuration -->
export default {
  head: [
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { href: 'https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700&family=Inter:wght@400;500;600&family=Fira+Code&display=swap', rel: 'stylesheet' }]
  ]
}
```

**Option B: Self-Hosted** (recommended for production):

1. Download variable fonts from Google Fonts
2. Place in `docs/public/fonts/`
3. Add `@font-face` declarations in CSS

```css
/* docs/.vitepress/theme/styles/fonts.css */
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

@font-face {
  font-family: 'Fira Code';
  src: url('/fonts/FiraCode-Variable.woff2') format('woff2');
  font-weight: 300 700;
  font-display: swap;
}
```

---

### 2. Create Design Token Files

**File Structure**:
```
docs/.vitepress/theme/styles/
├─ tokens/
│  ├─ colors-vibrant.css
│  ├─ colors-immersive.css
│  ├─ typography.css
│  ├─ spacing.css
│  └─ layout.css
├─ base.css
├─ zones/
│  ├─ vibrant.css
│  └─ immersive.css
└─ components/
   ├─ card.css
   ├─ prose.css
   ├─ button.css
   └─ navigation.css
```

**Create token files**: Copy CSS variables from [design-system.md](design-system.md) into respective files

---

### 3. Set Up Base Styles

**File**: `docs/.vitepress/theme/styles/base.css`

```css
/* Import design tokens */
@import './tokens/colors-vibrant.css';
@import './tokens/colors-immersive.css';
@import './tokens/typography.css';
@import './tokens/spacing.css';
@import './tokens/layout.css';

/* CSS Reset */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

/* Base typography */
html {
  font-size: 16px; /* Base for rem units */
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

@media (min-width: 768px) {
  html {
    font-size: 18px;
  }
}

@media (min-width: 1024px) {
  html {
    font-size: 20px;
  }
}

body {
  font-family: var(--font-body);
  background: var(--vibrant-bg-base);
  color: var(--vibrant-text-primary);
  line-height: var(--leading-normal);
}

/* Focus states */
*:focus-visible {
  outline: 2px solid var(--vibrant-focus);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

### 4. Register Styles in VitePress Theme

**File**: `docs/.vitepress/theme/index.js`

```javascript
import DefaultTheme from 'vitepress/theme';
import './styles/base.css';
import './styles/zones/vibrant.css';
import './styles/zones/immersive.css';
import './styles/components/card.css';
import './styles/components/prose.css';
import './styles/components/button.css';
import './styles/components/navigation.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // Any app-level customizations
  }
};
```

---

## Implementing Zone Styling

### Vibrant Zone (Microblog, Notes, Ideas)

**Add zone class to layout**:

```vue
<!-- docs/.vitepress/theme/layouts/VibrantZone.vue -->
<template>
  <div class="zone-vibrant">
    <slot />
  </div>
</template>

<style scoped>
.zone-vibrant {
  background: var(--vibrant-bg-base);
  color: var(--vibrant-text-primary);
  min-height: 100vh;
}
</style>
```

**Use in page frontmatter**:
```markdown
---
layout: vibrant-zone
---

# My Vibrant Page
```

---

### Immersive Zone (Videos, Media)

**Add zone class to layout**:

```vue
<!-- docs/.vitepress/theme/layouts/ImmersiveZone.vue -->
<template>
  <div class="zone-immersive">
    <slot />
  </div>
</template>

<style scoped>
.zone-immersive {
  background: var(--immersive-bg-base);
  color: var(--immersive-text-primary);
  min-height: 100vh;
}
</style>
```

---

## Styling Existing Components

### Update LogEntryCard (from spec 005)

**Before**:
```vue
<style scoped>
.log-entry-card {
  background: #fff;
  border: 1px solid #ccc;
  padding: 1rem;
}
</style>
```

**After** (apply design system):
```vue
<style scoped>
.log-entry-card {
  background: var(--vibrant-bg-elevated-1);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  padding: var(--space-6);
  transition: transform var(--transition-normal),
              border-color var(--transition-normal),
              box-shadow var(--transition-normal);
}

.log-entry-card:hover {
  transform: translateY(-2px);
  border-color: var(--vibrant-cyan);
  box-shadow: var(--shadow-md);
}

.log-entry-card__title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-semibold);
  color: var(--vibrant-text-primary);
  margin-bottom: var(--space-3);
}

.log-entry-card__excerpt {
  font-family: var(--font-body);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
  color: var(--vibrant-text-secondary);
  margin-bottom: var(--space-4);
}

.log-entry-card__meta {
  font-size: var(--text-sm);
  color: var(--vibrant-text-tertiary);
  display: flex;
  gap: var(--space-4);
}
</style>
```

---

### Update NoteCard (from spec 011)

**Apply card pattern**:
```vue
<template>
  <div class="card note-card">
    <div class="card__header">
      <i v-if="isFolder" class="pi pi-folder" />
      <i v-else class="pi pi-file" />
      <h3 class="card__title">{{ title }}</h3>
    </div>
    <div v-if="!isFolder" class="card__body">
      <p class="card__excerpt">{{ excerpt }}</p>
    </div>
    <div class="card__footer">
      <div class="card__meta">
        <time>{{ displayDate }}</time>
      </div>
      <div v-if="tags" class="card__tags">
        <span v-for="tag in tags" :key="tag" class="tag">{{ tag }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Inherits .card styles from global component CSS */
.note-card {
  /* Additional note-specific styling if needed */
}
</style>
```

---

### Update Prose Content (Markdown Rendering)

**Wrap markdown content**:
```vue
<template>
  <article class="prose prose--vibrant">
    <div v-html="renderedMarkdown" />
  </article>
</template>

<style scoped>
/* Inherits .prose styles from global component CSS */
</style>
```

---

## Testing the Design

### 1. Visual Regression Testing

**Check pages**:
- `/` (homepage)
- `/log/` (vibrant zone)
- `/notes/` (vibrant zone)
- `/videos/` (immersive zone)

**Verify**:
- [ ] Typography renders correctly (Archivo headings, Inter body, Fira Code for code)
- [ ] Color palette matches design system (cyan/magenta/yellow accents)
- [ ] Spacing feels generous (not cramped)
- [ ] Cards have hover states (transform, border, shadow)
- [ ] Links are cyan, turn magenta on hover

### 2. Responsive Testing

**Test viewports**:
- Mobile: 375px (iPhone SE)
- Tablet: 768px (iPad)
- Desktop: 1440px (MacBook Pro)
- Large: 1920px (Desktop monitor)

**Verify**:
- [ ] Typography scales appropriately (16px → 18px → 20px)
- [ ] Grid layouts adapt (1 col → 2 col → 3 col)
- [ ] Spacing adjusts for smaller screens
- [ ] Navigation is usable on mobile

### 3. Accessibility Audit

**Tools**:
- Chrome DevTools Lighthouse
- axe DevTools extension

**Check**:
- [ ] Color contrast ratios meet WCAG AA (4.5:1 minimum)
- [ ] Focus states are visible
- [ ] Keyboard navigation works
- [ ] Headings hierarchy is logical
- [ ] Interactive elements have sufficient touch targets (44x44px)

### 4. Performance Testing

**Check**:
- [ ] Page load under 3 seconds
- [ ] Web fonts load with `font-display: swap` (no FOIT)
- [ ] CSS bundle under 50KB compressed
- [ ] Lighthouse Performance score 90+

---

## Common Patterns

### Creating a Vibrant Zone Page

```markdown
---
layout: vibrant-zone
title: My Page
---

# Page Title

Regular markdown content here...
```

### Creating an Immersive Zone Page

```markdown
---
layout: immersive-zone
title: Video Title
---

<div class="video-container">
  <video src="/videos/my-video.mp4" controls />
</div>
```

### Using Design Tokens in Components

```vue
<style scoped>
.my-component {
  background: var(--vibrant-bg-elevated-1);
  padding: var(--space-6);
  border-radius: var(--radius-md);
  font-family: var(--font-display);
  font-size: var(--text-xl);
  color: var(--vibrant-text-primary);
}

.my-component:hover {
  border-color: var(--vibrant-cyan);
  transform: translateY(-2px);
  transition: all var(--transition-normal);
}
</style>
```

---

## Troubleshooting

### Fonts Not Loading

**Check**:
1. Verify font files in `docs/public/fonts/`
2. Check `@font-face` src paths are correct
3. Inspect Network tab for 404 errors
4. Ensure `font-display: swap` is set

**Fallback**: Use system fonts temporarily
```css
--font-display: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
```

### Colors Not Applying

**Check**:
1. CSS variables defined in `:root`
2. Token files imported in base.css
3. base.css imported in theme/index.js
4. No typos in var() references

### Zone Styling Not Working

**Check**:
1. Zone layout registered in VitePress config
2. Frontmatter specifies correct layout
3. Zone CSS files imported in theme/index.js
4. `.zone-vibrant` or `.zone-immersive` class present on body/wrapper

### Responsive Issues

**Check**:
1. Viewport meta tag in HTML head
2. Media queries use correct breakpoints
3. Grid uses `auto-fit` or responsive column count
4. Typography scales with `clamp()` or media queries

---

## Next Steps

1. **Phase 1**: Apply design tokens globally (all CSS variables available)
2. **Phase 2**: Update homepage and about page (low-risk pages)
3. **Phase 3**: Style microblog/log pages (vibrant zone, apply card patterns)
4. **Phase 4**: Style notes browser (vibrant zone, card + prose patterns)
5. **Phase 5**: Style video/media pages (immersive zone, minimal UI)
6. **Phase 6**: Performance optimization (font loading, CSS bundle size)
7. **Phase 7**: Accessibility audit and fixes

---

**Status**: Quickstart complete, ready for implementation ✅
