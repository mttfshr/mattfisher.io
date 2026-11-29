# Research: NAS Media Upload Workflow

**Feature Branch**: `004-nas-media-workflow`
**Date**: 2025-10-24
**Phase**: 0 (Research & Discovery)

## Research Summary

The NAS Media Upload Workflow enables uploading large media files (videos, high-res images, archives) from local NAS storage directly to Cloudflare R2, bypassing git repository. This research identifies technical approaches for R2 integration, CLI-based upload workflows, progress tracking, and URL generation to support digital work presentation alongside ideas.

## Technical Stack Analysis

### Current Project Foundation

- **Static Site Generator**: VitePress (Vue 3-based) - already in use
- **Frontend Framework**: Vue 3 Composition API - already in use
- **Database**: SQLite with JSON columns (per ADR-006) - already in use
- **Build Target**: Static HTML/CSS/JS deployed to Cloudflare Pages - established
- **Development**: Local Node.js 18+ environment
- **Existing Upload System**: Cloudflare Images API (images only, 10MB limit) - active in scripts/upload-media.js

### Primary Library: AWS SDK v3 for R2

**Requirement**: Upload files up to 5GB to Cloudflare R2 bucket (FR-001, FR-002)

**Option 1: @aws-sdk/lib-storage (Recommended)**

- **Pros**:
  - R2 is S3-compatible, AWS SDK v3 works natively
  - Automatic multipart upload handling for files >100MB
  - Built-in progress callbacks and retry logic
  - Stream-based uploads (no full file in memory)
  - Well-maintained, comprehensive documentation
- **Cons**:
  - Larger dependency than simple HTTP client
  - Requires understanding S3 concepts (buckets, keys, multipart)
- **Use Case**: Primary upload mechanism for CLI tool

**Option 2: Cloudflare Images API (Current Implementation)**

- **Pros**:
  - Already integrated in scripts/upload-media.js
  - Automatic image optimization (variants, formats)
  - Simple HTTP API with fetch/form-data
- **Cons**:
  - Images only (no videos, archives)
  - 10MB file size limit
  - Not suitable for general object storage
- **Decision**: Keep for small image thumbnails, use R2 for large media

**Option 3: Manual S3-Compatible HTTP API**

- **Pros**:
  - Minimal dependencies
  - Full control over requests
- **Cons**:
  - Manual multipart upload implementation (complex)
  - Manual checksum calculation and retry logic
  - Reinventing wheel—AWS SDK solves this
- **Decision**: Rejected—AWS SDK provides battle-tested implementation

**Selected**: **AWS SDK v3 (@aws-sdk/client-s3 + @aws-sdk/lib-storage)** for R2 uploads. Keep existing Cloudflare Images workflow for small image thumbnails.

---

### Upload Strategy for Large Files

**Requirement**: Support files up to 5GB with progress tracking (FR-002, FR-005)

**S3/R2 Official Recommendations**:
- Files < 100MB: Single PUT operation acceptable
- Files 100MB-5GB: Multipart upload recommended
- Files > 5GB: Multipart upload required (5GB single PUT limit)

**Option 1: @aws-sdk/lib-storage Upload Class (Recommended)**

- **Implementation**: Automatic multipart with configurable part size
- **Pros**:
  - Manages multipart uploads automatically (no manual chunk logic)
  - Provides progress events for tracking
  - Handles retry on part failure
  - Supports streaming from file system (low memory footprint)
  - Configurable concurrency (parallel part uploads)
- **Cons**:
  - Less control over individual part operations
- **Use Case**: Primary upload implementation for all file sizes

**Option 2: Manual Multipart Upload**

- **Implementation**: Use CreateMultipartUpload, UploadPart, CompleteMultipartUpload commands directly
- **Pros**:
  - Full control over part sizing and concurrency
  - Can implement custom retry logic per part
- **Cons**:
  - Complex implementation (handle edge cases, cleanup on failure)
  - More code to maintain
  - Must manually coordinate part uploads and final completion
- **Decision**: Defer to post-MVP—@aws-sdk/lib-storage sufficient

**Selected**: **@aws-sdk/lib-storage Upload class** with 10MB parts, 4 concurrent uploads. Automatic multipart for files >100MB, progress callbacks for UI feedback.

**Configuration Details**:

```javascript
{
  partSize: 1024 * 1024 * 10,    // 10MB per part (balance speed/reliability)
  queueSize: 4,                   // 4 concurrent part uploads
  leavePartsOnError: false,       // Cleanup failed multipart uploads
}
```

---

### Authentication & Credentials

**Requirement**: Secure R2 API credential storage (FR-008)

