# Visual System Architecture

**Purpose**: Visual diagrams of the mattfisher.io system  
**Audience**: Quick reference for developers  
**Format**: ASCII diagrams (readable in any text editor)

---

## System Overview

```
┌─────────────────────────────────────────────────────────┐
│                    mattfisher.io                        │
│              Personal Creative Portfolio                │
└─────────────────────────────────────────────────────────┘
                          │
          ┌───────────────┴───────────────┐
          ▼                               ▼
┌──────────────────────┐       ┌──────────────────────┐
│   CREATE MODE        │       │    SHOW MODE         │
│   (Local Dev)        │       │    (Static Build)    │
├──────────────────────┤       ├──────────────────────┤
│ • Full CRUD          │       │ • Read-only          │
│ • Private workspace  │       │ • Public portfolio   │
│ • Spatial canvas     │       │ • Collection views   │
│ • All items visible  │       │ • Public items only  │
│ • Import bookmarks   │       │ • Workbook viewer    │
│ • Admin UI overlay   │       │ • Chronological log  │
└──────────────────────┘       └──────────────────────┘
          │                               ▲
          └──────── VitePress Build ──────┘
                   (filters WHERE public = 1)
```

---

## Database Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    SQLite Database                        │
│                  (data/mattfisher.db)                     │
└──────────────────────────────────────────────────────────┘
                          │
          ┌───────────────┼───────────────┬──────────────┐
          ▼               ▼               ▼              ▼
    ┌─────────┐   ┌──────────────┐  ┌──────────┐  ┌──────────┐
    │  items  │   │ collections  │  │positions │  │items_fts │
    │ (Spec   │   │   (Spec      │  │ (Spec    │  │ (Spec    │
    │  010)   │   │    007)      │  │  001)    │  │  001)    │
    └─────────┘   └──────────────┘  └──────────┘  └──────────┘
         │                │               │
         │                │               │
         └────────┬───────┴───────┬───────┘
                  ▼               ▼
           8 Content Types   Tag Queries
           ───────────────   ────────────
           video             AND/OR/NOT
           image             expressions
           sound             on item tags
           interactive
           post
           note
           pin
           log
```

---

## Spec Dependency Graph

```
                    FOUNDATION LAYER (Tier 0)
    ┌───────────────────────────────────────────────┐
    │                                               │
    ▼                                               ▼
┌────────────┐                              ┌────────────┐
│  Spec 010  │                              │  Spec 007  │
│Multi-Type  │                              │ Collection │
│Creative    │◄─────────────────────────────┤ Visibility │
│  Work      │     items table defines      │   Model    │
└────────────┘      collections need        └────────────┘
    │                                               │
    └───────────────────┬───────────────────────────┘
                        │
            SPATIAL LAYER (Tier 1)
                        │
                        ▼
                ┌────────────┐
                │  Spec 001  │
                │ Idea-Space │
                │  Explorer  │
                └────────────┘
                        │
        ┌───────────────┼───────────────┬──────────────┐
        │               │               │              │
  CONTENT POPULATION (Tier 2 - Parallel)               │
        │               │               │              │
        ▼               ▼               ▼              ▼
    ┌───────┐      ┌────────┐      ┌────────┐    ┌────────┐
    │Spec   │      │Spec    │      │Spec    │    │Spec    │
    │002    │      │005     │      │011     │    │008     │
    │Bookmark│     │Microblog│     │Notes   │    │Sharing │
    └───────┘      └────────┘      └────────┘    └────────┘
        │               │               │              │
        └───────────────┼───────────────┴──────────────┘
                        │
          PRESENTATION LAYER (Tier 3)
                        │
        ┌───────────────┴───────────────┐
        ▼                               ▼
    ┌───────────┐                  ┌────────────┐
    │ Spec 012  │                  │  Spec 013  │
    │ Workbook  │                  │Collection  │
    │   View    │                  │    Nav     │
    └───────────┘                  └────────────┘
