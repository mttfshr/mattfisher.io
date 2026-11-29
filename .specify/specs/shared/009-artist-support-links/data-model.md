# Data Model: Artist Support Links

**Feature**: Artist Support Links (Spec 009)
**Date**: 2025-10-21
**Status**: Phase 1 Design

## Entity Definitions

### SupportLink

Represents a single artist support opportunity (purchase, donation, subscription) attached to a pin.

**Schema**:
```typescript
interface SupportLink {
  url: string;           // Full HTTPS URL to support page (required)
  platform: string;      // Platform name: "Bandcamp" | "Patreon" | "Ko-fi" | "Other" (required)
  linkType: LinkType;    // Classification of support type (required)
  label?: string;        // Custom display text (optional, defaults to "{linkType} on {platform}")
  addedAt?: string;      // ISO-8601 timestamp when link was attached (optional, for auditing)
  verified?: boolean;    // Whether URL was validated (optional, future feature)
}

type LinkType = "purchase" | "donation" | "subscription" | "other";
```

**Field Details**:

- **url** (string, required)
  - Must start with `https://`
  - Must be valid URL format (checked via `new URL()`)
  - No length limit (platforms have varying URL structures)
  - Example: `"https://artist.bandcamp.com/album/album-name"`

- **platform** (string, required)
  - Pre-defined platforms: `"Bandcamp"`, `"Patreon"`, `"Ko-fi"`
  - Extensibility: `"Other"` for manual entries
  - Case-sensitive (use title case for consistency)
  - Example: `"Bandcamp"`

- **linkType** (enum, required)
  - `"purchase"`: Buy the work (album, print, book, etc.)
  - `"donation"`: One-time tip or support
  - `"subscription"`: Recurring monthly support (Patreon, Ko-fi memberships)
  - `"other"`: Catch-all for edge cases
  - Example: `"purchase"`

- **label** (string, optional)
  - Custom display text for the link
  - If omitted, UI generates label from `linkType` + `platform`
  - Max length: 100 characters (UI constraint)
  - Example: `"Buy Vinyl on Bandcamp"` or `null` (auto-generate)

- **addedAt** (ISO-8601 string, optional)
  - Timestamp when link was attached to pin
  - Used for auditing and "recently added" features
  - Format: `"2025-10-21T14:30:00Z"`
  - Example: `"2025-10-21T14:30:00Z"`

- **verified** (boolean, optional)
  - Future feature: track whether URL was validated as active
  - `true` = URL returned 200 status recently
  - `false` = URL failed validation
  - `null`/omitted = not yet validated
  - Example: `true`

**Validation Rules**:
1. URL must be HTTPS (reject HTTP for security)
2. Platform must be in allowed list: `["Bandcamp", "Patreon", "Ko-fi", "Other"]`
3. LinkType must be in enum: `["purchase", "donation", "subscription", "other"]`
4. Label max length: 100 characters
5. addedAt must be valid ISO-8601 if provided

**Example**:
```json
{
  "url": "https://artist.bandcamp.com/album/great-album",
  "platform": "Bandcamp",
  "linkType": "purchase",
  "label": "Buy on Bandcamp",
  "addedAt": "2025-10-21T14:30:00Z",
  "verified": true
}
```

---

### Pin (Extended)

The existing Pin entity from spec 001 is extended with an optional `supportLinks` field.

**Extended Schema**:
```typescript
interface Pin {
  // Existing fields from spec 001
  id: string;
  title: string;
  url: string;
  tags: string[];
  thumbnail?: string;
  description?: string;
  createdAt: string;
  visibility: "public" | "private";

  // NEW: Artist support links (spec 009)
  supportLinks?: SupportLink[];
}
```

**Field Details**:

- **supportLinks** (array of SupportLink, optional)
  - Array of support link objects
  - Can be empty array `[]` or omitted entirely
  - Max 10 links per pin (prevent abuse/clutter)
  - No duplicate URLs within same pin (enforced on save)
  - Order preserved (display in order added/configured)

**Validation Rules**:
1. Max 10 support links per pin
2. No duplicate URLs (case-insensitive comparison)
3. Each link must pass SupportLink validation
4. Array can be empty or omitted (both valid)

**Migration**:
- Existing pins without `supportLinks` field remain valid (backward compatible)
- No migration script needed (optional field)
- Pins without support links display normally (no UI changes)

**Example (extended Pin)**:
```json
{
  "id": "pin-001",
  "title": "Amazing Jazz Album",
  "url": "https://open.spotify.com/album/abc123",
  "tags": ["music", "jazz"],
  "thumbnail": "thumbnails/pin-001.jpg",
  "description": "One of my favorite albums of 2024",
  "createdAt": "2025-10-20T10:00:00Z",
  "visibility": "public",
  "supportLinks": [
    {
      "url": "https://artist.bandcamp.com/album/amazing-jazz-album",
      "platform": "Bandcamp",
      "linkType": "purchase",
      "label": "Buy on Bandcamp",
      "addedAt": "2025-10-21T14:30:00Z"
    },
    {
      "url": "https://patreon.com/jazzartist",
      "platform": "Patreon",
      "linkType": "subscription",
      "addedAt": "2025-10-21T14:31:00Z"
    }
  ]
}
```