**Option 1: Environment Variables via .env (Recommended)**

- **Implementation**: Store credentials in `.env` file (gitignored), load with `dotenv`
- **Pros**:
  - Already used in project (Cloudflare API tokens in scripts/upload-media.js)
  - Simple, widely adopted pattern
  - .env already in .gitignore—no accidental commits
  - Easy to rotate credentials (update .env, restart process)
- **Cons**:
  - Plaintext on disk (acceptable for single-user local dev)
  - Must be configured per development machine
- **Use Case**: Primary credential storage method

**Option 2: macOS Keychain / Secret Management**

- **Implementation**: Store credentials in system keychain, retrieve via keychain API
- **Pros**:
  - Encrypted at rest
  - OS-level security
- **Cons**:
  - Platform-specific (macOS only)
  - More complex setup
  - Not portable across machines
- **Decision**: Defer to post-MVP—overkill for single-user local dev

**Option 3: Credential File (~/.aws/credentials)**

- **Implementation**: Store credentials in AWS CLI format
- **Pros**:
  - Standard AWS SDK credential chain
  - Familiar to AWS users
- **Cons**:
  - Adds another config file location
  - Less aligned with existing .env pattern
- **Decision**: Rejected—.env simpler and already in use

**Selected**: **Environment variables via .env file**. Add R2-specific credentials to existing .env (Cloudflare Account ID, R2 Access Key ID, R2 Secret Access Key, bucket name).

**Required Environment Variables**:

```bash
CLOUDFLARE_ACCOUNT_ID=abc123def456
R2_ACCESS_KEY_ID=1234567890abcdef
R2_SECRET_ACCESS_KEY=abcdefghijklmnopqrstuvwxyz1234567890
R2_BUCKET_NAME=mattfisher-media
R2_PUBLIC_DOMAIN=media.mattfisher.io
R2_DEV_SUBDOMAIN=mattfisher-media.r2.dev
```

---

### Public URL Generation

**Requirement**: Generate permanent public URLs for uploaded files (FR-012, FR-015)

**Cloudflare R2 Public URL Patterns**:

1. **Custom Domain (Production - Recommended)**:
   - Pattern: `https://media.mattfisher.io/<key>`
   - Example: `https://media.mattfisher.io/videos/2025-10-24/project-demo.mp4`
   - Requires: Custom domain connected to R2 bucket in Cloudflare dashboard
   - Pros: Professional, brandable, no rate limits
   - Cons: DNS configuration required

2. **r2.dev Subdomain (Development)**:
   - Pattern: `https://<bucket-name>.r2.dev/<key>`
   - Example: `https://mattfisher-media.r2.dev/videos/demo.mp4`
   - Requires: Enable r2.dev subdomain in bucket settings
   - Pros: Zero DNS configuration, instant setup
   - Cons: Rate limited, not intended for production traffic

3. **R2 API Endpoint (Not Public)**:
   - Pattern: `https://<account-id>.r2.cloudflarestorage.com/<bucket>/<key>`
   - Purpose: S3 API endpoint, NOT publicly accessible
   - Use: API operations only (requires credentials)

**Selected**: Support both custom domain (production) and r2.dev subdomain (development). Configure via environment variables, prefer custom domain if available.

**URL Construction Strategy**:

```javascript
function getPublicUrl(key) {
  if (R2_PUBLIC_DOMAIN) {
    return `https://${R2_PUBLIC_DOMAIN}/${key}`;
  } else if (R2_DEV_SUBDOMAIN) {
    return `https://${R2_DEV_SUBDOMAIN}/${key}`;
  } else {
    // Fallback: non-public endpoint (warn user)
    return `https://${CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET_NAME}/${key}`;
  }
}
```

---

### CLI Framework Selection

**Requirement**: CLI-based upload workflow (FR-001, MVP scope)

**Option 1: Commander.js (Recommended)**

- **Pros**:
  - Concise API (less boilerplate than yargs)
  - Excellent TypeScript support
  - Widely adopted (Vue CLI, Create React App, Nx)
  - Clean command chaining and option parsing
  - Built-in help generation
- **Cons**:
  - Slightly less feature-rich than yargs (acceptable trade-off)
- **Use Case**: Primary CLI framework for upload commands

**Option 2: Yargs**

- **Pros**:
  - Feature-rich (complex validation, middleware, plugins)
  - Mature, stable
- **Cons**:
  - More verbose API
  - Heavier dependency
- **Decision**: Rejected—Commander.js simpler for our use case

**Option 3: Custom Argument Parsing**

- **Pros**:
  - Zero dependencies
  - Full control
- **Cons**:
  - Reinventing wheel (help text, validation, subcommands)
  - More code to maintain
- **Decision**: Rejected—CLI framework provides better UX

**Selected**: **Commander.js** for command structure, option parsing, and help generation.

**CLI Commands Structure**:

```bash
upload-to-r2 upload <file> [options]      # Single file upload
upload-to-r2 batch <directory> [options]  # Batch upload from directory
upload-to-r2 test                          # Test R2 connection
upload-to-r2 url <key>                     # Generate public URL for key
```

---

### Progress Tracking Implementation

**Requirement**: Show upload progress (FR-005)

**Option 1: cli-progress (Recommended)**

- **Pros**:
  - Visual progress bar in terminal
  - Customizable format (percentage, bytes, ETA, speed)
  - Works with streams and event emitters
  - Lightweight, no external dependencies
- **Cons**:
  - Terminal-only (no GUI, acceptable for CLI tool)
- **Use Case**: Primary progress indication for uploads

**Option 2: ora (Spinner)**

- **Pros**:
  - Simple spinner animation
  - Good for indeterminate progress
- **Cons**:
  - No detailed progress (percentage, bytes remaining)
  - Less informative for large file uploads
- **Decision**: Use for connection testing, not file uploads

**Option 3: Custom Progress Output**

- **Pros**:
  - Full control over output format
- **Cons**:
  - Must handle terminal clearing, cursor positioning
  - Complex for proper ETA and speed calculations
- **Decision**: Rejected—cli-progress handles this well

**Selected**: **cli-progress** for visual progress bars with percentage, bytes transferred, ETA, and upload speed.

**Progress Display Format**:

```
Uploading |████████████████░░░░| 75% | 375.2 MB/500 MB | ETA: 45s | 10.5 MB/s
```

---

### File Organization Strategy

**Requirement**: Organize uploads by folder structure (FR-016, FR-017)

**Recommended Folder Structure in R2**:

```
r2-bucket/
├── videos/
│   ├── 2025-10-24/           # Date-based organization
│   │   └── project-demo.mp4
│   └── projects/             # Category-based organization
│       └── animation-test.mov
├── images/
│   ├── originals/
│   │   └── high-res-photo.png
│   └── 2025-10-24/
│       └── artwork-scan.jpg
├── archives/
│   └── 2025-10-24/
│       └── project-files.zip
└── thumbnails/               # Generated thumbnails
    └── video-thumb-001.jpg
