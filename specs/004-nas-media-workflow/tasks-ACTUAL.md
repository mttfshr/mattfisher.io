# Tasks: NAS Media Upload Workflow (Actual Implementation)

**Based On**: Actual implementation (scripts/upload-media-project.js)
**Status**: Phase 1 complete, Phase 2 pending
**Last Updated**: 2025-11-15

---

## Phase 1: Interactive Upload System ✅ COMPLETE

### Setup & Dependencies

- [x] **T001** Install prompts package for interactive CLI (`npm install prompts`)
- [x] **T002** Install glob package for file pattern matching (`npm install glob`)
- [x] **T003** Install better-sqlite3 for database integration (already installed)

### Bookmarklet System

- [x] **T010** Create bookmarklet.html with Open Graph extraction
- [x] **T011** Add visual thumbnail picker with image grid overlay
- [x] **T012** Implement image selection UI with hover effects
- [x] **T013** Add skip button for og:image fallback
- [x] **T014** Create data/inbox/ directory structure
- [x] **T015** Add inbox to .gitignore (keep .gitkeep only)
- [x] **T016** Create scripts/import-inbox.js for JSON file import
- [x] **T017** Add duplicate detection by source URL
- [x] **T018** Process imported files to inbox/processed/
- [x] **T019** Test full bookmarklet → import workflow

**Deliverable**: Working bookmarklet system (38 pins imported!)

### Unified Media Uploader

- [x] **T020** Create scripts/upload-media-project.js as main script
- [x] **T021** Add media type selection (video, audio, image, interactive)
- [x] **T022** Define MEDIA_TYPES configuration object
- [x] **T023** Implement getFieldPrompts() for type-specific prompts
- [x] **T024** Add file path prompts with validation
- [x] **T025** Implement glob pattern resolution (resolveFiles)
- [x] **T026** Add metadata prompts (title, description, tags)
- [x] **T027** Implement slug generation (slugify)
- [x] **T028** Add upload summary with file sizes
- [x] **T029** Implement confirmation prompt
- [x] **T030** Add colored terminal output

**Deliverable**: Interactive CLI with all media types

### Idempotent Workflow

- [x] **T031** Check for existing items by slug
- [x] **T032** Show existing item details when found
- [x] **T033** Implement update mode selection (add/new/replace)
- [x] **T034** Merge new files with existing data in update mode
- [x] **T035** Skip prompts for already-uploaded files
- [x] **T036** Preserve existing metadata in update mode
- [x] **T037** Test iterative workflow (add files over time)

**Deliverable**: Can run script multiple times for same project

### Database Integration

- [x] **T040** Create video items with vimeo_id, clips array, download_url
- [x] **T041** Create audio items with audio_url, clips, artwork
- [x] **T042** Create image items with image_url
- [x] **T043** Create interactive items with embed_url
- [x] **T044** Generate related image items (stills, process shots, screenshots)
- [x] **T045** Link related items via related_work array
- [x] **T046** Store all metadata in item data JSON
- [x] **T047** Default items to public=0 (private)
- [x] **T048** Test database record creation for all types

**Deliverable**: Proper item records in database

### Upload Simulation

- [x] **T050** Generate placeholder R2 URLs for master files
- [x] **T051** Generate placeholder Vimeo IDs for video/clips
- [x] **T052** Show upload progress messages
- [x] **T053** Display success summary with URLs
- [x] **T054** Output item page URLs
- [x] **T055** List clips for Bluesky sharing

**Deliverable**: Full workflow simulation (no actual uploads)

### Documentation

- [x] **T060** Create VIDEO-PUBLISHING-WORKFLOW.md with complete workflow
- [x] **T061** Create MEDIA-UPLOAD-WORKFLOW.md for all media types
- [x] **T062** Create INTERACTIVE-UPLOAD-EXAMPLE.md with example session
- [x] **T063** Update scripts/README-upload-video-project.md
- [x] **T064** Document idempotent workflow patterns
- [x] **T065** Add file organization best practices
- [x] **T066** Include troubleshooting section

