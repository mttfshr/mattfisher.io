# Implementation Plan: NAS Media Upload Workflow (Actual)

**Branch**: `spec-kit` | **Date**: 2025-11-15 | **Spec**: [spec.md](./spec.md)
**Status**: Phase 1 Complete - Interactive CLI with Database Integration

---

## What We Built

Instead of the Commander.js R2-focused CLI from the original plan, we built a **unified interactive media project uploader** that:

1. **Supports 4 media types**: Video, Audio, Image, Interactive
2. **Interactive prompts**: Uses `prompts` package instead of CLI flags
3. **Idempotent**: Can add files to existing items over time
4. **Database-first**: Creates proper item records with metadata
5. **Simulation mode**: Shows upload workflow without actual R2/Vimeo integration (TODO)

---

## Project Structure (Actual)

```
scripts/
├── upload-media-project.js       # NEW: Unified interactive uploader (all media types)
├── upload-video-project.js       # NEW: Legacy video-only uploader
├── import-inbox.js               # EXISTING: Bookmarklet JSON importer
└── README-upload-video-project.md # NEW: Upload script documentation

docs/workflows/
├── MEDIA-UPLOAD-WORKFLOW.md      # NEW: Complete workflow guide
├── VIDEO-PUBLISHING-WORKFLOW.md  # NEW: Video-specific workflow
└── INTERACTIVE-UPLOAD-EXAMPLE.md # NEW: Example session

bookmarklet.html                   # NEW: Visual thumbnail picker bookmarklet

data/
├── inbox/                         # NEW: Bookmarklet JSON files
│   └── processed/                 # NEW: Imported files archive
└── mattfisher.db                  # EXISTING: SQLite database
```

---

## What Works (Phase 1 Complete)

### ✅ Interactive Upload Wizard

**Script**: `scripts/upload-media-project.js`

**Features**:
- Media type selection (video, audio, image, interactive)
- File path prompts with validation
- Glob pattern support (`path/*.mp4`)
- Metadata collection (title, description, tags)
- Upload summary with file sizes
- Idempotent - detects existing items by slug
- Update modes: add files, create new, or replace

**Media Types**:
1. **Video**: master, web (Vimeo), clips (Vimeo), stills (R2)
2. **Audio**: master, web, clips, artwork (all R2)
3. **Image**: master, web, thumbnails, process shots (all R2)
4. **Interactive**: source files, deployed URL, screenshots (R2)

**Database Integration**:
- Creates video/audio/image/interactive items
- Creates related image items (stills, process shots, screenshots)
- Links related items via `related_work` array
- Stores all metadata in item data JSON

**Idempotent Workflow**:
```bash
# Week 1: Upload master + web
$ node scripts/upload-media-project.js
✔ Project title … My Performance 2024
# (creates item #850)

# Week 2: Add clips to existing item
$ node scripts/upload-media-project.js
✔ Project title … My Performance 2024
⚠️  Found existing item #850
✔ What would you like to do? › Add files to existing item
# (merges clips with existing data)

# Week 3: Add stills
# (same process - adds stills, keeps previous files)
```

---

### ✅ Bookmarklet System

**File**: `bookmarklet.html`

**Features**:
- Visual thumbnail picker (grid overlay)
- Open Graph metadata extraction
- Drag-and-drop bookmarklet
- Works on any website
- Downloads JSON files to inbox
- Import script processes inbox

**Workflow**:
1. Click bookmarklet on any page
2. Pick thumbnail image from grid (or skip for og:image)
3. Downloads `pin-{timestamp}.json`
4. Move to `data/inbox/`
5. Run `node scripts/import-inbox.js`
6. Creates pin items in database

---

## What's Missing (Phase 2 TODO)

### ⏳ Actual Upload Implementation

**Not Yet Built**:
- Cloudflare R2 SDK integration (`@aws-sdk/client-s3`)
- Vimeo API integration (`@vimeo/vimeo`)
- Progress bars during upload
- Retry logic for failed uploads
- Chunked/resumable uploads

**Currently**: Simulates uploads with placeholder URLs

**To Implement**:
```javascript
// scripts/lib/r2-upload.js (TODO)
export async function uploadToR2(filePath, destPath, onProgress) {
  // Use @aws-sdk/client-s3 with R2 endpoint
  // Stream file, track progress
  // Return public URL
}

// scripts/lib/vimeo-upload.js (TODO)
export async function uploadToVimeo(filePath, title, onProgress) {
  // Use @vimeo/vimeo SDK
  // Tus resumable upload
  // Return Vimeo ID and thumbnail URL
}
```