```

---

## Content Type Hierarchy

```
                        items table
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
   CREATIVE WORK         RESEARCH           WRITING
        │                   │                   │
    ┌───┴────┬──────┬──────┤              ┌────┴────┐
    ▼        ▼      ▼      ▼              ▼         ▼
  video   image  sound  interactive     post      note
                                          │
                                          ▼
                         ┌────────────────┴────────┐
                         │                         │
                    PUBLIC FACING            KNOWLEDGE BASE
                    (polished)               (rough notes)
                         │                         │
                         ▼                         ▼
                   Spec 005                  Spec 011
                  (Microblog)                (Notes)
                         │                         │
                         └─────────┬───────────────┘
                                   │
                              type='log'
                         (chronological)
```

---

## Collection System Flow

```
USER ACTION                       SYSTEM BEHAVIOR
──────────────────────────────────────────────────────────

1. Create Collection
   └─> Enter name: "Music"
       └─> Generate slug: "music"
           └─> Define tag query:
               { "type": "tag", "value": "music" }
                   │
                   ▼
2. Save Collection ──────────> INSERT INTO collections
   (visibility = private)       (id=1, slug="music")
                                        │
                                        ▼
3. System Auto-Populates ───────> Evaluate tag query
   └─> Query all items              against all items
       └─> Filter by tags               │
           └─> Match items              ▼
               with #music          [item1, item5, item9]
                   │                     │
                   ▼                     ▼
4. Items Appear ─────────────────> No new rows in items!
   in Collection                   (items exist already)
   (dynamic membership)                  │
                                        ▼
5. Position Items ──────────────> INSERT INTO positions
   on Canvas                       (collection_id=1,
   (drag to x, y)                   item_id=1, x=100, y=200)
                                        │
                                        ▼
6. View Collection ──────────────> SELECT items + positions
   in Show Mode                    WHERE collection.public = 1
   (if public)                     AND items.public = 1
```

---

## Data Flow: Create Mode → Show Mode

```
┌─────────────────────────────────────────────────────────┐
│                   CREATE MODE (Dev)                     │
└─────────────────────────────────────────────────────────┘
                          │
         User creates/edits items, collections
                          │
                          ▼
            ┌──────────────────────────────┐
            │  SQLite Database (Local)     │
            │  • items (public=0 or 1)     │
            │  • collections (private)     │
            │  • positions                 │
            └──────────────────────────────┘
                          │
              npm run build (VitePress)
                          │
                          ▼
            ┌──────────────────────────────┐
            │    Data Loaders Filter       │
            │  WHERE public = 1            │
            │  (build-time privacy)        │
            └──────────────────────────────┘
                          │
                          ▼
            ┌──────────────────────────────┐
            │   Static HTML/CSS/JS         │
            │   (dist/ directory)          │
            │   • Only public items        │
            │   • No private data          │
            └──────────────────────────────┘
                          │
                   git push → deploy
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              SHOW MODE (Production)                     │
│            Static site on Cloudflare Pages              │
└─────────────────────────────────────────────────────────┘
```

---

## Tag Query Evaluation

```
INPUT: Collection with tag query AST
       Items with tags array

EXAMPLE COLLECTION:
{
  "name": "Experimental Music",
  "tag_query": {
    "operator": "AND",
    "operands": [
      {"type": "tag", "value": "music"},
      {
        "operator": "OR",
        "operands": [
          {"type": "tag", "value": "ambient"},
          {"type": "tag", "value": "experimental"}
        ]
      }
    ]
  }
}

EVALUATION ALGORITHM:
┌────────────────────────────────────────────┐
│ function evaluateTagQuery(itemTags, ast)  │
├────────────────────────────────────────────┤
│  if ast.type === "tag":                   │
│    return itemTags.includes(ast.value)    │
│                                            │
│  if ast.operator === "AND":               │
│    return all operands match              │
│                                            │
│  if ast.operator === "OR":                │
│    return any operand matches             │
│                                            │
│  if ast.operator === "NOT":               │
│    return operand does NOT match          │
└────────────────────────────────────────────┘

