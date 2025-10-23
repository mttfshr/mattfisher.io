# Data Model Analysis from Specs (ARCHIVED)

**Status**: Archived - analysis was integrated into canonical ADR-006
**Purpose**: Understand the actual data structures and relationships to inform storage architecture decision (ADR-006)

**Note**: This was a supporting document created during the ADR-006 revision process. The analysis has been integrated into the canonical [ADR-006-storage-architecture.md](../ADR-006-storage-architecture.md). Kept here for reference.

## Entities from Specs

### From Spec 007 (Collection Visibility Model)

**Collection**:
- Named grouping of idea items
- Visibility: public/private (like Pinterest board)
- Contains multiple items
- Has thematic organization
- Metadata

**Idea Item (Pin)**:
- Can belong to **one or more collections** (many-to-many)
- Can be tagged with themes
- Appears in spatial presentations
- Has position/spatial data

**Theme Tag**:
- Applied to items
- Creates sub-groupings within collections
- Organizational labels

**Key Relationships**:
```
Collection ←→ Idea Item  (many-to-many)
Idea Item ←→ Theme Tag   (many-to-many)
Collection ←→ Theme Tag  (many-to-many, through items)
```

### From Spec 009 (Artist Support Links)

**SupportLink**:
- Attached to idea item (pin)
- Platform, URL, linkType, label
- Multiple per pin (max 10)

**Relationship**:
```
Idea Item ←→ SupportLink  (one-to-many)
```

### From Spec 001 (Idea Space Explorer)

**Spatial Data**:
- Items have X/Y position on canvas
- Canvas has zoom/pan state
- Visual connections between items

**Additional Pin Metadata**:
- Title, URL, description, thumbnail
- Created date, modified date
- Visibility (public/private at item level?)

## Relationship Complexity

### Many-to-Many Relationships

**Items can belong to multiple collections**:
```
Pin "Jazz Album X"
  → In collection "Favorite Jazz"
  → In collection "2024 Discoveries"
  → In collection "Albums to Review"
```

**Items can have multiple tags**:
```
Pin "Jazz Album X"
  → Tag: "music"
  → Tag: "jazz"
  → Tag: "2024"
```

**Collections can have many items**:
```
Collection "Favorite Jazz"
  → Pin "Album A"
  → Pin "Album B"
  → Pin "Album C"
```

### Query Patterns Needed

1. **Find all pins in collection X with tag Y**
   - Graph: `MATCH (c:Collection)-[:CONTAINS]->(p:Pin)-[:HAS_TAG]->(t:Tag) WHERE c.name='X' AND t.name='Y'`
   - Relational: `SELECT * FROM pins p JOIN collection_pins cp ON p.id=cp.pin_id JOIN pin_tags pt ON p.id=pt.pin_id WHERE cp.collection_id='X' AND pt.tag='Y'`
   - Document: Load collection, filter pins by tag (in-memory)
   - Files: Load all pins in collection, filter by tag (in-memory)

2. **Find all collections containing pin X**
   - Graph: `MATCH (p:Pin {id:'X'})<-[:CONTAINS]-(c:Collection)`
   - Relational: `SELECT * FROM collections c JOIN collection_pins cp ON c.id=cp.collection_id WHERE cp.pin_id='X'`
   - Document: Query collections where `pins` array contains X
   - Files: Load all collection files, grep for pin ID

3. **Find all pins with support link platform Y that are in public collections**
   - Graph: Complex multi-hop traversal (strong suit)
   - Relational: Multiple JOINs (verbose but efficient)
   - Document: Complex query across nested structures
   - Files: Load all collections, all pins, filter in memory

## Data Model Nature

### Graph-Like Characteristics

✅ **Many-to-many relationships dominate**
- Collections ↔ Pins (many-to-many)
- Pins ↔ Tags (many-to-many)
- Pins ↔ Support Links (one-to-many, but could grow)

✅ **Traversal queries are common**
- "Find all pins connected to this collection"
- "Find all collections this pin appears in"
- "Find similar pins (same tags, same collections)"

✅ **Relationship metadata might be needed**
- Pin position within collection (X/Y coordinates per collection context)
- Date added to collection
- Order/sequence within collection

### Document-Like Characteristics

✅ **Self-contained entities**
- Pin has rich metadata (title, URL, description, thumbnail, etc.)
- Collection has metadata (name, description, visibility, etc.)

✅ **Nested structures**
- Pin has array of support links
- Pin has array of tags
- Collection has array of pin references

⚠️ **But**: Duplication problem
- If pin belongs to 3 collections, do you duplicate pin data 3 times?
- If tag is used in 50 pins, do you duplicate tag name 50 times?

### Relational Characteristics

✅ **Normalized data prevents duplication**
- Pin table (one row per pin)
- Collection table (one row per collection)
- Join tables (collection_pins, pin_tags)

✅ **Structured schema**
- Clear field types, constraints
- Foreign key integrity

⚠️ **But**: Many JOINs for complex queries
- "Find pins in collection X with tag Y and support link platform Z" = 3+ JOINs

## Storage Type Fitness

### Graph Database (Neo4j, ArangoDB)

**Best fit for**:
- ✅ Many-to-many relationships (native)
- ✅ Traversal queries ("find all connected X")
- ✅ Relationship metadata (position within collection)
- ✅ Flexible schema evolution

**Concerns**:
- ❌ Complexity (new tech for you?)
- ❌ Portability (export to Cypher? JSON?)
- ⚠️ Overkill if relationship queries are rare

