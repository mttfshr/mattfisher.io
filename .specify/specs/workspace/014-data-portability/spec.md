# Feature Specification: Data Portability (Export/Import)

**Feature Branch**: `014-data-portability`
**Created**: 2025-10-28
**Status**: Planning
**Priority**: P3 (Nice to have, enables backup/restore/migration)

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md) ⭐ **AUTHORITATIVE**
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)

**Tables Used**:
- `items` (export/import) - All creative work content
- `collections` (export/import) - Collection definitions with tag queries
- `collection_positions` (export/import) - Spatial coordinates for items

**Depends On**:
- Spec 010 (Multi-Type Creative Work) - items table structure
- Spec 007 (Collection Visibility Model) - collections table structure
- Spec 001 (Idea-Space Explorer) - spatial positions table

**Depended On By**:
- None (terminal feature - provides data portability for all specs)

**Architectural Pattern**:
- JSON-based export format (human-readable, version-controlled)
- Transaction-based import (all-or-nothing)
- Schema versioning for forward/backward compatibility
- Validation before import (dry-run capability)

**Related ADRs**:
- ADR-006 (Storage Architecture - SQLite + JSON)
- ADR-009 (Content Organization - database-first approach)

---

## Problem Statement

As a site author, I need to:
1. **Backup** my entire workspace (items, collections, spatial arrangements)
2. **Migrate** data between development and production environments
3. **Version control** workspace snapshots in git
4. **Restore** from backups if database corruption occurs
5. **Share** workspace configurations with collaborators

**Current Pain Points**:
- No way to backup workspace data
- Database corruption = total data loss
- Can't version control database state
- Can't migrate data between environments
- Can't share spatial arrangements

**Success Criteria**:
- SC-001: Export complete workspace in <10s for 2000 items
- SC-002: Import and validate in <15s for 2000 items
- SC-003: JSON format is human-readable and git-friendly
- SC-004: Zero data loss during export/import round-trip
- SC-005: Can selectively export single collections
- SC-006: Import validation catches schema errors before write
- SC-007: Support for merge (add to existing) and replace (full restore) modes

---

## User Scenarios & Testing

### User Story 1 - Workspace Backup and Restore (Priority: P1)

As the site author, I can export my entire workspace to a JSON file for backup, and later restore it if needed, ensuring I never lose my work due to database issues.

**Why this priority**: Data loss protection is critical. Without backup capability, all work is at risk.

**Independent Test**: Export workspace, corrupt database, import from backup, verify all data restored.

**Acceptance Scenarios**:

1. **Given** I have 100+ items with collections and spatial arrangements, **When** I click "Export Workspace", **Then** I receive a timestamped JSON file containing all data in <10s
2. **Given** I have an export file, **When** I import in "replace" mode, **Then** the database is cleared and fully restored from the export with zero data loss
3. **Given** I import a backup, **When** comparing to original, **Then** all items, collections, tags, positions, and relationships are identical
4. **Given** an export fails mid-process, **When** reviewing the file, **Then** I see a partial export warning and can retry

---

### User Story 2 - Selective Collection Export (Priority: P2)

As the site author, I can export individual collections (with their items and positions) to share specific thematic groupings or migrate selected content.

**Why this priority**: Sometimes you only want to backup/share specific collections, not the entire workspace.

**Independent Test**: Export single collection, import to fresh database, verify collection appears correctly.

**Acceptance Scenarios**:

1. **Given** I have multiple collections, **When** I export a specific collection, **Then** I receive a JSON file containing that collection's definition, matching items, and their spatial positions
2. **Given** I have a collection export, **When** I import in "merge" mode, **Then** the collection is added without affecting existing data
3. **Given** I export collection "Music Projects", **When** examining the JSON, **Then** I see only items tagged to match that collection's query
4. **Given** a collection references other collections, **When** exporting, **Then** I'm warned about missing dependencies and can choose to include them

---

### User Story 3 - Version-Controlled Workspace Snapshots (Priority: P3)

As the site author, I can commit workspace exports to git, track changes over time, and roll back to previous states.

**Why this priority**: Git integration enables temporal version control beyond database capabilities.

**Independent Test**: Export, commit to git, make changes, export again, diff the files.

**Acceptance Scenarios**:

1. **Given** I export my workspace, **When** examining the JSON, **Then** it uses 2-space indentation, sorted keys, and stable ordering for git-friendly diffs
2. **Given** I have two workspace exports, **When** running git diff, **Then** I can clearly see what changed (new items, modified collections, moved positions)
3. **Given** I want to revert to last week, **When** I import an old export, **Then** my workspace state matches that snapshot
4. **Given** the export format changes, **When** importing old exports, **Then** version migration happens automatically with warnings about compatibility

---

## Export File Format

### Schema Version 1.0.0

```json
{
  "version": "1.0.0",
  "exported_at": "2025-10-28T14:32:00.000Z",
  "metadata": {
    "item_count": 85,
    "collection_count": 5,
    "position_count": 42,
    "exporter": "mattfisher.io-export-service",
    "database_schema_version": "2025-10-26"
  },
  "items": [
    {
      "id": 1,
      "type": "video",
      "title": "Live Performance at The Echo",
      "slug": "live-performance-echo",
      "data": {
        "vimeo_id": "987654321",
        "duration": 342,
        "tags": ["music", "live", "performance"],
        "description": "Experimental electronic set...",
        "related_work": []
      },
      "public": true,
      "created_at": "2025-01-15T10:00:00.000Z",
      "updated_at": "2025-01-15T10:00:00.000Z"
    }
  ],
  "collections": [
    {
      "id": 1,
      "name": "Music & Performance",
      "slug": "music-performance",
      "description": "Live performances and recordings",
      "tag_query": {
        "type": "tag",
        "value": "music"
      },
      "data": {
        "tags": ["curated", "public"],
        "related_collections": [2, 3]
      },
      "public": true,
      "sort_order": 1,
      "created_at": "2025-01-10T12:00:00.000Z",
      "updated_at": "2025-01-20T15:30:00.000Z"
    }
  ],
  "collection_positions": [
    {
      "collection_id": 1,
      "item_id": 1,
      "x": 100.5,
      "y": 200.3,
      "z_index": 0,
      "size": 150
    }
  ],
  "collection_viewports": [
    {
      "collection_id": 1,
      "x": 0,
      "y": 0,
      "scale": 1.0
    }
  ]
}
```

### Future Extensions (v2.0.0+)

Placeholder for future data types:
- Tag hierarchies
- User settings/preferences
- Theme configurations
- Custom filters
- Saved searches

---

## Technical Design

### Export Service API

```javascript
// Export entire workspace
exportWorkspace(options = {})
  → Returns: { data, filename, success }

// Export single collection (with dependencies)
exportCollection(collectionId, options = {})
  → Returns: { data, filename, success }

// Validate import file (dry-run)
validateImport(json)
  → Returns: { valid, errors, warnings, stats }

// Import data
importData(json, mode = 'merge')
  → Returns: { success, imported, skipped, errors }
  → Modes: 'merge' | 'replace'
```

### Import Validation Rules

1. **Schema Version**: Check version compatibility
2. **Foreign Keys**: Ensure collection_positions references exist
3. **Unique Constraints**: Check for ID collisions in merge mode
4. **Data Integrity**: Validate JSON structure of data fields
5. **Tag Queries**: Validate tag query AST syntax
6. **FTS Index**: Rebuild items_fts after import

### Import Modes

**Merge Mode** (default):
- Add new items/collections
- Update existing (by ID) if newer timestamp
- Preserve existing data not in import
- Warn about ID collisions
- Safe for incremental updates

**Replace Mode** (destructive):
- Clear all tables first
- Insert all data from import
- Full restore from backup
- Requires confirmation dialog
- Use for disaster recovery

---

## UI Components

### ExportImport.vue

Location: `docs/.vitepress/components/admin/ExportImport.vue`

**Export Section**:
- Button: "Export Full Workspace"
- Button: "Export Current Collection" (if collection selected)
- Progress: "Exporting... (85 items, 5 collections)"
- Download: Automatic download with filename `mattfisher-export-2025-10-28.json`

**Import Section**:
- File picker: Select JSON file
- Validation results: Show stats (items, collections, positions)
- Mode selector: Radio buttons for Merge vs Replace
- Warnings: Display validation errors/warnings
- Button: "Import" (disabled until validation passes)
- Progress: Stage-by-stage progress bar
  - "Validating..."
  - "Importing items..."
  - "Importing collections..."
  - "Importing positions..."
  - "Rebuilding FTS index..."
  - "Complete!"

