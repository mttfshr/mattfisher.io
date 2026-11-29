# Tasks: NAS Media Upload Workflow

**Input**: Design documents from `/specs/004-nas-media-workflow/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and dependencies

- [ ] T001 Install R2 upload dependencies via npm (npm install @aws-sdk/client-s3 @aws-sdk/lib-storage commander cli-progress)
- [ ] T002 [P] Update .env file to add R2 credential placeholders (CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_DOMAIN)
- [ ] T003 [P] Update .env.example file to add R2 credential documentation and placeholders
- [ ] T004 [P] Update package.json to add npm scripts (upload-r2, upload-r2:test)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core R2 configuration and upload infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T005 Create R2 configuration module at scripts/lib/r2-config.js with R2Config class
- [ ] T006 [P] Implement R2Config.validate() method to check required environment variables
- [ ] T007 [P] Implement R2Config.getClient() method to create S3Client with R2 endpoint
- [ ] T008 [P] Implement R2Config.testConnection() method using HeadBucketCommand
- [ ] T009 Create R2UrlBuilder class in scripts/lib/r2-config.js with getPublicUrl() method
- [ ] T010 [P] Implement R2UrlBuilder.buildKey() method for date-based organization
- [ ] T011 [P] Implement R2UrlBuilder.buildCustomKey() method for custom paths
- [ ] T012 Export r2Config singleton instance from scripts/lib/r2-config.js

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 3 - Cloudflare R2 Configuration (Priority: P1) 🎯 MVP Foundation

**Goal**: Configure Cloudflare R2 bucket settings once, so all subsequent uploads work reliably

**Independent Test**: Configure R2 bucket with API tokens, test connection with `npm run upload-r2 test`, and verify bucket is accessible

### Implementation for User Story 3

- [ ] T013 [P] [US3] Create CLI entry point at scripts/upload-to-r2.js with shebang and Commander.js setup
- [ ] T014 [P] [US3] Implement `test` command in upload-to-r2.js to call r2Config.testConnection()
- [ ] T015 [US3] Add error handling for test command (bucket not found, access denied, network errors)
- [ ] T016 [US3] Make upload-to-r2.js executable (chmod +x scripts/upload-to-r2.js)
- [ ] T017 [US3] Test R2 connection via npm run upload-r2:test and verify all error cases

**Checkpoint**: At this point, User Story 3 should be fully functional - R2 configuration validated, connection test command works

---

## Phase 4: User Story 1 - Direct NAS to Cloudflare Upload (Priority: P1) 🎯 MVP Core

**Goal**: Upload large media files from NAS directly to Cloudflare R2 with progress tracking

**Independent Test**: Upload a 500MB file from NAS to R2, verify public URL is returned and accessible, confirm no files committed to Git

### Implementation for User Story 1

- [ ] T018 [P] [US1] Create helper function getMimeType() in upload-to-r2.js to detect MIME types from file extensions
- [ ] T019 [P] [US1] Create helper function formatBytes() in upload-to-r2.js to format file sizes
- [ ] T020 [P] [US1] Create helper function createProgressBar() in upload-to-r2.js using cli-progress library
- [ ] T021 [US1] Implement uploadFileToR2() function in upload-to-r2.js with file validation
- [ ] T022 [US1] Add streaming file upload to uploadFileToR2() using @aws-sdk/lib-storage Upload class
- [ ] T023 [US1] Integrate progress tracking in uploadFileToR2() with httpUploadProgress event handler
- [ ] T024 [US1] Implement `upload` command in upload-to-r2.js with file argument and category option
- [ ] T025 [P] [US1] Add --key option to upload command for custom object keys
- [ ] T026 [P] [US1] Add --dry-run option to upload command for preview without executing
- [ ] T027 [US1] Test single file upload with npm run upload-r2 upload /path/to/file.mp4
- [ ] T028 [US1] Test upload with custom key via --key option
- [ ] T029 [US1] Test dry-run mode and verify no actual upload occurs
- [ ] T030 [US1] Verify uploaded file appears in R2 bucket with correct public URL
- [ ] T031 [US1] Verify no files committed to Git repository after upload (SC-004)
- [ ] T032 [P] [US1] Create helper function findFiles() in upload-to-r2.js to scan directories
- [ ] T033 [P] [US1] Create helper function matchesPattern() in upload-to-r2.js for glob pattern matching
- [ ] T034 [US1] Implement uploadBatch() function in upload-to-r2.js with controlled concurrency
- [ ] T035 [US1] Implement `batch` command in upload-to-r2.js with directory argument
- [ ] T036 [P] [US1] Add --recursive option to batch command for subdirectories
- [ ] T037 [P] [US1] Add --pattern option to batch command for file filtering (e.g., "*.mp4")
- [ ] T038 [P] [US1] Add --parallel option to batch command for concurrent uploads (default: 3)
- [ ] T039 [P] [US1] Add --preserve-path option to batch command for directory structure preservation
- [ ] T040 [US1] Test batch upload with npm run upload-r2 batch /path/to/directory
- [ ] T041 [US1] Test batch upload with --pattern "*.mp4" option
- [ ] T042 [US1] Test batch upload with --parallel 5 option and verify concurrent uploads
- [ ] T043 [US1] Verify batch upload summary shows success/failure counts
- [ ] T044 [US1] Validate 500MB file uploads in under 5 minutes (SC-001)
- [ ] T045 [US1] Validate 10 files upload with progress tracking (SC-002)

**Checkpoint**: At this point, User Stories 1 AND 3 should both work independently - can upload files to R2 with CLI tool, receive public URLs

---

## Phase 5: User Story 2 - URL Integration with Pins & Content (Priority: P1) 🎯 MVP Integration

**Goal**: Reference uploaded R2 media URLs in pins and display them in Gallery

**Independent Test**: Upload a file, create a pin with the R2 URL, and verify the URL works in pin display (Studio and Gallery)

### Implementation for User Story 2

- [ ] T046 [P] [US2] Update PinCard.vue at .vitepress/theme/components/PinCard.vue to add media link section
- [ ] T047 [P] [US2] Add computed property mediaIcon in PinCard.vue to show icon based on media_type
- [ ] T048 [P] [US2] Add computed property mediaLabel in PinCard.vue to show label based on media_type
- [ ] T049 [P] [US2] Add formatSize() method in PinCard.vue to format media_size
- [ ] T050 [US2] Add conditional rendering for media link in PinCard.vue template (v-if="pin.mediaUrl")
- [ ] T051 [US2] Add CSS styles for .media-link and .media-button in PinCard.vue
- [ ] T052 [P] [US2] Update .vitepress/build/generateGallery.ts to include media_url, media_type, media_size in page data
- [ ] T053 [US2] Create test pin in Studio with R2 media URL (media_url, media_type, media_size, uploaded_at in data JSON)
- [ ] T054 [US2] Verify media link displays correctly in Studio PinCard component
- [ ] T055 [US2] Build Gallery with npm run build and verify media URLs included in static pages
- [ ] T056 [US2] Verify media link works in deployed Gallery (SC-005)
- [ ] T057 [US2] Test clicking media link opens file in new tab from R2 public URL
- [ ] T058 [US2] Verify repository size remains unaffected by media uploads (SC-006)

**Checkpoint**: All user stories should now be independently functional - complete upload workflow from NAS to R2 to pin display

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final validation

- [ ] T059 [P] Implement `url` command in upload-to-r2.js to generate public URLs for R2 keys
- [ ] T060 [P] Add --help documentation to all CLI commands
- [ ] T061 [P] Add error handling for file not found, file too large (>5GB), network errors
- [ ] T062 [P] Add retry logic for upload failures (optional enhancement)
- [ ] T063 [P] Create example pins in data-model.md format for documentation
- [ ] T064 Test upload with various file types (video/mp4, image/png, application/zip)
- [ ] T065 [P] Validate all success criteria met (SC-001 through SC-006)
- [ ] T066 [P] Document R2 setup procedure in quickstart.md (already complete, verify accuracy)
- [ ] T067 Run full workflow test: upload file → create pin → build Gallery → verify display
- [ ] T068 [P] Add progress bar ETA and speed calculations validation
- [ ] T069 Final verification: no files in Git, all URLs public, repository size stable

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - US3 (R2 Configuration) should complete first (validates setup)
  - US1 (Direct Upload) builds on US3 (uses validated config)
  - US2 (Pin Integration) builds on US1 (uses uploaded URLs)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 3 (P1)**: Can start after Foundational (Phase 2) - Validates R2 configuration
- **User Story 1 (P1)**: Can start after US3 - Uses validated R2 config for uploads
- **User Story 2 (P1)**: Can start after US1 - Integrates uploaded URLs into pins

**Recommended Execution Order**: US3 → US1 → US2 (validates config before upload before integration)

### Within Each User Story

- **US3**: R2Config implementation → CLI test command → Connection validation
- **US1**: Helper functions → Single upload → Batch upload → Validation
- **US2**: PinCard updates → Gallery build updates → Pin creation → Display validation

### Parallel Opportunities

**Phase 1 (Setup)**: All 4 tasks can run in parallel (different files, no dependencies)
- T001 (npm install), T002 (.env), T003 (.env.example), T004 (package.json)

**Phase 2 (Foundational)**: 2 parallel groups
- Group 1: T005, T006, T007, T008 (R2Config class methods)
- Group 2: T009, T010, T011 (R2UrlBuilder class methods)
- T012 (export) depends on both groups

**Phase 3 (US3)**: 2 parallel groups
- Group 1: T013, T014 (CLI and test command)
- Group 2: T015 (error handling)
- Group 3: T016, T017 (executable and testing)

**Phase 4 (US1)**: Many parallel opportunities
- Group 1: T018, T019, T020 (helper functions)
- Group 2: T021-T023 (uploadFileToR2 implementation)
- Group 3: T024, T025, T026 (CLI options)
- Group 4: T032, T033 (batch helpers)
- Group 5: T034-T039 (batch implementation and options)

**Phase 5 (US2)**: 2 parallel groups
- Group 1: T046, T047, T048, T049, T050, T051 (PinCard updates)
- Group 2: T052 (Gallery build updates)

**Phase 6 (Polish)**: Many parallel tasks
- T059, T060, T061, T062, T063, T064, T065, T066, T068, T069 (all independent)

**Total Parallelizable Tasks**: 39 tasks marked [P] out of 69 total tasks

---

## Parallel Example: User Story 1

```bash
# Launch helper functions in parallel:
Task: "Create helper function getMimeType() in upload-to-r2.js"
Task: "Create helper function formatBytes() in upload-to-r2.js"
Task: "Create helper function createProgressBar() in upload-to-r2.js"

