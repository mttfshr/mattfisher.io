# ADR 006: Storage Architecture for Pin Data (SUPERSEDED)

**Status**: Superseded (2025-10-22)
**Date**: 2025-10-21
**Superseded By**: [ADR-006-storage-architecture.md](../ADR-006-storage-architecture.md)

---

**⚠️ ARCHIVED**: This version was based on incorrect assumptions (assumed choice between files and database types). After surveying actual repository content, a completely revised ADR was created. See the canonical version at `../ADR-006-storage-architecture.md` for the accepted decision (SQLite + JSON columns).

**Why superseded**: This version assumed files vs database, but actual content survey revealed we already have structured relational data in markdown serialization format. The problem was reframed and a clearer decision was made.

---
**Deciders**: Matt Fisher
**Related Specs**: 001 (Idea Space Explorer), 009 (Artist Support Links), all future specs
**Blocks**: Implementation planning for all data-dependent features

## Context and Problem Statement

We need to decide on the fundamental storage architecture for pin data (and all content entities) before proceeding with detailed implementation planning. The current implementation uses markdown/JSON files with VitePress, but this was an early prototype decision that may not scale to the full feature set envisioned.

**Key question**: Should we continue with file-based storage (markdown/JSON) or migrate to a database-backed approach?

**Why this matters now**:
- Spec 001 (Idea Space Explorer) defines the Pin data model that all other specs depend on
- Spec 009 (Artist Support Links) assumes VitePress + file-based storage in its planning
- Multiple upcoming specs (002, 006, 008) will have similar dependencies
- Changing storage architecture mid-implementation would be costly

**Constitution Principle at Stake**:
- **Principle I: Portability First** - "Content and its structure are portable by default, with minimal dependencies and human-readable formats where possible."

## Decision Drivers

### Must Have (Non-Negotiable)
1. **Portability**: Can export full dataset in open format
2. **Git-compatible**: Changes can be version controlled
3. **Vue compatibility**: Can use Vue 3 components in public views
4. **Dev/Production separation**: Dev-time tooling separate from public views
5. **Constitution compliance**: Aligns with all 5 principles

### Should Have (Important)
6. **Query capabilities**: Support complex searches (e.g., "pins with tag X AND support link platform Y")
7. **Relationship modeling**: Handle collections ↔ pins ↔ tags cleanly
8. **Performance at scale**: Handle 5000+ pins without degradation
9. **Developer UX**: Fast iteration, clear debugging, simple mental model
10. **Migration path**: Can evolve without complete rewrites

### Nice to Have (Desirable)
11. **Direct file editing**: Can edit data without running an app
12. **Zero build dependencies**: No database server setup required
13. **Familiar tools**: Use existing ecosystem (VitePress, markdown, etc.)

## Options Considered

### Option A: File-Based Storage (Current - Markdown/JSON + VitePress)

**Architecture**:
```
docs/.vitepress/pins/
├── pin-001.json          # JSON file per pin
├── pin-002.json
└── ...

docs/
├── index.md              # Markdown content
├── collections/
│   └── jazz.md           # Collection pages
```

**How it works**:
- Dev mode: Edit JSON files directly or via Vue dev tools
- Build: VitePress reads JSON, generates static HTML with Vue components
- Public: Static HTML + Vue components (SSG, not SSR)

**Pros**:
- ✅ **Portability**: Raw files, no export needed (human-readable JSON)
- ✅ **Git-compatible**: Every change tracked automatically
- ✅ **Zero dependencies**: No database server, just Node.js
- ✅ **Direct editing**: Can edit JSON in any text editor
- ✅ **Existing work**: ~80% of VitePress/Vue work is reusable
- ✅ **Constitution compliant**: Strong alignment with Principle I

**Cons**:
- ❌ **Query limitations**: Complex searches require loading all files, filtering in memory
- ❌ **Relationship modeling**: Manual foreign key tracking (pin IDs in collection files)
- ❌ **Atomic updates**: Read file → parse → modify → write (race conditions possible)
- ❌ **Performance at scale**: 1000+ files = slow file I/O
- ❌ **Data integrity**: No schema enforcement, easy to create invalid JSON

**Example - Complex Query Challenge**:
```javascript
// Find all pins with tag "jazz" AND a Bandcamp support link
// Requires: Read all 500 JSON files, parse, filter in memory
const allPins = await loadAllPins(); // Slow!
const results = allPins.filter(p =>
  p.tags.includes('jazz') &&
  p.supportLinks?.some(l => l.platform === 'Bandcamp')
);
```