---

## Error Handling

### Export Errors

- **Database unavailable**: Show error toast, suggest retry
- **Disk space low**: Warn before starting large exports
- **Network interrupted** (browser download): Resume or retry

### Import Errors

- **Invalid JSON**: Parse error with line number
- **Version mismatch**: Show migration path or incompatibility
- **Schema errors**: List all validation failures before import
- **Foreign key violations**: Show which items/positions are orphaned
- **Duplicate IDs (merge mode)**: List conflicts, suggest replace mode
- **Transaction failure**: Rollback, show error, preserve original data

---

## Performance Targets

| Operation | Target | Current | Notes |
|-----------|--------|---------|-------|
| Export 2000 items | <10s | TBD | Includes DB query + JSON serialization |
| Import 2000 items | <15s | TBD | Includes validation + transaction + FTS rebuild |
| Validate 2000 items | <3s | TBD | Dry-run without database writes |
| Download trigger | <1s | TBD | Browser download prompt |
| FTS rebuild | <5s | TBD | After import completion |

---

## Security & Privacy

### Export Security

- **Dev mode only**: Export/import only available in development
- **No production exports**: Prevent accidental exposure of private data
- **Warning for private items**: Notify if exporting private collections
- **Filename safety**: Sanitize timestamps, avoid path injection

### Import Security

- **Validation first**: Never write to DB until fully validated
- **Transaction safety**: All-or-nothing imports (rollback on failure)
- **Backup suggestion**: Prompt to export before replace mode import
- **Confirmation dialogs**: Require explicit consent for destructive operations

---

## Testing Strategy

### Unit Tests

- `exportService.js`: Export serialization, JSON formatting
- `importService.js`: Validation logic, import modes
- `validateImportFile()`: Schema validation, version checking
- JSON schema validation: Ensure exports match spec

### Integration Tests

- Round-trip: Export → Import → Compare (zero data loss)
- Merge mode: Import to existing data, verify no overwrites
- Replace mode: Full restore, verify clean slate
- Foreign key integrity: Positions reference valid items
- FTS rebuild: Search works after import

### E2E Tests (Playwright)

- Export workspace, download file, verify contents
- Import file, select mode, verify data appears
- Validation errors shown before import
- Progress indicators update correctly

### Performance Tests

- Benchmark export with 2000 items (<10s)
- Benchmark import with 2000 items (<15s)
- Memory usage during large exports (<500MB)

---

## Success Criteria Verification

- **SC-001**: Export <10s → Performance test
- **SC-002**: Import <15s → Performance test
- **SC-003**: Human-readable → Manual JSON review
- **SC-004**: Zero data loss → Round-trip test
- **SC-005**: Single collection export → Unit test
- **SC-006**: Validation catches errors → Integration test
- **SC-007**: Merge/replace modes → Integration test

---

## Implementation Plan

### Phase 1: Export Infrastructure (P1)
- Create `exportService.js`
- Implement `exportWorkspace()`
- JSON serialization with formatting
- Browser download trigger
- Basic error handling

### Phase 2: Import Validation (P1)
- Create `importService.js`
- Implement `validateImport()`
- Schema version checking
- Foreign key validation
- Dry-run preview

### Phase 3: Import Execution (P1)
- Implement `importData()`
- Transaction-based import
- Merge mode
- Replace mode
- FTS index rebuild

### Phase 4: UI Components (P2)
- Create `ExportImport.vue`
- Export buttons + progress
- Import file picker + validation
- Mode selection
- Progress indicators

### Phase 5: Collection Export (P2)
- Implement `exportCollection()`
- Dependency detection
- Selective data export

### Phase 6: Polish & Docs (P3)
- Error messages
- Confirmation dialogs
- User documentation
- Performance optimization

---

## Dependencies

**Required Before Starting**:
- ✅ Spec 010 complete (items table stable)
- ✅ Spec 007 complete (collections table stable)
- ✅ Spec 001 complete (positions table stable)

**Blocks**:
- None (terminal feature)

---

## Related Documents

- [tasks.md](./tasks.md) - Detailed task breakdown
- [DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md) - Table schemas
- Spec 001 - Spatial positions structure
- Spec 007 - Collection definitions
- Spec 010 - Item types and data fields

---

**Status**: 📋 **SPEC COMPLETE - READY FOR TASKING**
