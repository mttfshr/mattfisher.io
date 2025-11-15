# Feature Specification: NAS Media Upload Workflow

**Feature Branch**: `spec-kit`
**Created**: October 20, 2025
**Updated**: November 15, 2025
**Status**: Phase 1 Implemented
**Input**: User requirement for uploading digital files from NAS directly to Cloudflare, bypassing git repository

---

## Implementation Status

**Phase 1 Complete** (November 2025):
- ✅ Interactive upload CLI for all media types (video, audio, image, interactive)
- ✅ Idempotent workflow (can add files to existing items)
- ✅ Database integration (creates proper item records)
- ✅ Upload simulation (shows workflow without actual R2/Vimeo)
- ✅ Comprehensive workflow documentation

**Phase 2 Pending**:
- ⏳ Actual R2 upload implementation
- ⏳ Actual Vimeo upload implementation
- ⏳ Progress bars and error handling

**See**:
- [plan-ACTUAL.md](./plan-ACTUAL.md) - What was actually built
- [tasks-ACTUAL.md](./tasks-ACTUAL.md) - Completed and remaining tasks
- [docs/workflows/MEDIA-UPLOAD-WORKFLOW.md](../../docs/workflows/MEDIA-UPLOAD-WORKFLOW.md) - Usage guide

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)

**Tables Used**: 
- `items` (stores Cloudflare R2 URLs for uploaded media)

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - uses items table, especially video/image types

**Architectural Pattern**: 
- Type-driven polymorphism (video/image types with external URLs)

**Related ADRs**: 
- ADR-002 (Static-Only Deployment)
- ADR-003 (Local Dev Only Private Features - uploads from local dev)
- ADR-006 (Storage Architecture)

---

## User Scenarios & Testing

### User Story 1 - Direct NAS to Cloudflare Upload (Priority: P1)

As the site owner, I need to upload large media files from my NAS directly to Cloudflare storage, so that I can include digital work without bloating the Git repository or storing files locally.

**Why this priority**: This enables including large media files (videos, high-res images, archives) without the repo bloat constraints that apply to smaller metadata/pin images. Direct Cloudflare upload workflow is essential for managing digital work at scale.

**Independent Test**: Can be fully tested by uploading a 500MB file from NAS to Cloudflare, getting a public URL back, and verifying that URL is accessible and serves the file correctly.

**Acceptance Scenarios**:

1. **Given** I have a large media file on my NAS (e.g., 500MB video), **When** I trigger an upload workflow, **Then** the file is transferred directly to Cloudflare storage without being committed to Git
2. **Given** the upload completes, **When** I receive a public URL, **Then** that URL can be used in pin metadata or content references
3. **Given** I have multiple files to upload, **When** I batch upload them, **Then** all files are transferred and I receive URLs for each
4. **Given** an upload is in progress, **When** I check the status, **Then** I see progress indication (bytes transferred, percentage complete, ETA)

---

### User Story 2 - URL Integration with Pins & Content (Priority: P1)

As the site owner, I need to reference uploaded NAS media files in pins and content, so that digital work is linked and presented alongside ideas that influenced it.

**Why this priority**: Upload workflow is useless without ability to use the uploaded URLs. Integration with pin metadata and content references makes uploaded files actionable in Create and Show modes..

**Independent Test**: Can be fully tested by uploading a file, creating a pin with the Cloudflare URL as the thumbnail or reference, and verifying the URL works in the pin display.

**Acceptance Scenarios**:

1. **Given** I have uploaded a media file to Cloudflare, **When** I create a pin or content item, **Then** I can paste the Cloudflare URL and it displays correctly
2. **Given** I use a Cloudflare URL in a pin, **When** the Gallery displays the pin, **Then** the media loads from the Cloudflare URL without errors
3. **Given** I reference an uploaded file in multiple pins or pages, **When** I update the file on Cloudflare, **Then** all references reflect the updated content
4. **Given** I want to organize uploaded media, **When** I create URLs, **Then** I can use meaningful path structures (e.g., `/media/videos/project-name/file.mp4`)

---

### User Story 3 - Cloudflare R2 Configuration (Priority: P1)

As the site owner, I need to configure Cloudflare R2 bucket settings once, so that all subsequent uploads work reliably without manual configuration per upload.

**Why this priority**: Configuration is foundational. Without proper setup, the upload workflow fails. One-time configuration enables the entire feature.

**Independent Test**: Can be fully tested by configuring R2 bucket with API tokens, testing a single upload, and verifying files appear in the bucket with correct permissions.

**Acceptance Scenarios**:

1. **Given** I have a Cloudflare account with R2 enabled, **When** I configure API credentials locally, **Then** the system authenticates successfully
2. **Given** I have configured R2, **When** I specify a bucket name and upload path, **Then** uploads are directed to that location
3. **Given** uploaded files are in R2, **When** I configure public access, **Then** generated URLs are publicly accessible and serve files correctly
4. **Given** I want to organize files, **When** I configure folder structures, **Then** uploads can be organized by category/type

---

## Edge Cases

- What happens when an upload is interrupted mid-transfer? (Resume capability or manual retry)
- What happens when a file already exists at the target URL? (Overwrite, version, or error handling)
- What happens when Cloudflare API is temporarily unavailable? (Queue upload for retry or fail gracefully)
- What happens when a file is extremely large (1GB+)? (Chunk upload or streaming)
- What happens when upload quota is exceeded? (Clear error message with quota info)
- What happens when a URL expires or bucket is deleted? (Pin references break; need migration workflow)

---

## Requirements

### Functional Requirements

#### Upload Workflow

- **FR-001**: System MUST provide a mechanism to upload files from local NAS directly to Cloudflare R2 bucket
- **FR-002**: Upload mechanism MUST support files up to 5GB in size
- **FR-003**: System MUST NOT commit uploaded files to Git repository
- **FR-004**: System MUST return a public Cloudflare URL after successful upload
- **FR-005**: System MUST show upload progress (bytes transferred, percentage, ETA)
- **FR-006**: System MUST allow batch uploads (multiple files simultaneously)
- **FR-007**: System MUST handle upload failures gracefully with error messages and retry capability

#### R2 Configuration

- **FR-008**: System MUST securely store Cloudflare R2 API credentials (locally, not in repo)
- **FR-009**: System MUST support configurable R2 bucket name and upload path prefix
- **FR-010**: System MUST validate credentials before attempting uploads
- **FR-011**: System MUST provide test upload capability to verify configuration

#### URL Generation & Storage

- **FR-012**: System MUST generate permanent public URLs for uploaded files
- **FR-013**: System MUST store Cloudflare URLs in pin metadata or content references
- **FR-014**: System MUST support custom URL paths (organized by category/type)
- **FR-015**: System MUST enable public access to uploaded files (default behavior)

#### File Organization

- **FR-016**: System MUST allow organizing uploads by folder structure (e.g., `/videos/`, `/images/`, `/archives/`)
- **FR-017**: System MUST support meaningful file naming in R2 bucket
- **FR-018**: System MUST track upload metadata (file size, upload timestamp, file type)

### Key Entities

**Cloudflare Upload Configuration**
- R2 bucket name
- API credentials (Access Key ID, Secret Access Key) - stored securely, never in repo
- Upload path prefix (base folder in R2)
- Public URL base domain

**Upload Record**
- File name (local source)
- Upload timestamp
- File size
- Cloudflare R2 URL
- Upload status (success/failure)
- File type/category

---

## Success Criteria

- **SC-001**: Users can upload a 500MB file from NAS to Cloudflare in under 5 minutes
- **SC-002**: Users can upload 10 files simultaneously and track progress for all uploads
- **SC-003**: Uploaded files are immediately accessible via public Cloudflare URLs
- **SC-004**: No uploaded files are committed to Git repository
- **SC-005**: Users can reference Cloudflare URLs in pins and content without errors
- **SC-006**: Repository size remains unaffected by media uploads (all files stored externally)

---

## Assumptions

- **Single Developer**: Site owner manages uploads directly. No multi-user upload workflows.
- **Local Development**: Uploads triggered from local development environment, not production.
- **Cloudflare R2 Available**: Site owner has Cloudflare account with R2 enabled.
- **API Credentials Local**: R2 API credentials stored locally in development environment (environment variables, config file, or secure local storage). Never committed to Git.
- **Batch Upload Support**: CLI or script-based upload capability, not necessarily real-time streaming uploads.
- **File Persistence**: Uploaded files persist indefinitely in R2 bucket. Deletion managed manually by site owner.

---

## Scope Boundaries

### In Scope for MVP
- Direct R2 bucket upload for local files
- CLI or script-based upload workflow
- Public URL generation for uploaded files
- Basic file organization (folder structure in R2)
- Integration with pin metadata and content references

### Out of Scope
- Real-time streaming uploads (batch/CLI first)
- Automatic sync from NAS (manual trigger only)
- Versioning/rollback of uploaded files
- File compression or optimization
- Multi-user upload workflows
- Web-based upload UI (CLI/script-based for MVP)
- Cloudflare Workers or edge processing of uploaded media

---

**Version**: 1.0 Draft | **Status**: Ready for Review | **Last Updated**: October 20, 2025