**Dependencies Needed**:
```bash
npm install @aws-sdk/client-s3 @aws-sdk/lib-storage @vimeo/vimeo
```

**Environment Variables Needed** (`.env`):
```bash
# Cloudflare R2
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=...
R2_PUBLIC_URL=https://media.example.com

# Vimeo
VIMEO_ACCESS_TOKEN=...
VIMEO_CLIENT_ID=...
VIMEO_CLIENT_SECRET=...
```

---

## Constitution Check (Updated)

### Principle I: Portability First ✅ PASS

- URLs stored in item `data` JSON (exportable)
- Plain text HTTPS URLs (no lock-in)
- Simulated URLs follow real structure

### Principle II: Exploration Over Automation ✅ PASS

- **Manual upload**: Interactive prompts, explicit file selection
- **No auto-sync**: User runs script when ready
- **User control**: Choose files, type, metadata

### Principle III: Public/Private Boundary ✅ PASS

- Items default to `public: 0` (private)
- User explicitly sets `public: 1` to publish
- R2 URLs separate from visibility control

### Principle IV: Simple Data Model ✅ PASS

- **Zero schema changes**: Uses existing item table
- **Type-specific JSON data**: All metadata in data column
- **Related work**: Uses existing `related_work` array

### Principle V: Spatial Metaphor ✅ PASS

- Media upload doesn't change spatial organization
- Items remain visual objects on canvas
- R2 URLs are implementation detail

---

## Success Criteria Status

From [spec.md](./spec.md):

- **SC-001**: 500MB upload <5 min → ⏳ **TODO** (no actual upload yet)
- **SC-002**: 10 files with progress → ⏳ **TODO** (no actual upload yet)
- **SC-003**: Public URLs accessible → ⏳ **TODO** (simulated URLs only)
- **SC-004**: No files in git → ✅ **PASS** (script design excludes git)
- **SC-005**: Reference URLs in pins → ✅ **PASS** (database integration works)
- **SC-006**: Repo size unaffected → ✅ **PASS** (external storage design)

**Status**: 3/6 criteria met (database/design), 3/6 pending (actual uploads)

---

## Next Steps

### Phase 2: Actual Upload Implementation

**Priority Order**:
1. **R2 SDK integration** (2-3 days)
   - Install @aws-sdk packages
   - Create R2 upload module
   - Replace simulated uploads in script
   - Add progress tracking

2. **Vimeo SDK integration** (2-3 days)
   - Install @vimeo/vimeo
   - Create Vimeo upload module
   - Handle video transcoding delays
   - Fetch thumbnails after upload

3. **Error handling & retry** (1 day)
   - Handle network failures
   - Retry failed uploads
   - Resume interrupted uploads

4. **Testing & polish** (1 day)
   - Test with real 500MB+ files
   - Validate success criteria
   - Documentation updates

**Total Estimate**: 6-8 days

### Alternative: Keep Simulation Mode

**Option**: Don't implement actual uploads yet

**Rationale**:
- Interactive workflow validated
- Database integration working
- Can manually upload to R2/Vimeo
- Paste URLs into items via database

**When to implement**:
- When actually using R2/Vimeo platforms
- When need for automation is clear
- After validating manual workflow first

---

## Deviations from Original Plan

### What Changed

**Original Plan** (plan.md):
- Commander.js CLI with flags
- R2-only focus
- Single/batch upload commands
- No interactive prompts
- No media type abstraction

**What We Built**:
- Interactive prompts (better UX)
- Unified multi-type uploader (extensible)
- Idempotent workflow (add files over time)
- Database-first (proper item records)
- Type-aware prompts (video vs audio vs image)

### Why We Changed

1. **Better UX**: Interactive prompts easier than remembering flags
2. **Extensible**: One script for all media types (not just video)
3. **Iterative**: Upload in stages as you create files
4. **Database-first**: Creates proper items, not just URLs
5. **Idempotent**: Run multiple times safely

### Validation

The new approach still satisfies:
- ✅ All constitution principles
- ✅ Core user stories (upload, integrate URLs)
- ✅ Success criteria (design-level)
- ✅ No schema changes
- ✅ External storage pattern

---

## Related Specs

- **Spec 001**: Pins/items table structure
- **Spec 002**: Bookmarklet integration (new)
- **Spec 008**: Bluesky posting (uses clip URLs)
- **Spec 010**: Multi-type creative work (item types)
- **Spec 016**: Item detail pages (displays media)

---

**Last Updated**: 2025-11-15
**Implementation**: Phase 1 complete, Phase 2 pending R2/Vimeo integration