---

### SearchResult

Represents a single search result from a platform connector (internal data structure, not persisted).

**Schema**:
```typescript
interface SearchResult {
  url: string;              // Discovered support link URL
  platform: string;         // Source platform name
  linkType: LinkType;       // Inferred link type
  title: string;            // Result title (artist name, campaign name, etc.)
  description?: string;     // Optional preview text
  thumbnailUrl?: string;    // Optional thumbnail for preview
  confidence: number;       // Match confidence (0.0-1.0)
}
```

**Field Details**:

- **url** (string, required)
  - Discovered URL from platform search
  - Must be HTTPS
  - Example: `"https://artist.bandcamp.com"`

- **platform** (string, required)
  - Which platform connector found this result
  - Example: `"Bandcamp"`

- **linkType** (enum, required)
  - Inferred from platform context (Bandcamp = "purchase", Patreon = "subscription")
  - Can be overridden by user before attaching

- **title** (string, required)
  - Display name for the result
  - Example: `"Artist Name - Album Title"` (Bandcamp) or `"Creator Campaign"` (Patreon)

- **description** (string, optional)
  - Short preview text to help user identify correct result
  - Max 200 characters (truncated from source)
  - Example: `"Independent jazz artist from Brooklyn"`

- **thumbnailUrl** (string, optional)
  - URL to result thumbnail (album art, profile picture)
  - Not stored permanently (just for search preview)
  - Example: `"https://f4.bcbits.com/img/a123.jpg"`

- **confidence** (number, required)
  - Match confidence score (0.0 = poor match, 1.0 = exact match)
  - Used for result ranking
  - Example: `0.85` (high confidence)

**Usage**: Search results are displayed in dev-mode UI, user selects which to convert to `SupportLink` and attach to pin.

**Example**:
```json
{
  "url": "https://artist.bandcamp.com",
  "platform": "Bandcamp",
  "linkType": "purchase",
  "title": "Artist Name",
  "description": "Electronic music producer from Tokyo",
  "thumbnailUrl": "https://f4.bcbits.com/img/a456.jpg",
  "confidence": 0.92
}
```

---

### PlatformConfig

Configuration for support link search platforms (persisted in VitePress config or separate JSON).

**Schema**:
```typescript
interface PlatformConfig {
  platforms: PlatformSettings[];
}

interface PlatformSettings {
  name: string;          // Platform identifier
  enabled: boolean;      // Whether to include in searches
  priority: number;      // Search order (lower = earlier)
  searchUrl?: string;    // Search endpoint (for scrapers)
  apiKey?: string;       // API key if required (stored in .env)
}
```

**Field Details**:

- **name** (string, required)
  - Platform identifier: `"Bandcamp"`, `"Patreon"`, `"Ko-fi"`
  - Matches `SupportLink.platform` values
  - Example: `"Bandcamp"`

- **enabled** (boolean, required)
  - `true` = include in searches
  - `false` = skip this platform
  - Example: `true`

- **priority** (number, required)
  - Determines search order (ascending)
  - `1` = highest priority (search first)
  - Example: `1` (Bandcamp), `2` (Patreon), `3` (Ko-fi)

- **searchUrl** (string, optional)
  - Template URL for search endpoint
  - Placeholder: `{query}` replaced with search term
  - Example: `"https://bandcamp.com/search?q={query}"`

- **apiKey** (string, optional)
  - API key for authenticated platforms (Patreon API)
  - Stored in `.env` file, referenced here by variable name
  - Example: `"PATREON_API_KEY"` (env var name)

**Default Configuration**:
```json
{
  "platforms": [
    {
      "name": "Bandcamp",
      "enabled": true,
      "priority": 1,
      "searchUrl": "https://bandcamp.com/search?q={query}"
    },
    {
      "name": "Patreon",
      "enabled": true,
      "priority": 2,
      "searchUrl": "https://www.patreon.com/search?q={query}"
    },
    {
      "name": "Ko-fi",
      "enabled": true,
      "priority": 3
    }
  ]
}
```

---

## Relationships

```
Pin (1) ──< (0..10) SupportLink
  │
  └─ supportLinks: SupportLink[]
      ├─ url: string
      ├─ platform: string
      ├─ linkType: LinkType
      └─ label?: string

PlatformConfig (1) ──< (1..*) PlatformSettings
  │
  └─ platforms: PlatformSettings[]
      ├─ name: string
      ├─ enabled: boolean
      └─ priority: number

SearchResult (ephemeral, not persisted)
  ├─ url: string
  ├─ platform: string
  ├─ linkType: LinkType
  └─ title: string
```