**Deliverable**: Comprehensive workflow documentation

### Helper Scripts

- [x] **T070** Create scripts/upload-video-project.js (legacy video-only)
- [x] **T071** Mark upload-video-project.js as legacy
- [x] **T072** Add Node.js version fix (postinstall script)
- [x] **T073** Add .nvmrc for Node.js version locking
- [x] **T074** Document Node.js version issues

**Deliverable**: Supporting scripts and documentation

---

## Phase 2: Actual Upload Implementation ⏳ TODO

### R2 SDK Integration

- [ ] **T100** Install @aws-sdk/client-s3 and @aws-sdk/lib-storage packages
- [ ] **T101** Create scripts/lib/r2-config.js for R2 configuration
- [ ] **T102** Implement R2Config class with credential validation
- [ ] **T103** Create R2Client singleton with S3-compatible endpoint
- [ ] **T104** Add .env variables (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, etc.)
- [ ] **T105** Update .env.example with R2 credential placeholders
- [ ] **T106** Create scripts/lib/r2-upload.js with uploadToR2() function
- [ ] **T107** Implement streaming upload with fs.createReadStream()
- [ ] **T108** Add progress tracking with httpUploadProgress event
- [ ] **T109** Generate public URLs with custom domain or r2.dev
- [ ] **T110** Handle upload errors (network, permissions, quota)
- [ ] **T111** Test R2 connection with test upload
- [ ] **T112** Replace placeholder R2 URLs in upload-media-project.js
- [ ] **T113** Test actual R2 uploads with 500MB+ files

**Deliverable**: Working R2 uploads with progress tracking

### Vimeo SDK Integration

- [ ] **T120** Install @vimeo/vimeo package
- [ ] **T121** Create scripts/lib/vimeo-config.js for Vimeo configuration
- [ ] **T122** Add .env variables (VIMEO_ACCESS_TOKEN, etc.)
- [ ] **T123** Create scripts/lib/vimeo-upload.js with uploadToVimeo() function
- [ ] **T124** Implement tus resumable upload protocol
- [ ] **T125** Add progress tracking during upload
- [ ] **T126** Wait for transcoding to complete
- [ ] **T127** Fetch video metadata (duration, thumbnail)
- [ ] **T128** Handle upload errors (size limits, quota, network)
- [ ] **T129** Replace placeholder Vimeo IDs in upload-media-project.js
- [ ] **T130** Test actual Vimeo uploads with video files

**Deliverable**: Working Vimeo uploads for video and clips

### Progress Bars

- [ ] **T140** Install cli-progress package for progress bars
- [ ] **T141** Create multi-bar progress display for batch uploads
- [ ] **T142** Show bytes transferred / total bytes
- [ ] **T143** Show upload speed (MB/s)
- [ ] **T144** Show ETA (estimated time remaining)
- [ ] **T145** Update progress bar from upload events
- [ ] **T146** Clear progress bar on completion
- [ ] **T147** Show final summary after all uploads

**Deliverable**: Real-time progress tracking

### Error Handling & Retry

- [ ] **T150** Add retry logic for network failures (3 attempts)
- [ ] **T151** Handle quota exceeded errors (clear message)
- [ ] **T152** Handle file not found errors (validation before upload)
- [ ] **T153** Handle file too large errors (>5GB for R2)
- [ ] **T154** Handle invalid credentials errors (test connection first)
- [ ] **T155** Add --skip-errors flag to continue batch on failure
- [ ] **T156** Log failed uploads to error file
- [ ] **T157** Allow resume of failed batch uploads

**Deliverable**: Robust error handling

### Testing & Validation

- [ ] **T160** Test 500MB video upload (should be <5 min)
- [ ] **T161** Test 10 file batch upload with progress tracking
- [ ] **T162** Test idempotent workflow (add files later)
- [ ] **T163** Test all media types (video, audio, image, interactive)
- [ ] **T164** Verify no files committed to git
- [ ] **T165** Verify repository size unchanged
- [ ] **T166** Test public URLs are accessible
- [ ] **T167** Validate all success criteria (SC-001 through SC-006)

