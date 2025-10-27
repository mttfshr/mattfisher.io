# Component Organization - Cleanup Plan

**Problem**: Component duplication between `theme/components/` and `components/items/`

---

## Proposed Organization

### `docs/.vitepress/components/` - Application Components
**Purpose**: Business logic, feature-specific components

```
docs/.vitepress/components/
├── items/                      # Item-related components
│   ├── ItemCard.vue           # Card display
│   ├── *Detail.vue            # Full detail views (uses primitives)
│   ├── *Preview.vue           # Preview/thumbnail views
│   ├── AdminOverlay.vue       # Admin controls
│   └── AdminFab.vue           # Floating action button
└── collections/               # Collection components (future)
    └── ...
```

### `docs/.vitepress/theme/components/` - Primitive UI Components  
**Purpose**: Reusable, library-wrapped primitives (NO business logic)

```
docs/.vitepress/theme/components/
├── ImageViewer.vue            # PhotoSwipe wrapper
├── AudioPlayer.vue            # Howler.js wrapper
├── MarkdownRenderer.vue       # marked + DOMPurify wrapper
└── InteractiveEmbed.vue       # Sandboxed iframe wrapper
```

### `docs/.vitepress/composables/` - Shared Logic
```
docs/.vitepress/composables/
└── useCreateMode.js           # Dev mode detection
```

### `docs/.vitepress/services/` - Data & Business Logic
```
docs/.vitepress/services/
├── items.js                   # CRUD operations
└── validators.js              # Type validation
```

### `docs/.vitepress/theme/services/` - Type Definitions
```
docs/.vitepress/theme/services/
└── typeRegistry.js            # Type metadata & validation
```

---

## Decision: Keep Both Locations

**Reasoning**:
1. `theme/components/` = Library wrappers (primitives)
2. `components/items/` = Feature components (business logic)

This is actually a **good separation of concerns**!

---

## Naming Convention Going Forward

### Primitive Components (theme/components/)
- **Suffix**: None (they ARE the thing)
- **Examples**: `ImageViewer`, `AudioPlayer`, `MarkdownRenderer`
- **Rule**: Wraps a third-party library, no business logic
- **Props**: Generic data structures

### Feature Components (components/items/)
- **Suffix**: Purpose-based (`Detail`, `Preview`, `Card`, `Overlay`)
- **Examples**: `ImageDetail`, `VideoPreview`, `ItemCard`
- **Rule**: Uses primitives + business logic
- **Props**: Business entities (`item`, `collection`)

---

## Import Pattern

**Feature components import primitives**:

```vue
<!-- components/items/ImageDetail.vue -->
<script setup>
import ImageViewer from '../../theme/components/ImageViewer.vue';
</script>

<template>
  <div class="image-detail">
    <!-- Business logic wrapper -->
    <ImageViewer :item="item" />
    <figcaption>{{ item.data.alt_text }}</figcaption>
  </div>
</template>
```

**Primitives never import feature components** (no circular deps)

---

## Rules to Prevent Future Mess

### ✅ DO:
1. Put library wrappers in `theme/components/`
2. Put feature components in `components/{feature}/`
3. Use clear suffixes: `Detail`, `Preview`, `Card`, `Editor`
4. Feature components import primitives (one direction only)

### ❌ DON'T:
1. Mix business logic into primitive components
2. Import feature components into primitives
3. Create duplicate component names
4. Put primitives in `components/{feature}/`

---

## File Audit - Current State

### ✅ Correctly Placed

**Primitives** (theme/components/):
- ✅ ImageViewer.vue - PhotoSwipe wrapper
- ✅ AudioPlayer.vue - Howler wrapper  
- ✅ MarkdownRenderer.vue - marked wrapper
- ✅ InteractiveEmbed.vue - iframe wrapper

**Features** (components/items/):
- ✅ ItemCard.vue - Business component
- ✅ *Detail.vue - Business components (use primitives)
- ✅ *Preview.vue - Business components
- ✅ AdminOverlay.vue - Admin feature
- ✅ AdminFab.vue - Admin feature

### ⚠️ Potential Confusion

**Issue**: `*Detail.vue` components currently import from `../../../theme/components/`
- Ugly relative paths: `../../../theme/components/ImageViewer.vue`
- Works but fragile

**Solution**: Use path aliases in vite config

---

## Recommended: Add Path Aliases

**File**: `docs/.vitepress/config.mts`

```typescript
export default {
  vite: {
    resolve: {
      alias: {
        '@components': '/docs/.vitepress/components',
        '@primitives': '/docs/.vitepress/theme/components',
        '@services': '/docs/.vitepress/services',
        '@utils': '/docs/.vitepress/utils'
      }
    }
  }
}
```

**Then imports become**:
```vue
import ImageViewer from '@primitives/ImageViewer.vue';
import ItemCard from '@components/items/ItemCard.vue';
```

---

## Action Items

### Immediate (Now):
1. ✅ Keep current structure (it's actually good!)
2. ✅ Document the pattern (this file)
3. ✅ Add path aliases to config

### Future (Spec 007 and beyond):
1. Create `components/collections/` for collection components
2. Follow the primitive vs feature pattern
3. Use path aliases consistently

---

## Summary

**The "mess" is actually organized correctly!** 

We just need to:
1. Add path aliases to clean up imports
2. Follow the documented pattern going forward
3. Remember: **Primitives in theme/, Features in components/**

This is a **standard VitePress pattern** and will scale well.