**Cardinality**:
- One Pin can have 0-10 SupportLinks
- One SupportLink belongs to exactly one Pin
- PlatformConfig has 1 or more PlatformSettings (at least one platform)
- SearchResults are temporary (session-scoped, not stored)

---

## Data Flow

### 1. Search for Support Links
```
User Input (artist name)
    ↓
PlatformConfig (enabled platforms)
    ↓
Platform Connectors (Bandcamp, Patreon, Ko-fi)
    ↓
SearchResult[] (array of results)
    ↓
User Selection
    ↓
SupportLink[] (convert selected results)
```

### 2. Attach Support Link to Pin
```
SearchResult (selected by user)
    ↓
Convert to SupportLink
    ↓
Pin.supportLinks.push(newLink)
    ↓
Validate (max 10, no duplicates)
    ↓
Save Pin JSON file
```

### 3. Display Support Links (Public View)
```
Pin JSON (loaded at build time)
    ↓
Pin.supportLinks[] (filter if visibility == "public")
    ↓
Group by linkType (purchase, donation, subscription)
    ↓
Render SupportLinkDisplay component
    ↓
User clicks link (opens in new tab)
```

---

## Storage Implementation

### File Structure
```
docs/.vitepress/pins/
├── pin-001.json          # Pin with support links
├── pin-002.json          # Pin without support links
└── ...

docs/.vitepress/config.js  # Platform configuration (optional)
```

### Pin JSON Example
```json
{
  "id": "pin-001",
  "title": "Amazing Album",
  "url": "https://spotify.com/album/xyz",
  "tags": ["music"],
  "visibility": "public",
  "supportLinks": [
    {
      "url": "https://artist.bandcamp.com/album/amazing-album",
      "platform": "Bandcamp",
      "linkType": "purchase",
      "label": "Buy on Bandcamp",
      "addedAt": "2025-10-21T14:30:00Z"
    }
  ]
}
```

### Backward Compatibility
```json
// Existing pin (no supportLinks field) - still valid
{
  "id": "pin-002",
  "title": "Old Pin",
  "url": "https://example.com",
  "tags": ["misc"],
  "visibility": "public"
}
```

---

## Validation Rules Summary

### SupportLink Validation
1. `url` must start with `https://`
2. `url` must be valid URL (parseable by `new URL()`)
3. `platform` must be in `["Bandcamp", "Patreon", "Ko-fi", "Other"]`
4. `linkType` must be in `["purchase", "donation", "subscription", "other"]`
5. `label` max 100 characters if provided
6. `addedAt` must be valid ISO-8601 if provided

### Pin.supportLinks Validation
1. Max 10 support links per pin
2. No duplicate URLs (case-insensitive)
3. All links must pass SupportLink validation
4. Array can be empty `[]` or omitted entirely

### Error Handling
- **Invalid URL**: Show field error, prevent save
- **Duplicate URL**: Highlight duplicate, allow remove or cancel
- **Exceeds max (10)**: Disable "Attach" button, show message
- **Invalid linkType/platform**: Should never happen (UI enforces enums)

---

## Type Definitions (TypeScript)

```typescript
// Core types
type LinkType = "purchase" | "donation" | "subscription" | "other";
type Platform = "Bandcamp" | "Patreon" | "Ko-fi" | "Other";
type Visibility = "public" | "private";

// SupportLink entity
interface SupportLink {
  url: string;
  platform: Platform;
  linkType: LinkType;
  label?: string;
  addedAt?: string;
  verified?: boolean;
}

// Extended Pin entity
interface Pin {
  id: string;
  title: string;
  url: string;
  tags: string[];
  thumbnail?: string;
  description?: string;
  createdAt: string;
  visibility: Visibility;
  supportLinks?: SupportLink[];
}

// Search result (ephemeral)
interface SearchResult {
  url: string;
  platform: Platform;
  linkType: LinkType;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  confidence: number;
}

// Platform configuration
interface PlatformSettings {
  name: Platform;
  enabled: boolean;
  priority: number;
  searchUrl?: string;
  apiKey?: string;
}

interface PlatformConfig {
  platforms: PlatformSettings[];
}
```

---

## Migration & Compatibility

### Existing Data
- **No migration needed**: `supportLinks` is optional field
- Pins without `supportLinks` continue to work unchanged
- No breaking changes to existing Pin schema

### Export/Import (Spec 001 FR-020)
- Workspace export includes `supportLinks` arrays in pin JSON
- Import restores `supportLinks` exactly as exported
- No special handling required (standard JSON serialization)

### Schema Versioning
- Current version: 1.0 (initial implementation)
- Future additions (e.g., `verified` field) are additive (non-breaking)
- If breaking changes needed, add `schemaVersion` field to Pin

---

## Next Steps

Phase 1 artifacts to complete:
1. ✅ `data-model.md` (this file)
2. ⏳ `contracts/` directory (API operation definitions)
3. ⏳ `quickstart.md` (setup and usage guide)