**Deliverable**: All success criteria met

---

## Phase 3: UI Integration (Optional, Future)

### Item Detail Pages

- [ ] **T200** Display video embeds (Vimeo) on item pages
- [ ] **T201** Add download button for master files (R2)
- [ ] **T202** Display audio player for audio items
- [ ] **T203** Show image galleries for image items
- [ ] **T204** Embed interactive projects (iframes)
- [ ] **T205** Link related items (stills, process shots)

**Deliverable**: Media display on item pages

### Collection Pages

- [ ] **T210** Include media items in collection queries
- [ ] **T211** Display media thumbnails on canvas
- [ ] **T212** Link to item detail pages

**Deliverable**: Media in spatial collections

---

## Dependencies & Execution Order

### Already Complete (Phase 1)

All Phase 1 tasks complete - can use interactive CLI now!

**Current Capability**:
- Select media type
- Enter file paths (validation works)
- Generate database records
- Simulate upload workflow
- See what would happen

**To Actually Upload**:
- Need Phase 2 (R2 + Vimeo integration)

### Phase 2 Prerequisites

**Must complete before Phase 2**:
1. Get Cloudflare R2 account and credentials
2. Get Vimeo Pro account and API token
3. Install SDK packages

**Can parallelize in Phase 2**:
- Group A: R2 integration (T100-T113)
- Group B: Vimeo integration (T120-T130)
- After both: Progress bars (T140-T147)
- After all: Error handling (T150-T157)
- Finally: Testing (T160-T167)

**Estimated Effort**: 6-8 days for Phase 2

---

## Actual vs Planned

### What We Built Differently

**Original Plan** (tasks.md):
- Commander.js CLI with flag arguments
- R2-only upload focus
- Single `upload` command
- Batch mode as separate command

**What We Actually Built**:
- Interactive prompts (better UX)
- Unified multi-type uploader
- Type-aware prompts
- Idempotent workflow
- Database-first approach

### Why Different is Better

1. **UX**: Prompts easier than remembering flags
2. **Extensible**: One script handles all media types
3. **Iterative**: Add files over time (idempotent)
4. **Safe**: Preview before upload, confirmation required
5. **Complete**: Creates proper database records

### What We Kept

- ✅ External storage (R2) pattern
- ✅ No git commits
- ✅ Public URL generation
- ✅ Batch file handling (via globs)
- ✅ Progress tracking (design)
- ✅ Error handling (design)

---

## Success Criteria Status

| Criteria | Status | Notes |
|----------|--------|-------|
| SC-001: 500MB <5min | ⏳ TODO | Need actual R2 upload |
| SC-002: 10 files progress | ⏳ TODO | Need actual upload + progress bars |
| SC-003: Public URLs work | ⏳ TODO | Simulated URLs only |
| SC-004: No git commits | ✅ PASS | Script design excludes git |
| SC-005: Reference in pins | ✅ PASS | Database integration works |
| SC-006: Repo size stable | ✅ PASS | External storage design |

**Phase 1 Complete**: 3/6 criteria (design/database)
**Phase 2 Required**: 3/6 criteria (actual uploads)

---

## Next Actions

### To Use Now (Simulation Mode)

```bash
# Run interactive uploader
node scripts/upload-media-project.js

# Follow prompts, see workflow
# Database records created with placeholder URLs
```

### To Enable Actual Uploads

1. Get Cloudflare R2 credentials
2. Get Vimeo Pro API token
3. Run Phase 2 tasks (T100-T167)
4. Test with real files
5. Validate success criteria

### Alternative: Manual Upload

Can skip Phase 2 if you:
1. Manually upload to R2/Vimeo
2. Copy URLs from platforms
3. Paste into database items
4. Use simulation mode for metadata only

---

**Last Updated**: 2025-11-15
**Status**: Phase 1 shipped, Phase 2 waiting for R2/Vimeo accounts