**Existing Work Assessment**:
- Vue components (theme/components/): **Portable** to any Vue SSG
- VitePress config/plugins: **Not portable** (VitePress-specific)
- Markdown content: **Portable** (any SSG can consume)
- JSON data files: **Portable** (can import to database)
- **Estimate**: ~70% of existing work is reusable if we switch

---

### Option B: Graph Database (Neo4j, ArangoDB)

**Architecture**:
```
data/
└── neo4j/                # Neo4j database (or ArangoDB)
    ├── data/
    └── logs/

dev-tools/
└── graph-explorer/       # Visual graph editor
    ├── NodeEditor.vue
    └── RelationshipViz.vue

dist/                     # Generated static site
├── index.html
└── ...
```

**How it works**:
- Dev mode: Neo4j graph database with visual node/edge editor
- Data model: Nodes (Pin, Collection, Tag) and Relationships (CONTAINS, HAS_TAG, HAS_SUPPORT_LINK)
- Build: Export graph to JSON, generate static site
- Public: Static HTML + Vue components

**Pros**:
- ✅ **Many-to-many native**: Collections ↔ Pins ↔ Tags modeled as graph edges (no join tables)
- ✅ **Relationship metadata**: Store pin position per-collection on the CONTAINS relationship
- ✅ **Traversal queries**: "Find all pins in collection X with tag Y" is natural Cypher query
- ✅ **Visual thinking**: Graph database matches spatial/relationship-heavy mental model
- ✅ **Flexible schema**: Easy to add new node types and relationships
- ✅ **Performance at scale**: Graph traversals are O(1) per hop (not O(n) like files)

**Cons**:
- ❌ **Complexity**: Neo4j/ArangoDB is heavier than SQLite (requires Java for Neo4j)
- ❌ **Learning curve**: Cypher query language (Neo4j) or AQL (ArangoDB) unfamiliar
- ❌ **Portability concern**: Binary graph database, export to JSON required
- ❌ **Deployment**: Neo4j server process (not just a file like SQLite)
- ❌ **Overkill risk**: If relationships are simple, graph DB may be over-engineered

**Data Model Example**:
```cypher
// Nodes
(p:Pin {id: 'pin-001', title: 'Jazz Album', url: '...'})
(c:Collection {id: 'coll-001', name: 'Favorite Jazz', visibility: 'public'})
(t:Tag {name: 'jazz'})
(sl:SupportLink {platform: 'Bandcamp', url: '...'})

// Relationships (edges)
(c)-[:CONTAINS {x: 100, y: 200, addedAt: '2025-10-21'}]->(p)
(p)-[:HAS_TAG]->(t)
(p)-[:HAS_SUPPORT_LINK]->(sl)
```

**Example Query - Complex Relationship Traversal**:
```cypher
// Find all public collections containing pins with tag "jazz" AND Bandcamp support link
MATCH (c:Collection {visibility: 'public'})-[:CONTAINS]->(p:Pin)-[:HAS_TAG]->(t:Tag {name: 'jazz'})
WHERE EXISTS((p)-[:HAS_SUPPORT_LINK]->(:SupportLink {platform: 'Bandcamp'}))
RETURN c.name, p.title, p.url
```

**When to Choose This**:
- ✅ You expect heavy cross-referencing (pins in 5+ collections each)
- ✅ Relationship metadata is important (pin position per collection context)
- ✅ You want visual graph editor for exploring connections
- ✅ Spatial/relationship thinking is core to your mental model

**Constitution Alignment**:
- ⚠️ Principle I (Portability): Requires export to JSON (Cypher export is also possible)
- ✅ Can export full graph to JSON with relationships intact
- ⚠️ Not "human-readable by default" but relationships are explicit

---

### Option C: Document Database (MongoDB, CouchDB)

**Architecture**:
```
data/
└── mongodb/              # MongoDB (or CouchDB with JSON files)
    ├── pins/
    │   ├── pin-001.json  # Self-contained documents
    │   └── pin-002.json
    └── collections/
        └── coll-001.json

dev-tools/
└── document-editor/      # JSON document editor
    └── PinEditor.vue

dist/                     # Generated static site
├── index.html
└── ...
```

**How it works**:
- Dev mode: MongoDB or CouchDB (CouchDB is actually file-based JSON)
- Data model: JSON documents with embedded arrays or ID references
- Build: Export documents to JSON (trivial for CouchDB, simple for MongoDB)
- Public: Static HTML + Vue components