**Example query**:
```cypher
// Find all public collections containing pins with tag "jazz" and Bandcamp link
MATCH (c:Collection {visibility: 'public'})-[:CONTAINS]->(p:Pin)-[:HAS_TAG]->(t:Tag {name: 'jazz'})
WHERE EXISTS((p)-[:HAS_SUPPORT_LINK]->(:SupportLink {platform: 'Bandcamp'}))
RETURN c, p
```

### Document Database (MongoDB, CouchDB)

**Best fit for**:
- ✅ Self-contained entities with nested data
- ✅ Flexible schema (JSON documents)
- ✅ Easy to export (already JSON)

**Concerns**:
- ⚠️ Many-to-many requires manual management (array of IDs or denormalization)
- ⚠️ Complex queries across relationships are harder
- ⚠️ Duplication risk (pin in 3 collections = 3 copies or array of IDs)

**Example document structure**:
```json
// Pin document
{
  "_id": "pin-001",
  "title": "Jazz Album",
  "collectionIds": ["coll-001", "coll-002"],  // Array of collection IDs (manual join)
  "tags": ["jazz", "music"],
  "supportLinks": [
    {"platform": "Bandcamp", "url": "..."}
  ]
}

// Collection document
{
  "_id": "coll-001",
  "name": "Favorite Jazz",
  "visibility": "public",
  "pinIds": ["pin-001", "pin-002"]  // Array of pin IDs (manual join)
}
```

**Query challenge**:
```javascript
// Find all public collections containing pins with tag "jazz" and Bandcamp link
// Requires 2-3 queries or complex aggregation pipeline
const pins = await db.pins.find({
  tags: "jazz",
  "supportLinks.platform": "Bandcamp"
});
const pinIds = pins.map(p => p._id);
const collections = await db.collections.find({
  visibility: "public",
  pinIds: { $in: pinIds }
});
```

### Relational Database (SQLite, PostgreSQL)

**Best fit for**:
- ✅ Normalized data (no duplication)
- ✅ Strong schema enforcement
- ✅ Complex queries with JOINs

**Concerns**:
- ⚠️ Verbose queries (many JOINs for many-to-many)
- ⚠️ Less flexible schema evolution
- ⚠️ Not "human-readable" (binary, though SQLite is single file)

**Example schema**:
```sql
CREATE TABLE pins (
  id TEXT PRIMARY KEY,
  title TEXT,
  url TEXT,
  visibility TEXT
);

CREATE TABLE collections (
  id TEXT PRIMARY KEY,
  name TEXT,
  visibility TEXT
);

CREATE TABLE collection_pins (
  collection_id TEXT REFERENCES collections(id),
  pin_id TEXT REFERENCES pins(id),
  position_x REAL,
  position_y REAL,
  PRIMARY KEY (collection_id, pin_id)
);

CREATE TABLE pin_tags (
  pin_id TEXT REFERENCES pins(id),
  tag TEXT,
  PRIMARY KEY (pin_id, tag)
);

CREATE TABLE support_links (
  id TEXT PRIMARY KEY,
  pin_id TEXT REFERENCES pins(id),
  platform TEXT,
  url TEXT
);
```

**Example query**:
```sql
-- Find all public collections containing pins with tag "jazz" and Bandcamp link
SELECT DISTINCT c.*
FROM collections c
JOIN collection_pins cp ON c.id = cp.collection_id
JOIN pins p ON cp.pin_id = p.id
JOIN pin_tags pt ON p.id = pt.pin_id
JOIN support_links sl ON p.id = sl.pin_id
WHERE c.visibility = 'public'
  AND pt.tag = 'jazz'
  AND sl.platform = 'Bandcamp';
```

### JSON Files (Current)

**Best fit for**:
- ✅ Portability (human-readable)
- ✅ Git-friendly (text diffs)
- ✅ Zero dependencies

**Concerns**:
- ❌ Many-to-many requires manual management (same as document DB)
- ❌ Complex queries require loading everything into memory
- ❌ No relationship integrity enforcement

**Example file structure**:
```
pins/
  pin-001.json
  pin-002.json

collections/
  favorite-jazz.json  # Contains array of pin IDs
  2024-discoveries.json
```

**Query challenge**:
```javascript
// Find all public collections containing pins with tag "jazz" and Bandcamp link
// Must load ALL files into memory
const allPins = await loadAllPins();
const allCollections = await loadAllCollections();

const matchingPins = allPins.filter(p =>
  p.tags.includes('jazz') &&
  p.supportLinks?.some(l => l.platform === 'Bandcamp')
);

const matchingCollections = allCollections.filter(c =>
  c.visibility === 'public' &&
  c.pinIds.some(id => matchingPins.find(p => p.id === id))
);
```

## Recommendation

Based on the data model analysis:

### If Relationships Are Core (Many Collections, Heavy Cross-Referencing)
→ **Graph Database (Neo4j)** or **Relational (SQLite/PostgreSQL)**

### If Self-Contained Documents with Some References
→ **Document Database (MongoDB, CouchDB)** or **Hybrid (Files + Index)**

### If Portability Trumps All
→ **JSON Files** with **service layer abstraction** (accept performance cost)

## Key Questions

1. **How many collections will you have?** (5? 50? 500?)
2. **How often will pins belong to multiple collections?** (Rarely? Frequently?)
3. **Do you need to query across relationships often?** (Daily? Weekly? Rarely?)
4. **Is spatial position per-collection-context?** (Pin at X:100,Y:200 in Collection A, X:50,Y:75 in Collection B?)

If #4 is yes, that's **strong evidence for graph database** (relationship metadata is first-class).
