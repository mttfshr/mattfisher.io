# Workspace Cleanup Plan for spec-kit Branch

**Date**: 2025-10-26  
**Purpose**: Archive existing VitePress implementation and create clean workspace for spec-driven rebuild

## Current State

- Branch: `spec-kit`
- Large VitePress implementation with plugins, services, components
- Content files in `docs/` (pins, log, notes, workbook, etc.)
- 13 specs with complete Phase 1 planning artifacts

## Goals

1. **Preserve content** - Keep all actual site content (markdown files, media)
2. **Archive implementation** - Move existing code to archive directory
3. **Clean foundation** - Minimal VitePress setup for spec implementation
4. **Reference access** - Keep old code accessible for pattern reference

## What to Keep (Reference Only)

```
docs/
├── pins/           # Content files (keep)
├── log/            # Content files (keep)
├── notes/          # Content files (keep)
├── workbook/       # Content files (keep)
├── public/         # Static assets (keep)
├── index.md        # Homepage (keep)
├── 404.md          # Error page (keep)
└── profile/        # Profile content (keep)
```

## What to Archive (Move to archive/)

```
docs/.vitepress/
├── plugins/                    → archive/vitepress/plugins/
├── utils/                      → archive/vitepress/utils/
├── theme/                      → archive/vitepress/theme/
│   ├── components/ (existing)  
│   ├── composables/ (existing)
│   └── styles/ (existing)
├── config.mts (existing)       → archive/vitepress/config.mts.old
└── data/ (existing)            → archive/vitepress/data/

Root level:
├── scripts/ (existing impl)    → archive/scripts/
├── project/ (docs)             → archive/project/
├── tests/ (existing)           → archive/tests/
├── playwright-report/          → archive/playwright-report/
├── test-results/               → archive/test-results/
└── *.js test files             → archive/test-files/
```

## What to Remove (Build artifacts)

```
docs/.vitepress/
├── cache/       # VitePress cache
└── dist/        # Build output

node_modules/    # Will be reinstalled
```

## What to Create (Fresh minimal setup)

```
docs/.vitepress/
├── config.mts                  # Minimal VitePress config
├── theme/
│   ├── index.ts                # Theme entry point
│   └── styles/
│       └── base.css            # Minimal base styles
└── data/                       # For future data loaders

Root level:
├── workspace.db                # SQLite database (fresh)
├── .gitignore                  # Updated for new structure
└── package.json                # Clean dependencies
```

## Implementation Steps

### Step 1: Create Archive Directory
```bash
mkdir -p archive/vitepress
mkdir -p archive/scripts
mkdir -p archive/project
mkdir -p archive/tests
mkdir -p archive/test-files
```

### Step 2: Archive VitePress Implementation
```bash
# Archive VitePress code (not content)
mv docs/.vitepress/plugins archive/vitepress/
mv docs/.vitepress/utils archive/vitepress/
mv docs/.vitepress/theme archive/vitepress/theme-old
mv docs/.vitepress/config.mts archive/vitepress/config.mts.old
[ -d docs/.vitepress/data ] && mv docs/.vitepress/data archive/vitepress/

# Archive root-level implementation
mv scripts archive/scripts-old
mv project archive/
mv tests archive/
mv test-results archive/
mv playwright-report archive/

# Archive test files
mv test-*.js archive/test-files/ 2>/dev/null || true
mv test-*.html archive/test-files/ 2>/dev/null || true
```

### Step 3: Clean Build Artifacts
```bash
rm -rf docs/.vitepress/cache
rm -rf docs/.vitepress/dist
rm -rf node_modules
```

### Step 4: Create Fresh Foundation

**4a. Minimal VitePress Config**
```typescript
// docs/.vitepress/config.mts
import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Matt Fisher',
  description: 'Personal website and creative portfolio',
  
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' }
    ],
    
    socialLinks: [
      // Add as needed
    ]
  }
})
```

**4b. Minimal Theme Entry**
```typescript
// docs/.vitepress/theme/index.ts
import DefaultTheme from 'vitepress/theme'
import './styles/base.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // Future: Register global components here
  }
}
```

**4c. Base Styles**
```css
/* docs/.vitepress/theme/styles/base.css */
:root {
  /* Minimal CSS variables */
  --vp-c-brand: #3b82f6;
  --vp-c-brand-light: #60a5fa;
  --vp-c-brand-dark: #2563eb;
}

/* Reset */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  line-height: 1.5;
}
```

**4d. Clean package.json**
```json
{
  "name": "mattfisher.io",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "docs:dev": "vitepress dev docs",
    "docs:build": "vitepress build docs",
    "docs:preview": "vitepress preview docs"
  },
  "devDependencies": {
    "vitepress": "^1.6.3",
    "vue": "^3.5.13"
  },
  "dependencies": {
    "better-sqlite3": "^11.8.0"
  }
}
```

### Step 5: Update .gitignore
```
# VitePress
docs/.vitepress/cache
docs/.vitepress/dist

# Dependencies
node_modules

# Environment
.env
.env.local

# Build artifacts
workspace.db

# Archives (keep in repo for reference)
# archive/

# OS
.DS_Store
```

### Step 6: Create Fresh Database
```sql
-- workspace.db will be created fresh as specs are implemented
-- No pre-existing schema
```

### Step 7: Commit Archive State
```bash
git add archive/
git add docs/.vitepress/config.mts
git add docs/.vitepress/theme/
git add package.json
git add .gitignore
git commit -m "chore: archive existing implementation, create clean workspace

- Archived VitePress plugins, utils, theme to archive/
- Archived scripts, tests, project docs
- Kept all content files (pins, log, notes, workbook)
- Created minimal VitePress foundation
- Ready for spec-driven rebuild"
```

## Post-Cleanup Verification

### Content Preserved ✓
```bash
ls docs/pins/       # Should show pin content
ls docs/log/        # Should show log entries
ls docs/notes/      # Should show notes
ls docs/workbook/   # Should show workbook items
ls docs/public/     # Should show static assets
```

### Archive Accessible ✓
```bash
ls archive/vitepress/plugins/      # Old plugins
ls archive/vitepress/utils/        # Old services
ls archive/vitepress/theme-old/    # Old components
ls archive/scripts-old/             # Old scripts
```

### Clean Foundation ✓
```bash
npm install                         # Fresh install
npm run docs:dev                    # Should start clean dev server
# Visit http://localhost:5173       # Should show minimal homepage
```

## Reference During Implementation

When implementing specs, reference archived code:

```bash
# Example: Implementing Spec 001 pin service
cat archive/vitepress/utils/services/content/pins.js

# Example: Checking old video thumbnail plugin
cat archive/vitepress/plugins/videoThumbnails/index.js

# Example: Old component patterns
ls archive/vitepress/theme-old/components/
```

## Benefits

1. **Clean slate** - No legacy code interfering with spec implementation
2. **Reference available** - All old code accessible for patterns/ideas
3. **Content safe** - No content lost, all markdown files preserved
4. **Version controlled** - Archive committed to git, can always revert
5. **Spec-driven** - Can now implement specs in recommended order
6. **No conflicts** - New implementation won't conflict with old code

## Next Steps After Cleanup

1. Verify clean workspace builds: `npm run docs:build`
2. Review implementation order from earlier analysis
3. Start with Spec 006 (styling) or Spec 001 (core infrastructure)
4. Implement specs one at a time with task creation
5. Reference archived code for patterns as needed

---

**Status**: Plan ready for execution
**Estimated Time**: 30-45 minutes
**Risk**: Low (all content preserved, archive committed to git)
