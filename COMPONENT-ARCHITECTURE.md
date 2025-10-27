# Component Architecture - Visual Guide

## Directory Structure with Purpose

```
docs/.vitepress/
│
├── components/                     🎯 FEATURE COMPONENTS (Business Logic)
│   ├── items/                      
│   │   ├── ItemCard.vue           ← Displays item in grid/list
│   │   ├── ImageDetail.vue        ← Full image page (uses ImageViewer)
│   │   ├── ImagePreview.vue       ← Image thumbnail
│   │   ├── SoundDetail.vue        ← Full sound page (uses AudioPlayer)
│   │   ├── SoundPreview.vue       ← Sound thumbnail
│   │   ├── PostDetail.vue         ← Full post page (uses MarkdownRenderer)
│   │   ├── PostPreview.vue        ← Post excerpt
│   │   ├── NoteDetail.vue         ← Full note page (uses MarkdownRenderer)
│   │   ├── NotePreview.vue        ← Note snippet
│   │   ├── VideoDetail.vue        ← Full video page
│   │   ├── VideoPreview.vue       ← Video thumbnail
│   │   ├── InteractiveDetail.vue  ← Full interactive page (uses InteractiveEmbed)
│   │   ├── InteractivePreview.vue ← Interactive thumbnail
│   │   ├── AdminOverlay.vue       ← Edit/delete controls
│   │   └── AdminFab.vue           ← Floating "New Item" button
│   │
│   └── collections/                [FUTURE - Spec 007]
│       ├── CollectionCard.vue
│       ├── CollectionGrid.vue
│       └── TagQueryBuilder.vue
│
├── theme/
│   ├── components/                 🔧 PRIMITIVE COMPONENTS (Library Wrappers)
│   │   ├── ImageViewer.vue        ← PhotoSwipe lightbox wrapper
│   │   ├── AudioPlayer.vue        ← Howler.js audio player wrapper
│   │   ├── MarkdownRenderer.vue   ← marked + DOMPurify wrapper
│   │   └── InteractiveEmbed.vue   ← Sandboxed iframe wrapper
│   │
│   └── services/
│       └── typeRegistry.js        ← Type metadata & validation
│
├── composables/                    🪝 SHARED HOOKS
│   └── useCreateMode.js           ← Dev vs production detection
│
├── services/                       💼 DATA LAYER
│   ├── items.js                   ← Item CRUD operations
│   └── validators.js              ← Type-specific validation
│
├── loaders/                        📦 VITEPRESS DATA
│   └── items.data.js              ← Build-time data loading
│
└── utils/                          🛠️ HELPERS
    └── slug.js                    ← URL slug generation
```

---

## Component Dependency Flow

```
┌─────────────────────────────────────────────────────────────┐
│  Pages (Markdown files in docs/)                             │
│  ├── items/index.md                                          │
│  └── items/[slug].md                                         │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Feature Components (components/items/)                      │
│  ├── ItemCard.vue                                            │
│  ├── *Detail.vue  ← Import primitives using @primitives/*   │
│  └── *Preview.vue                                            │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Primitive Components (theme/components/)                    │
│  ├── ImageViewer.vue      (PhotoSwipe)                       │
│  ├── AudioPlayer.vue      (Howler.js)                        │
│  ├── MarkdownRenderer.vue (marked + DOMPurify)               │
│  └── InteractiveEmbed.vue (iframe)                           │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Third-Party Libraries (node_modules/)                       │
│  ├── photoswipe                                              │
│  ├── howler                                                  │
│  ├── marked                                                  │
│  └── dompurify                                               │
└─────────────────────────────────────────────────────────────┘
```

**Rule**: Dependencies flow DOWNWARD only (no circular imports)

---

## Import Examples with Path Aliases

### ✅ CORRECT - Feature imports primitive

```vue
<!-- components/items/ImageDetail.vue -->
<script setup>
import ImageViewer from '@primitives/ImageViewer.vue';
import { useCreateMode } from '@composables/useCreateMode.js';
import { itemsService } from '@services/items.js';
</script>
```

### ✅ CORRECT - Page imports feature component

```vue
<!-- docs/items/[slug].md or .vue -->
<script setup>
import ImageDetail from '@components/items/ImageDetail.vue';
import ItemCard from '@components/items/ItemCard.vue';
</script>
```

### ❌ WRONG - Primitive imports feature

```vue
<!-- theme/components/ImageViewer.vue -->
<script setup>
import ImageDetail from '@components/items/ImageDetail.vue'; // ❌ NO!
</script>
```

### ❌ WRONG - Relative path hell

```vue
<script setup>
import ImageViewer from '../../../theme/components/ImageViewer.vue'; // ❌ Use @primitives!
</script>
```

---

## Naming Conventions

### Primitives (theme/components/)
- **Pattern**: `{Thing}.vue` (noun, no suffix)
- **Examples**: `ImageViewer`, `AudioPlayer`, `MarkdownRenderer`
- **Props**: Generic (`src`, `content`, `url`)
- **Rule**: ONE job, wraps ONE library

### Features (components/{domain}/)
- **Pattern**: `{Entity}{Purpose}.vue`
- **Examples**: `ItemCard`, `ImageDetail`, `CollectionGrid`
- **Suffixes**: `Detail`, `Preview`, `Card`, `Grid`, `Editor`, `Overlay`
- **Props**: Domain entities (`item`, `collection`)
- **Rule**: Business logic, uses primitives

---

## Path Aliases Reference

```typescript
// Available aliases (from config.mts)
@components    → docs/.vitepress/components
@primitives    → docs/.vitepress/theme/components
@services      → docs/.vitepress/services
@utils         → docs/.vitepress/utils
@composables   → docs/.vitepress/composables
```

---

## Checklist for Adding New Components

### Adding a Primitive Component:
1. ✅ Does it wrap a third-party library?
2. ✅ Does it have ZERO business logic?
3. ✅ Would other features want to use it?
4. → Place in `theme/components/`

### Adding a Feature Component:
1. ✅ Does it handle business logic?
2. ✅ Does it use domain entities (Item, Collection)?
3. ✅ Is it specific to one feature area?
4. → Place in `components/{domain}/`

### Unsure?
- **Ask**: "Would this component exist without Items/Collections?"
  - **Yes** → Primitive (theme/)
  - **No** → Feature (components/)

---

## Migration Status

✅ Path aliases added to `config.mts`
✅ All Detail components updated to use `@primitives/*`
✅ Component structure documented
✅ Pattern established for future development

**Ready for Spec 007!** The architecture is clean and scalable.