# Launch CLI options in parallel:
Task: "Add --key option to upload command for custom object keys"
Task: "Add --dry-run option to upload command for preview"

# Launch batch helpers in parallel:
Task: "Create helper function findFiles() in upload-to-r2.js"
Task: "Create helper function matchesPattern() in upload-to-r2.js"

# Launch batch options in parallel:
Task: "Add --recursive option to batch command"
Task: "Add --pattern option to batch command"
Task: "Add --parallel option to batch command"
Task: "Add --preserve-path option to batch command"
```

---

## Implementation Strategy

### MVP First (User Stories 3 + 1 Only)

1. Complete Phase 1: Setup (T001-T004)
2. Complete Phase 2: Foundational (T005-T012) - CRITICAL
3. Complete Phase 3: User Story 3 (T013-T017) - Configuration
4. Complete Phase 4: User Story 1 (T018-T045) - Upload
5. **STOP and VALIDATE**: Test User Stories 3 and 1 independently
   - Test R2 connection with npm run upload-r2:test
   - Upload 500MB file and verify public URL
   - Test batch upload with multiple files
   - Verify no files in git repository
   - Measure upload time (should be <5 min for 500MB)
6. Deploy CLI tool for use

**MVP Scope**: 45 tasks (T001-T045)
**Estimated Effort**: 18-24 hours

### Incremental Delivery

1. Complete Setup + Foundational (T001-T012) → R2 config ready
2. Add User Story 3 (T013-T017) → Test connection → Validate (Configuration MVP!)
   - **Value**: R2 credentials validated, connection working
3. Add User Story 1 (T018-T045) → Test uploads → Validate (Upload MVP!)
   - **Value**: Can upload files to R2, receive public URLs
4. Add User Story 2 (T046-T058) → Test pin display → Validate (Full Integration!)
   - **Value**: R2 media integrated into pins, displayed in Gallery
5. Add Polish (T059-T069) → Final validation → Deploy
   - **Value**: Complete feature with error handling, documentation

**Full Feature Scope**: 69 tasks
**Estimated Effort**: 26-35 hours

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (T001-T012)
2. Once Foundational is done:
   - **Developer A**: User Story 3 (T013-T017) - R2 configuration
   - **Developer B**: User Story 1 helpers (T018-T020) - Start preparing upload functions
3. After US3 validates:
   - **Developer A**: User Story 1 single upload (T021-T031)
   - **Developer B**: User Story 1 batch upload (T032-T045)
4. After US1 completes:
   - **Developer A**: User Story 2 PinCard (T046-T051)
   - **Developer B**: User Story 2 Gallery (T052-T058)
5. Polish phase: Split tasks as available

---

## Success Criteria Mapping

Each user story maps to specific success criteria from spec.md:

**User Story 3 (R2 Configuration)** → FR-008, FR-009, FR-010, FR-011
- FR-008: Secure credential storage in .env ✅ (T002, T003)
- FR-009: Configurable bucket name and path ✅ (T005-T012)
- FR-010: Validate credentials before upload ✅ (T006, T013-T017)
- FR-011: Test upload capability ✅ (T014-T017)

**User Story 1 (Direct Upload)** → SC-001, SC-002, SC-003, SC-004, SC-006, FR-001-FR-007
- SC-001: 500MB file <5 minutes ✅ (T044)
- SC-002: 10 files with progress tracking ✅ (T045)
- SC-003: Public URLs immediately accessible ✅ (T030)
- SC-004: No files in git ✅ (T031)
- SC-006: Repository size unaffected ✅ (T031)
- FR-001: Upload mechanism ✅ (T021-T023)
- FR-002: Support files up to 5GB ✅ (T021, T061)
- FR-003: No git commits ✅ (T031)
- FR-004: Return public URL ✅ (T024)
- FR-005: Show progress ✅ (T023)
- FR-006: Batch uploads ✅ (T034-T043)
- FR-007: Handle failures ✅ (T061, T062)

**User Story 2 (Pin Integration)** → SC-005, FR-012-FR-018
- SC-005: Reference URLs in pins ✅ (T053-T057)
- FR-012: Generate public URLs ✅ (T009, T059)
- FR-013: Store URLs in pin metadata ✅ (T053)
- FR-014: Support custom URL paths ✅ (T025, T011)
- FR-015: Enable public access ✅ (via R2 config)
- FR-016: Organize by folder structure ✅ (T010, T039)
- FR-017: Meaningful file naming ✅ (T010, T011)
- FR-018: Track upload metadata ✅ (data-model.md integration)

**Polish Phase** → All success criteria validated
- Final validation in T065-T069 confirms all SC-001 through SC-006 met

---

## Notes

- [P] tasks = different files, no dependencies - can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Tests are OPTIONAL - not explicitly requested in spec, focus on functional implementation
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- All file paths are relative to repository root
- R2 credentials NEVER committed to Git (stored in .env, which is gitignored)
- No database migrations required (JSON column extension only)