**Pros**:
- ✅ **JSON-native**: Documents are already JSON (easy export, human-readable)
- ✅ **Flexible schema**: No rigid schema, easy to evolve documents
- ✅ **Self-contained entities**: Pin document has all its data (title, URL, tags, support links)
- ✅ **CouchDB option**: CouchDB stores documents as JSON files (hybrid file/DB approach)
- ✅ **Query flexibility**: MongoDB aggregation pipeline for complex queries
- ✅ **Constitution friendly**: JSON export is trivial and lossless

**Cons**:
- ❌ **Many-to-many complexity**: Collections ↔ Pins requires manual management (array of IDs)
- ❌ **Denormalization vs duplication**: Either duplicate data or manually join via IDs
- ❌ **Complex queries harder**: Aggregation pipelines are verbose for multi-hop relationships
- ❌ **Relationship integrity**: No foreign keys (easy to create orphaned references)
- ⚠️ **MongoDB deployment**: MongoDB server required (though lightweight)

**Data Model Example (Embedded)**:
```json
// Pin document (embedded approach)
{
  "_id": "pin-001",
  "title": "Jazz Album",
  "url": "https://...",
  "visibility": "public",
  "collectionIds": ["coll-001", "coll-002"],  // References (manual join)
  "tags": ["jazz", "music"],                   // Embedded
  "supportLinks": [                            // Embedded
    {"platform": "Bandcamp", "url": "..."}
  ],
  "spatialPositions": {                        // Position per collection
    "coll-001": {"x": 100, "y": 200},
    "coll-002": {"x": 50, "y": 75}
  }
}

// Collection document
{
  "_id": "coll-001",
  "name": "Favorite Jazz",
  "visibility": "public",
  "pinIds": ["pin-001", "pin-002"]  // References (manual join)
}
```

**Example Query - Manual Join**:
```javascript
// Find all public collections containing pins with tag "jazz" AND Bandcamp support link
const matchingPins = await db.pins.find({
  tags: "jazz",
  "supportLinks.platform": "Bandcamp"
}).toArray();

const pinIds = matchingPins.map(p => p._id);

const publicCollections = await db.collections.find({
  visibility: "public",
  pinIds: { $in: pinIds }
}).toArray();
```

**CouchDB Variant**:
- CouchDB stores documents as individual JSON files (like your current approach)
- Adds indexing, querying, replication without losing file-based benefits
- **Hybrid**: Files + database index (best of both worlds?)

**When to Choose This**:
- ✅ You like JSON documents and want flexible schema
- ✅ Relationships are moderate (not too many cross-references)
- ✅ You want easy export/portability (JSON native)
- ✅ You're willing to manage many-to-many manually

**Constitution Alignment**:
- ✅ Principle I (Portability): Strong (JSON export is native format)
- ✅ Human-readable (JSON documents)
- ⚠️ Manual relationship management (no integrity enforcement)

---

### Option D: Relational Database (SQLite, PostgreSQL)

**Architecture**:
```
data/
└── mattfisher.db         # SQLite database file

dev-tools/
└── pin-manager/          # Dev UI for database editing
    ├── PinEditor.vue
    └── CollectionManager.vue

dist/                     # Generated static site
├── index.html
└── ...
```

**How it works**:
- Dev mode: SQLite database, edit via custom dev UI (Vue components)
- Build: Read from database, generate static HTML with SSG (Nuxt static, VitePress alternative, or custom Vite)
- Public: Static HTML + Vue components (same as Option A)

**Pros**:
- ✅ **Query capabilities**: SQL for complex searches (fast, expressive)
- ✅ **Relationship modeling**: Foreign keys, joins, constraints (database native)
- ✅ **Atomic updates**: ACID transactions, no race conditions
- ✅ **Performance at scale**: Indexes, query optimization (handles 10k+ pins)
- ✅ **Data integrity**: Schema enforcement, validation at database level
- ✅ **Developer UX**: Rich dev tools (database browser, query inspector)

**Cons**:
- ❌ **Portability reduced**: Database is binary (not human-readable), requires export step
- ❌ **Git compatibility**: Binary file diffs not useful, need export-to-JSON for version control
- ❌ **Migration cost**: Need to rebuild dev UI, data loading, possibly choose new SSG
- ❌ **Dependency added**: SQLite (though lightweight and ubiquitous)
- ❌ **Constitution tension**: Principle I prefers "human-readable formats where possible"

**Example - Complex Query Advantage**:
```sql
-- Same query as above, but fast and clean
SELECT p.* FROM pins p
JOIN pin_tags pt ON p.id = pt.pin_id
JOIN support_links sl ON p.id = sl.pin_id
WHERE pt.tag = 'jazz'
  AND sl.platform = 'Bandcamp';
```