EXAMPLE ITEMS:
Item 1: ["music", "ambient", "drone"]      → ✓ MATCH
Item 2: ["music", "jazz"]                  → ✗ NO MATCH
Item 3: ["music", "experimental", "noise"] → ✓ MATCH
Item 4: ["ambient", "experimental"]        → ✗ NO MATCH (missing "music")
```

---

## Spatial Canvas Architecture

```
┌─────────────────────────────────────────────────────────┐
│              IdeaSpaceCanvas.vue                        │
│                (Main Component)                         │
└─────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
  ┌──────────┐     ┌──────────┐     ┌──────────┐
  │ Konva.js │     │ Item     │     │ Canvas   │
  │ Stage    │     │Thumbnails│     │ Controls │
  │ & Layer  │     │          │     │          │
  └──────────┘     └──────────┘     └──────────┘
        │                 │                 │
        │                 │                 │
        └─────────────────┼─────────────────┘
                          │
                          ▼
            ┌──────────────────────────────┐
            │   ideaSpaceService.js        │
            │   • positionItem()           │
            │   • getCollectionItems()     │
            │   • updateViewportState()    │
            │   • autoLayoutItems()        │
            └──────────────────────────────┘
                          │
                          ▼
            ┌──────────────────────────────┐
            │  collection_positions table  │
            │  (x, y, z_index per item)    │
            └──────────────────────────────┘

INTERACTION FLOW:
1. User drags item ──> Update local state (optimistic)
2. After 300ms ─────> Save to DB (debounced)
3. Pan/zoom ────────> Update viewport state
4. After 500ms ─────> Save viewport to DB
```

---

## Implementation Timeline

```
Week 1: Phase 0 (Setup)
├─ Create database structure
├─ Setup migrations
├─ Install dependencies
└─ Configure test framework
    │
    ▼
Weeks 2-3: Spec 010 (Multi-Type Creative Work)
├─ Items table with 8 types
├─ Type registry & validation
├─ CRUD services
└─ Type-specific Vue components
    │
    ▼
Week 4: Spec 007 (Collection Visibility)
├─ Collections table
├─ Tag query parser
├─ Collection CRUD
└─ Build-time filtering
    │
    ▼
Week 5: Spec 001 (Idea-Space Explorer)
├─ Konva.js canvas
├─ collection_positions table
├─ Drag & drop
├─ Pan/zoom
└─ FTS search
    │
    ├──────────────┬──────────────┬──────────────┐
    ▼              ▼              ▼              ▼
Weeks 6-11: Content Population (Parallel)
│              │              │              │
Spec 002       Spec 005       Spec 011       Spec 008
Bookmark       Microblog      Notes          Sharing
Sync           View           System         & Bluesky
    │              │              │              │
    └──────────────┴──────────────┴──────────────┘
                          │
                          ▼
Weeks 12-13: Presentation Views
├─ Spec 012 (Workbook full-screen viewer)
└─ Spec 013 (Collection navigation)
    │
    ▼
Weeks 14-16: Polish (Optional)
└─ Specs 003, 004, 006, 009

TOTAL: 12-16 weeks to production-ready system
MVP: 4-5 weeks (Foundation only)
```

---

## Key Takeaways

```
┌─────────────────────────────────────────────────────────┐
│                   CRITICAL INSIGHTS                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1. Spec 010 is THE foundation (items table)           │
│     • All content types defined here                    │
│     • Must be implemented FIRST                         │
│                                                         │
│  2. Single items table (not separate tables)           │
│     • Type enum + JSON data column                      │
│     • Enables mixed-type collections                    │
│                                                         │
│  3. Tag-based collections (not manual)                 │
│     • Boolean queries (AND/OR/NOT)                      │
│     • Auto-population via saved searches                │
│                                                         │
│  4. Build-time privacy (not runtime)                   │
│     • WHERE public = 1 in data loaders                  │
│     • Zero risk of leakage                              │
│                                                         │
│  5. Spatial layer is additive (not foundational)       │
│     • Spec 001 adds canvas on top of 010+007            │
│     • Positions stored separately                       │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

**Document Version**: 1.0.0  
**Last Updated**: 2025-10-26  
**Purpose**: Quick visual reference for system architecture