```

**Key Construction Patterns**:

1. **Automatic (Date + Category)**:
   - Input: `/path/to/file.mp4`, category: `videos`
   - Output: `videos/2025-10-24/file.mp4`

2. **Custom Key**:
   - Input: Custom key `projects/2025/animation/demo.mp4`
   - Output: `projects/2025/animation/demo.mp4`

3. **Preserve Path**:
   - Input: `/Volumes/NAS/projects/video/demo.mp4`, base: `/Volumes/NAS/`
   - Output: `projects/video/demo.mp4`

**Implementation**: CLI option `--key` for custom paths, `--preserve-path` for directory structure preservation, default to date-based organization.

---

### Batch Upload Strategy

**Requirement**: Batch uploads with concurrent transfers (FR-006)

**Option 1: Sequential Uploads (Simple)**

- **Pros**: Simple implementation, predictable behavior
- **Cons**: Slow for multiple files (no parallelization)
- **Decision**: Too slow, rejected

**Option 2: Promise.all (Unlimited Concurrency)**

- **Pros**: Maximum speed
- **Cons**: Can overwhelm network/API (rate limits, connection issues)
- **Decision**: Dangerous, rejected

**Option 3: Controlled Concurrency Queue (Recommended)**

- **Implementation**: Process N files at a time, queue remaining
- **Pros**:
  - Balance speed and stability
  - Prevents API rate limits
  - Predictable network usage
- **Cons**:
  - Slightly more complex than Promise.all
- **Use Case**: Primary batch upload strategy

**Selected**: **Controlled concurrency with configurable parallel uploads**. Default 3 concurrent uploads, configurable via `--parallel <n>` CLI option.

**Implementation Pattern**:

```javascript
async function uploadBatch(files, parallelLimit = 3) {
  const queue = [...files];
  const results = [];

  while (queue.length > 0) {
    const batch = queue.splice(0, parallelLimit);
    const batchResults = await Promise.all(batch.map(uploadFile));
    results.push(...batchResults);
  }

  return results;
}
```

---

## Technical Decisions Summary

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **R2 Upload Library** | @aws-sdk/lib-storage | Automatic multipart, progress callbacks, retry logic |
| **S3 Client** | @aws-sdk/client-s3 | R2 S3-compatibility, mature SDK, streaming support |
| **Upload Strategy** | Multipart (10MB parts, 4 concurrent) | Optimal for 100MB-5GB files, balances speed/reliability |
| **Credentials Storage** | Environment variables (.env) | Already in use, simple, gitignored |
| **CLI Framework** | Commander.js | Concise API, excellent help generation, widely adopted |
| **Progress Tracking** | cli-progress | Visual progress bar with ETA/speed, terminal-friendly |
| **Public URLs** | Custom domain + r2.dev fallback | Production-ready + development convenience |
| **Batch Uploads** | Controlled concurrency (3 parallel default) | Balance speed and API limits |
| **File Organization** | Date-based folders + custom keys | Automatic organization with flexibility |

---

## Performance Estimates

**Single Upload (500MB file)**:

- Network: 50 Mbps upload speed
- Multipart: 10MB parts, 4 concurrent
- Estimated time: ~1.5 minutes
- Memory usage: <50MB (streaming from disk)
- **Meets SC-001**: <5 minutes for 500MB file ✓

**Batch Upload (10 files, 100MB each)**:

- Concurrency: 3 files simultaneously
- Per-file: ~25 seconds
- Total: ~3.5 minutes (3 batches: 3+3+3+1)
- **Meets SC-002**: 10 files with progress tracking ✓

**Repository Size Impact**:

- Files stored in R2: External to git
- Database adds: URL references only (~100 bytes per file)
- 1000 uploads: ~100KB additional data (URLs in SQLite)
- **Meets SC-004, SC-006**: No files in repo, size unaffected ✓

---

## Integration Points

### Existing Codebase Integration

**scripts/upload-media.js** (Current Implementation):
- Uses Cloudflare Images API for image thumbnails
- Maintains JSON catalog of uploaded images
- Environment variables already configured

**New Implementation** (scripts/upload-to-r2.js):
- Parallel system for large media files
- Separate R2 configuration module
- CLI-based workflow (not catalog-based)

**Coexistence Strategy**:
- **Small images (<10MB)**: Continue using Cloudflare Images for optimization
- **Large media (>10MB or non-images)**: Use R2 for object storage
- **Pin metadata**: Support both Cloudflare Images URLs and R2 URLs

### Pin Metadata Integration

**Extend pins.data JSON column** (from spec 001):

```json
{
  "artist": "Example",
  "year": 2025,
  "tags": ["#videos", "#projects"],
  "thumbnail_url": "https://imagedelivery.net/...",  // Cloudflare Images (small)
  "media_url": "https://media.mattfisher.io/videos/2025-10-24/demo.mp4",  // R2 (large)
  "media_type": "video/mp4",
  "media_size": 524288000,  // bytes
  "uploaded_at": "2025-10-24T10:00:00Z"
}
```

**No schema changes required**: JSON column is flexible, add new keys as needed.

---

## Risk Mitigation

**Risk 1: Upload failure mid-transfer (large files)**

- **Mitigation**: @aws-sdk/lib-storage handles retry automatically
- **Fallback**: Manual retry via CLI (re-run upload command)
- **Monitoring**: Progress bar shows where upload stopped

**Risk 2: API rate limits (batch uploads)**

- **Mitigation**: Controlled concurrency (3 parallel default)
- **Fallback**: Reduce concurrency with `--parallel 1` flag
- **Monitoring**: CLI shows which files failed (retry individually)

**Risk 3: File already exists at target key**

- **Mitigation**: S3/R2 overwrites by default (acceptable for MVP)
- **Post-MVP**: Add `--no-overwrite` flag to check existence first
- **User Control**: User chooses custom keys to avoid conflicts

**Risk 4: Cloudflare quota exceeded**

- **Mitigation**: R2 has generous free tier (10GB storage, zero egress)
- **Monitoring**: CLI shows upload errors (quota messages)
- **Fallback**: User upgrades Cloudflare plan or deletes old files

**Risk 5: Public URL domain not configured**

- **Mitigation**: CLI warns if no public domain/subdomain set
- **Fallback**: Use r2.dev subdomain (auto-generated, works immediately)
- **Post-MVP**: Add domain setup guide to quickstart

---

## Next Steps

1. Update `plan.md` with technical context from this research
2. Generate `data-model.md` with upload record schema (if needed)
3. Generate `contracts/` with R2 upload operations
4. Generate `quickstart.md` with R2 setup, CLI usage, and testing procedures
5. Update agent context with new dependencies (@aws-sdk/client-s3, commander, cli-progress)