**SSG Options**:
- **Nuxt 3 (static mode)**: Full-featured, large bundle, Vue 3 native
- **VitePress with database plugin**: Keep VitePress, load from DB instead of files
- **Astro**: Multi-framework, but less Vue-focused
- **Custom Vite + Vue SSG**: Lightweight, full control, more dev work

---

### Option E: Hybrid Approach (Database Dev, Export to Markdown Build)

**Architecture**:
```
data/
└── mattfisher.db         # SQLite database (dev mode)

docs/.vitepress/pins/
├── pin-001.json          # Exported JSON (build time)
└── ...

docs/
└── index.md              # VitePress content (unchanged)
```

**How it works**:
- Dev mode: SQLite database for rich queries and fast updates
- Build step: Export database to JSON files (one-time at build)
- Build: VitePress reads exported JSON (same as Option A)
- Public: Static HTML + Vue components (same as Option A)
- Version control: Commit exported JSON files, not database

**Pros**:
- ✅ **Best of both worlds**: Database queries in dev, file portability for build
- ✅ **Portability maintained**: Export is standard JSON (human-readable)
- ✅ **Git-compatible**: Version control exported JSON (meaningful diffs)
- ✅ **Keep VitePress**: No SSG migration needed
- ✅ **Query capabilities**: Full SQL in dev mode
- ✅ **Gradual migration**: Can implement incrementally

**Cons**:
- ❌ **Two storage systems**: Database AND files (complexity)
- ❌ **Export step required**: Build process more complex
- ❌ **Sync challenges**: Database is source of truth, exported files can drift
- ❌ **Git diffs noisy**: Large JSON files change frequently (many line diffs)
- ❌ **Partial solution**: Doesn't solve all problems of either approach

**Example Workflow**:
```bash
# Dev mode: Work with database
npm run dev  # Starts dev server + database-backed UI

# Build: Export to JSON, then build site
npm run export  # SQLite → JSON files
npm run docs:build  # VitePress build (reads JSON)

# Git: Commit exported JSON (not database)
git add docs/.vitepress/pins/*.json
git commit -m "Add new pins"
```

**Key Question**: Is the export step worth the dev-time database benefits?

---

### Option F: Defer Decision (Implement with Files, Migrate Later if Needed)

**Architecture**: Same as Option A (file-based)

**Strategy**:
- Implement specs 001-009 with markdown/JSON + VitePress
- Abstract storage behind service layer (e.g., `pins.js` with `loadPin()`, `savePin()`)
- Monitor for pain points (slow queries, relationship complexity)
- Migrate to database if/when file-based becomes limiting
- Migration cost deferred but accepted

**Pros**:
- ✅ **Start immediately**: No decision paralysis
- ✅ **Learn by doing**: Real usage data informs future decision
- ✅ **Service layer**: If abstracted well, migration is easier
- ✅ **Keep existing work**: No immediate migration cost
- ✅ **Validate assumptions**: May discover file-based is sufficient

**Cons**:
- ❌ **Technical debt risk**: May build on wrong foundation
- ❌ **Migration cost later**: Harder to migrate with more features built
- ❌ **Uncertainty**: Don't know if/when migration will be needed
- ❌ **Possible rework**: Features might need redesign for database

**Key Assumption**: File-based limitations (if any) won't appear until 500+ pins or complex relationship queries.

---

## Decision Criteria & Evaluation

### Criterion 1: Constitution Alignment

**Principle I: Portability First**
- "Content and its structure are portable by default, with minimal dependencies and human-readable formats **where possible**."

**Question**: Does "where possible" allow for a database if export is simple?

| Option | Compliance | Notes |
|--------|-----------|-------|
| **A (Files)** | ✅ Strong | Raw JSON files, zero export step |
| **B (Database)** | ⚠️ Conditional | Binary database, but JSON export trivial (`SELECT * → JSON`) |
| **C (Hybrid)** | ✅ Strong | Database in dev, but exported JSON is versioned/portable |
| **D (Defer)** | ✅ Strong | Start with files, reassess later |

**My interpretation**: Database doesn't violate Principle I if:
1. Export to open format (JSON) is simple (one command)
2. Export is lossless (no data lost)
3. Export is versioned (Git tracks human-readable JSON)

**Hybrid (Option C)** might be the sweet spot: Database power with file portability.

---

### Criterion 2: Query Complexity

**What queries do specs require?**

**From Spec 001 (Idea Space Explorer)**:
- Find pins by tag(s)
- Find pins in collection
- Find pins by visibility (public/private)
- Search pins by title/description

**From Spec 009 (Artist Support Links)**:
- Find pins with support links from platform X
- Find pins with linkType Y

**From Spec 007 (Collection Visibility Model)**:
- Find all collections containing pin X
- Find all pins in collection Y with tag Z

**Complexity Assessment**:

| Query Type | File-Based | Database |
|-----------|-----------|----------|
| Single pin by ID | ✅ Fast (`readFile`) | ✅ Fast (`SELECT WHERE id`) |
| All pins with tag X | ⚠️ Load all, filter | ✅ Fast (`SELECT JOIN`) |
| Pins in collection Y | ⚠️ Load collection + all pins | ✅ Fast (`SELECT JOIN`) |
| Tag X AND platform Y | ❌ Load all, double filter | ✅ Fast (`SELECT JOIN x2`) |
| Relationship queries | ❌ Manual joins in code | ✅ Native SQL joins |

**Question for you**: How often will you do complex queries vs simple lookups?
- If mostly browsing/adding pins → Files probably fine
- If frequently reorganizing/searching → Database shines

---

### Criterion 3: Scale Expectations

**How many pins do you expect?**

| Scale | File-Based Performance | Database Performance |
|-------|----------------------|---------------------|
| **10-50 pins** | ✅ Excellent (<50ms) | ✅ Excellent (<10ms) |
| **50-200 pins** | ✅ Good (50-200ms) | ✅ Excellent (<20ms) |
| **200-500 pins** | ⚠️ Acceptable (200-500ms) | ✅ Excellent (<50ms) |
| **500-1000 pins** | ❌ Slow (500ms-2s) | ✅ Good (50-100ms) |
| **1000+ pins** | ❌ Very slow (2s+) | ✅ Excellent (<200ms) |

**Question for you**: What's your realistic pin count in 1 year? 2 years?

**File-based tipping point**: ~500 pins is where load-all-files becomes painful.

---

### Criterion 4: Migration Cost

**What gets thrown away with each option?**

| Component | Option A (Keep) | Option B (Database) | Option C (Hybrid) |
|-----------|----------------|-------------------|------------------|
| **Vue components** | ✅ Keep all | ✅ Keep all | ✅ Keep all |
| **VitePress config** | ✅ Keep | ❌ Lose (new SSG) | ✅ Keep |
| **Markdown content** | ✅ Keep | ⚠️ Convert | ✅ Keep |
| **JSON data files** | ✅ Keep | ⚠️ Import to DB | ⚠️ Use as export target |
| **Dev tools** | ✅ Keep | ❌ Rebuild | ⚠️ Rebuild (DB UI) |

**Estimated migration effort**:
- **Option B (Full database)**: 1-2 weeks (rebuild dev UI, choose SSG, migrate data)
- **Option C (Hybrid)**: 3-5 days (add database layer, export script, keep VitePress)
- **Option D → B (Defer, then migrate)**: 2-3 weeks (migration cost + refactor cost)

---

### Criterion 5: Developer Experience

**Day-to-day workflow comparison**:

**Option A (Files)**:
```bash
# Add a pin
vim docs/.vitepress/pins/pin-042.json  # Direct file edit
npm run dev  # See changes

# Search for pins with tag "jazz"
grep -r "jazz" docs/.vitepress/pins/  # Unix tools work!

# Backup
git commit -am "Add jazz pins"  # Just Git
```

**Option B (Database)**:
```bash
# Add a pin
npm run dev  # Open dev UI, use form/modal
# OR
sqlite3 data/mattfisher.db "INSERT INTO pins ..."

# Search for pins with tag "jazz"
sqlite3 data/mattfisher.db "SELECT * FROM pins JOIN pin_tags WHERE tag='jazz'"

# Backup
npm run export  # Export to JSON
git commit -am "Add jazz pins"  # Commit exported JSON
```

**Option C (Hybrid)**:
```bash
# Add a pin (same as Option B)
npm run dev  # Dev UI with database

# Search for pins with tag "jazz" (same as Option B)
sqlite3 data/mattfisher.db "SELECT ..."

# Build
npm run export  # DB → JSON
npm run docs:build  # VitePress build

# Backup
git add docs/.vitepress/pins/*.json  # Commit exported files
git commit -m "Add jazz pins"
```

**Question for you**: Do you prefer:
- Direct file editing (Option A) - more Unix-like, editor-friendly
- App-based editing (Option B/C) - more GUI, form validation

---

## Constitution Deep-Dive: Principle I

Let me examine whether database storage violates **Principle I: Portability First**.

### Principle I Full Text
> "Content and its structure are portable by default, with minimal dependencies and human-readable formats **where possible**."

### Key Phrase: "Where Possible"

This suggests pragmatism, not absolutism. The principle doesn't say "always use human-readable formats" but rather "where possible."

**Interpretation**: If a database provides essential capabilities (query performance, relationship integrity) that file-based can't deliver at scale, AND if export to human-readable format is trivial, then it might still be compliant.

### Compliance Test Questions

1. **Can you export full dataset in open format?**
   - Files: Yes (already open JSON)
   - Database: Yes (JSON export via SQL, one command)
   - **Both pass ✅**

2. **Is export lossless?**
   - Files: Yes (no export needed)
   - Database: Yes (all data, all relationships preserved in JSON)
   - **Both pass ✅**

3. **Are minimal dependencies maintained?**
   - Files: Yes (just Node.js + npm)
   - Database: Mostly (adds SQLite, but it's ~600KB, no server required)
   - **Database acceptable ⚠️**

4. **Is it human-readable "where possible"?**
   - Files: Yes (JSON is human-readable)
   - Database: No (binary), but export is human-readable
   - **This is the tension ⚠️**

### My Opinion

**Database is conditionally compliant** with Principle I IF:
- JSON export is mandatory (documented in constitution implementation)
- Export is part of build process (never skip it)
- Exported JSON is what gets version controlled (not binary DB)

**Hybrid (Option C) is most compliant**: Database for dev, human-readable JSON for Git/build.

**Question for you**: Is "portable via export" acceptable, or must it be "portable by default without export step"?

If the latter, **Option A (files) or Option D (defer)** is required.

---

## Experiments to Run (Before Deciding)

If you're unsure, I recommend small spikes to gather data:

### Experiment 1: File-Based Query Performance (30 minutes)
**Goal**: Measure how slow file-based queries become at scale

**Method**:
1. Generate 500 fake pin JSON files
2. Time complex query: "Find all pins with tag X AND support link platform Y"
3. Repeat with 1000 files

**Success criteria**: If <500ms at 1000 pins, files might be fine

### Experiment 2: Database Export Simplicity (1 hour)
**Goal**: Verify JSON export is trivial

**Method**:
1. Create SQLite database with pin schema
2. Insert 10 test pins
3. Write export script: `sqlite3 → JSON files`
4. Measure export time, verify lossless

**Success criteria**: If export is <5s for 1000 pins and 100% lossless, database is viable

### Experiment 3: Hybrid Export to VitePress (2 hours)
**Goal**: Prove Option C (hybrid) works end-to-end

**Method**:
1. Create SQLite database
2. Write export script (DB → JSON files in `docs/.vitepress/pins/`)
3. Verify VitePress build still works
4. Measure build time increase

**Success criteria**: VitePress build works unchanged, export adds <10s to build time

---

## My Recommendation

Based on everything above, here's what I'd recommend:

### For Immediate Next Steps (This Session)
**Choose Option D (Defer)** with a **service layer abstraction**:

1. Continue with file-based (Option A) for now
2. **Critical**: Abstract storage behind `pins.js` service layer:
   ```javascript
   // pins.js - Abstract storage
   export async function loadPin(id) { /* ... */ }
   export async function savePin(pin) { /* ... */ }
   export async function queryPins(filter) { /* ... */ }
   ```
3. Implement spec 001 with files
4. Monitor for pain points (slow queries, relationship complexity)

**Why**: Start making progress, learn what you actually need, migrate later if justified.

### Trigger Points for Migration

Migrate to database (Option B or C) IF:
- ✅ You exceed 200 pins and queries feel slow
- ✅ You need complex relationship queries frequently
- ✅ You're spending significant time on manual relationship tracking
- ✅ File-based data integrity bugs become frequent

### For Long-Term (After Spec 001 Implementation)
Revisit this ADR in **2-3 months** (or after 200 pins) with real usage data:
- How many pins do you actually have?
- What queries are you running most?
- Have you hit file-based limitations?

Then decide Option B (full database) or stick with Option A (files).

### If You Want to Decide NOW
Run **Experiment 3 (Hybrid)** first:
- 2 hours to prototype
- If it works cleanly → Choose Option C (hybrid)
- If it feels clunky → Choose Option A (files) + defer

---

## Option Comparison Matrix

| Criterion | A: Files | B: Graph (Neo4j) | C: Document (Mongo/Couch) | D: Relational (SQLite) | E: Hybrid | F: Defer |
|-----------|----------|-----------------|---------------------------|----------------------|-----------|----------|
| **Many-to-Many Relations** | ⚠️ Manual | ✅ Native (edges) | ⚠️ Manual (IDs) | ✅ Join tables | Depends on DB | ⚠️ Manual |
| **Relationship Metadata** | ❌ Hard | ✅ On edges | ⚠️ In documents | ⚠️ Join table fields | Depends on DB | ❌ Hard |
| **Complex Queries** | ❌ Load all | ✅ Cypher (fast) | ⚠️ Aggregation | ✅ SQL (verbose) | Depends on DB | ❌ Load all |
| **Portability** | ✅ Native JSON | ⚠️ Export needed | ✅ Native JSON | ⚠️ Export needed | ✅ Export to JSON | ✅ Native JSON |
| **Human-Readable** | ✅ Yes | ❌ Binary | ✅ Yes (esp. Couch) | ❌ Binary | ⚠️ Export only | ✅ Yes |
| **Git-Friendly** | ✅ Text diffs | ❌ Binary diffs | ✅ Text diffs (Couch) | ❌ Binary diffs | ⚠️ Export diffs | ✅ Text diffs |
| **Performance (500+ pins)** | ❌ Slow | ✅ Excellent | ✅ Good | ✅ Excellent | ✅ Good-Excellent | ❌ Slow |
| **Setup Complexity** | ✅ Zero | ❌ High (Java) | ⚠️ Medium | ✅ Low (1 file) | ⚠️ Medium | ✅ Zero |
| **Learning Curve** | ✅ Minimal | ❌ Steep (Cypher) | ⚠️ Medium (queries) | ⚠️ Medium (SQL) | Depends on DB | ✅ Minimal |
| **Data Integrity** | ❌ None | ✅ Strong | ⚠️ Weak | ✅ Strong | Depends on DB | ❌ None |
| **Spatial Position Per Collection** | ❌ Hard to model | ✅ Perfect fit | ⚠️ Nested object | ⚠️ Join table | Depends on DB | ❌ Hard to model |
| **Migration Cost** | ✅ None | ❌ High | ⚠️ Medium | ⚠️ Medium | ⚠️ Medium | ⚠️ Deferred |
| **Constitution Principle I** | ✅ Strong | ⚠️ With export | ✅ Strong | ⚠️ With export | ✅ Strong | ✅ Strong |

## Data Model Fit Analysis

Based on spec analysis (see [ADR-006-data-model-analysis.md](./ADR-006-data-model-analysis.md)):

### Your Data Model Characteristics

1. **Many-to-many relationships dominate**:
   - Pins ↔ Collections (pin can be in 5+ collections)
   - Pins ↔ Tags (pin has 3+ tags, tag used in 50+ pins)
   - Collections ↔ Theme Tags

2. **Relationship metadata is important**:
   - Pin position (X/Y) is **per-collection context** (not global)
   - Date added to collection
   - Order within collection

3. **Traversal queries are frequent** (based on specs):
   - "Find all public collections containing pins with tag X"
   - "Find all pins in collection Y with support link platform Z"
   - "Find all collections this pin appears in"

4. **Self-contained entities with nested data**:
   - Pin has arrays (tags, supportLinks)
   - Collection has arrays (pinIds)

### Database Type Fitness Ranking

**For your specific data model:**

| Rank | Database Type | Reasoning |
|------|--------------|-----------|
| 🥇 **1st** | **Graph (Option B)** | Perfect fit for many-to-many + relationship metadata (position per collection on edge). Natural model for spatial/relational thinking. |
| 🥈 **2nd** | **Document (Option C)** | JSON-native, portable, flexible. Can handle moderate relationships with manual joins. CouchDB variant is file-based. |
| 🥉 **3rd** | **Relational (Option D)** | Strong data integrity, complex queries via SQL. Verbose JOINs, less intuitive for spatial data. |
| 4th | **Hybrid (Option E)** | Combines DB power with file portability, but adds complexity (two systems to maintain). |
| 5th | **Files (Option A)** | Great portability, but struggles with many-to-many and position-per-collection modeling. Performance degrades at scale. |
| 6th | **Defer (Option F)** | Kicks can down road. Good if uncertain, but may incur migration cost later. |

### Key Decision Point: Relationship Metadata

**Critical question**: Do pins have **different spatial positions in different collections**?

- **If YES** → Graph database (Option B) is **strongly recommended** (relationship metadata is first-class)
- **If NO** (position is global or per-pin) → Document (Option C) or Files (Option A) might suffice

**From Spec 007**: Collections are like "Pinterest boards" - suggests pins might be arranged differently in each collection context.

## Recommendation Matrix

### If You Value...

| Priority | Choose |
|----------|--------|
| **Portability above all** | **Option A** (Files) or **Option C** (Document - CouchDB) |
| **Relationship modeling + spatial thinking** | **Option B** (Graph) |
| **JSON-native + moderate relationships** | **Option C** (Document - MongoDB/CouchDB) |
| **Data integrity + complex queries** | **Option D** (Relational) |
| **Best of both worlds (willing to manage complexity)** | **Option E** (Hybrid) |
| **Speed to start + learn by doing** | **Option F** (Defer) |

### Quick Decision Tree

```
START: Do you need different pin positions in different collections?
  ├─ YES → Many-to-many is core?
  │    ├─ YES → Choose B (Graph) or E (Hybrid with graph)
  │    └─ NO → Choose D (Relational)
  └─ NO → How important is portability?
       ├─ Critical → Choose A (Files) or C (Document)
       └─ Moderate → Choose D (Relational) or E (Hybrid)
```

## Updated Questions (With New Options)

Original 10 questions remain, plus:

### Data Model Questions
11. **Do pins have different spatial positions in different collections?** (Same pin at X:100,Y:200 in Collection A, X:50,Y:75 in Collection B?)
12. **How many collections will a typical pin belong to?** (1? 3? 5+?)
13. **How many pins will a typical collection have?** (10? 50? 200+?)
14. **How often will you do relationship traversal queries?** (e.g., "find all collections containing this pin")

### Database Type Preferences
15. **Are you comfortable learning Cypher (Neo4j) or staying with SQL/JavaScript queries?**
16. **Do you want visual graph editing tools?** (Neo4j has excellent graph visualization)
17. **Is CouchDB's file-based JSON approach appealing?** (Hybrid of files + database index)

---

## Questions for You (Decision Checklist)

Please answer these to help finalize the decision:

### Scale & Usage
1. **How many pins do you expect in 1 year?** (10? 100? 1000?)
2. **How often will you do complex queries?** (Daily? Weekly? Rarely?)
3. **What's your most common workflow?** (Add pins? Search/reorganize? Export?)

### Preferences
4. **Do you prefer direct file editing or app-based editing?**
5. **How important is it to edit data without running an app?** (Critical? Nice-to-have? Don't care?)
6. **Are you willing to run an export step before every build?** (If hybrid)

### Constitution Interpretation
7. **Does "portability" require human-readable files by default, or is "exportable to JSON" sufficient?**
8. **Is SQLite dependency (lightweight, no server) acceptable, or does it violate "minimal dependencies"?**

### Risk Tolerance
9. **Would you rather start fast (files) and possibly migrate later, or architect for scale up-front (database)?**
10. **How much migration work are you willing to accept if you choose wrong?** (None? 1 week? 2 weeks?)

---

## Next Actions

1. **Answer the 10 questions above** (helps clarify what you actually need)
2. **Optionally run Experiment 3** (2 hours to prototype hybrid approach)
3. **Update this ADR with decision** (Option A/B/C/D + rationale)
4. **If database chosen**: Revise spec 001 plan (data model → database schema)
5. **If files chosen**: Continue with current spec 001 plan (JSON files)
6. **Resume spec 009 planning** (after spec 001 architecture is clear)

---

## Status

**Current Status**: Proposed (awaiting decision)

**Decision Required By**: Before implementing spec 001 (Pin data model)

**Next Reviewer**: Matt Fisher

**When to Revisit**:
- If choosing Option F (defer): Revisit in 2-3 months or at 200 pins
- If choosing Option A/B/C/D/E: Revisit only if major pain points emerge

## Summary of Changes

**2025-10-22**: Expanded ADR to include graph and document database options based on spec-driven data model analysis:
- Added Option B (Graph: Neo4j, ArangoDB) - best for many-to-many + relationship metadata
- Added Option C (Document: MongoDB, CouchDB) - JSON-native, portable
- Renumbered old Options B/C/D to D/E/F (Relational, Hybrid, Defer)
- Added comparison matrix for all 6 options
- Added data model fit analysis (see ADR-006-data-model-analysis.md)
- Added 7 new decision questions focused on relationship complexity
- Ranking: Graph > Document > Relational > Hybrid > Files > Defer (for this data model)

**Key insight**: Pins with different positions per collection (relationship metadata) makes graph database (Option B) the best technical fit, though portability concerns may favor Options A or C.
