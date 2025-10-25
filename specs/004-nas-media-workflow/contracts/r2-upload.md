# R2 Upload Operations Contract

**Feature**: NAS Media Upload Workflow
**Context**: Local Development (CLI Tool)
**Purpose**: Define operations for uploading files from NAS to Cloudflare R2 storage

## Upload Operations

### Upload File to R2

**Operation**: `uploadFileToR2(filePath: string, options: UploadOptions): Promise<UploadResult>`

**Purpose**: Upload a single file from local filesystem to Cloudflare R2 bucket with progress tracking.

**Input**:

```typescript
interface UploadOptions {
  category?: string;        // File category (videos, images, archives), default: 'media'
  customKey?: string;       // Custom object key, overrides automatic key generation
  preservePath?: boolean;   // Preserve directory structure from basePath
  basePath?: string;        // Base path for preservePath mode
  dryRun?: boolean;         // Preview upload without executing
}
```

**Process Flow**:

1. **Validate Input**:
   - Check file exists and is readable
   - Verify file size <5GB (R2 single PUT limit)
   - Validate R2 configuration (credentials, bucket name)

2. **Generate Object Key**:
   - If `customKey`: Use sanitized custom key
   - If `preservePath`: Build key from relative path
   - Default: `{category}/{YYYY-MM-DD}/{filename}`

3. **Initiate Upload**:
   - Create read stream from file (no full load into memory)
   - Configure Upload with multipart settings (10MB parts, 4 concurrent)
   - Attach progress event handler

4. **Track Progress**:
   - Emit progress events (bytes transferred, percentage, ETA, speed)
   - Display CLI progress bar with real-time updates

5. **Complete Upload**:
   - Await upload completion
   - Generate public URL (custom domain or r2.dev subdomain)
   - Return result with URL, key, ETag

**Implementation**:

```javascript
import { S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { createReadStream } from 'fs';
import { stat } from 'fs/promises';
import path from 'path';
import cliProgress from 'cli-progress';

async function uploadFileToR2(filePath, options = {}) {
  const {
    category = 'media',
    customKey = null,
    preservePath = false,
    basePath = null,
    dryRun = false,
  } = options;

  // 1. Validate
  await validateFile(filePath);
  r2Config.validate();

  const stats = await stat(filePath);
  const fileSize = stats.size;

  // 2. Generate key
  const urlBuilder = new R2UrlBuilder(r2Config);
  let key;
  if (customKey) {
    key = urlBuilder.buildCustomKey(customKey);
  } else if (preservePath && basePath) {
    const relativePath = path.relative(basePath, filePath);
    key = urlBuilder.buildCustomKey(relativePath);
  } else {
    const filename = path.basename(filePath);
    key = urlBuilder.buildKey(filename, category);
  }

  if (dryRun) {
    return {
      dryRun: true,
      file: filePath,
      key: key,
      publicUrl: urlBuilder.getPublicUrl(key),
      size: fileSize
    };
  }

  // 3. Initiate upload
  const fileStream = createReadStream(filePath);
  const upload = new Upload({
    client: r2Config.getClient(),
    params: {
      Bucket: r2Config.bucketName,
      Key: key,
      Body: fileStream,
      ContentType: getMimeType(filePath),
    },
    partSize: 1024 * 1024 * 10, // 10MB parts
    queueSize: 4,                // 4 concurrent parts
    leavePartsOnError: false,
  });

  // 4. Track progress
  const progressBar = createProgressBar(fileSize);
  let lastLoaded = 0;
  let lastTime = Date.now();

  upload.on('httpUploadProgress', (progress) => {
    const now = Date.now();
    const timeDiff = (now - lastTime) / 1000;
    const bytesDiff = progress.loaded - lastLoaded;
    const speed = timeDiff > 0 ? bytesDiff / timeDiff : 0;

    progressBar.update(progress.loaded, {
      transferred: formatBytes(progress.loaded),
      total: formatBytes(fileSize),
      speed: formatBytes(speed) + '/s',
    });

    lastLoaded = progress.loaded;
    lastTime = now;
  });

  // 5. Complete upload
  const result = await upload.done();
  progressBar.stop();

  const publicUrl = urlBuilder.getPublicUrl(key);

  return {
    success: true,
    file: filePath,
    key: key,
    publicUrl: publicUrl,
    etag: result.ETag,
    location: result.Location,
    size: fileSize,
    uploadedAt: new Date().toISOString(),
  };
}

async function validateFile(filePath) {
  try {
    await fs.access(filePath, fs.constants.R_OK);
  } catch {
    throw new Error(`File not accessible: ${filePath}`);
  }

  const stats = await stat(filePath);
  const maxSize = 5 * 1024 * 1024 * 1024; // 5GB
  if (stats.size > maxSize) {
    throw new Error(`File too large: ${formatBytes(stats.size)} (max 5GB)`);
  }

  return true;
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.mp4': 'video/mp4',
    '.mov': 'video/quicktime',
    '.avi': 'video/x-msvideo',
    '.webm': 'video/webm',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.pdf': 'application/pdf',
    '.zip': 'application/zip',
    '.tar': 'application/x-tar',
    '.gz': 'application/gzip',
  };
  return mimeTypes[ext] || 'application/octet-stream';
}
```

**Output**:

```typescript
interface UploadResult {
  success: boolean;
  file: string;             // Original file path
  key: string;              // R2 object key
  publicUrl: string;        // Public URL (custom domain or r2.dev)
  etag: string;             // ETag from R2 (checksum)
  location: string;         // R2 API endpoint URL
  size: number;             // File size in bytes
  uploadedAt: string;       // ISO 8601 timestamp
}
```

**Error Handling**:

- File not found → throw with clear message
- File too large → throw with size limit
- Credentials invalid → throw with validation error
- Upload failure → throw with R2 error message (network, quota, etc.)
- Progress bar stops on error, terminal restored

**Performance**:

- Streaming upload: Memory usage <50MB (10MB parts, 4 concurrent = 40MB buffer)
- 500MB file on 50 Mbps: ~1.5 minutes (meets SC-001)
- Progress updates: ~10 times per second (smooth bar animation)

---

### Batch Upload

**Operation**: `uploadBatch(files: string[], options: BatchUploadOptions): Promise<UploadResult[]>`

**Purpose**: Upload multiple files with controlled concurrency.

**Input**:

```typescript
interface BatchUploadOptions extends UploadOptions {
  parallelLimit?: number;   // Max concurrent uploads, default: 3
}
```

**Process Flow**:

1. **Queue Management**: Create queue of files to upload
2. **Concurrent Upload**: Process `parallelLimit` files simultaneously
3. **Progress Tracking**: Show progress for each file individually
4. **Error Handling**: Continue with remaining files on error, collect failures
5. **Summary Report**: Return results for all files (success + failures)

**Implementation**:

```javascript
async function uploadBatch(files, options = {}) {
  const { parallelLimit = 3, ...uploadOptions } = options;
  const results = [];
  const queue = [...files];

  console.log(`\n📦 Batch Upload: ${files.length} files (${parallelLimit} parallel)\n`);

  const uploadOne = async (file) => {
    try {
      console.log(`\n⬆️  Uploading: ${path.basename(file)}`);
      const result = await uploadFileToR2(file, uploadOptions);
      console.log(`✓ Success: ${result.publicUrl}`);
      return result;
    } catch (error) {
      console.error(`✗ Failed: ${path.basename(file)} - ${error.message}`);
      return {
        success: false,
        file,
        error: error.message,
      };
    }
  };

  while (queue.length > 0) {
    const batch = queue.splice(0, parallelLimit);
    const batchResults = await Promise.all(batch.map(uploadOne));
    results.push(...batchResults);
  }

  // Summary
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;

  console.log('\n📊 Batch Upload Summary:');
  console.log(`   Total:      ${results.length}`);
  console.log(`   Successful: ${successful}`);
  console.log(`   Failed:     ${failed}`);

  if (failed > 0) {
    console.log('\n✗ Failed Uploads:');
    results.filter(r => !r.success).forEach(r => {
      console.log(`   - ${path.basename(r.file)}: ${r.error}`);
    });
  }

  return results;
}
```

**Output**: Array of `UploadResult` (includes both successful and failed uploads)

**Performance**:

- 10 files × 100MB each, 3 parallel: ~3.5 minutes
- Meets SC-002: 10 files with progress tracking ✓

---

### Test R2 Connection

**Operation**: `testR2Connection(): Promise<boolean>`

**Purpose**: Validate R2 configuration before attempting uploads.

**Process Flow**:

1. Validate environment variables configured
2. Create S3 client with R2 endpoint
3. Execute HeadBucket command (lightweight, no data transfer)
4. Return true if successful, false with error message if failed

**Implementation**:

```javascript
import { HeadBucketCommand } from '@aws-sdk/client-s3';

async function testR2Connection() {
  console.log('🔍 Testing R2 connection...\n');

  try {
    // Validate environment variables
    r2Config.validate();
    console.log('✓ Environment variables configured');

    // Test bucket access
    const client = r2Config.getClient();
    await client.send(new HeadBucketCommand({
      Bucket: r2Config.bucketName
    }));

    console.log('✓ Connection successful! Bucket is accessible.');
    console.log(`\nBucket: ${r2Config.bucketName}`);
    if (r2Config.publicDomain) {
      console.log(`Public domain: https://${r2Config.publicDomain}/`);
    }
    if (r2Config.devSubdomain) {
      console.log(`Dev subdomain: https://${r2Config.devSubdomain}/`);
    }

    return true;
  } catch (error) {
    console.error('✗ Connection failed:', error.message);

    if (error.name === 'NotFound') {
      console.error(`  Bucket "${r2Config.bucketName}" does not exist.`);
      console.error('  Check R2_BUCKET_NAME in .env');
    } else if (error.name === 'Forbidden') {
      console.error('  Access denied. Check API credentials and bucket permissions.');
      console.error('  Verify R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY in .env');
    } else if (error.name === 'NetworkingError') {
      console.error('  Network error. Check internet connection.');
    }

    return false;
  }
}
```

**Output**: Boolean (true = connected, false = failed)

**Use Cases**:

- Before batch upload: Pre-validate credentials
- CLI `test` command: User verifies R2 setup
- Debugging: Isolate configuration issues from upload failures

---

### Generate Public URL

**Operation**: `generatePublicUrl(key: string): string`

**Purpose**: Construct public URL for an R2 object key.

**Input**: Object key (e.g., `videos/2025-10-24/demo.mp4`)

**Output**: Public URL (e.g., `https://media.mattfisher.io/videos/2025-10-24/demo.mp4`)

**Implementation**:

```javascript
class R2UrlBuilder {
  constructor(config) {
    this.config = config;
  }

  getPublicUrl(key) {
    // Remove leading slash if present
    key = key.replace(/^\/+/, '');

    if (this.config.publicDomain) {
      return `https://${this.config.publicDomain}/${key}`;
    } else if (this.config.devSubdomain) {
      return `https://${this.config.devSubdomain}/${key}`;
    } else {
      console.warn('⚠️  No public URL configuration. Using non-public API endpoint.');
      return `https://${this.config.accountId}.r2.cloudflarestorage.com/${this.config.bucketName}/${key}`;
    }
  }

  buildKey(filename, category = 'media') {
    const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const sanitized = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
    return `${category}/${timestamp}/${sanitized}`;
  }

  buildCustomKey(customPath) {
    return customPath
      .replace(/^\/+/, '')              // Remove leading slashes
      .replace(/[^a-zA-Z0-9.\/-]/g, '_'); // Sanitize
  }
}
```

**URL Patterns**:

| Configuration | URL Pattern |
|---------------|-------------|
| Custom domain | `https://media.mattfisher.io/<key>` |
| r2.dev subdomain | `https://mattfisher-media.r2.dev/<key>` |
| No config | `https://<account-id>.r2.cloudflarestorage.com/<bucket>/<key>` (not public) |

---

## Configuration Contract

**Configuration Module**: `scripts/lib/r2-config.js`

**Purpose**: Centralize R2 configuration, credential validation, and client initialization.

**Configuration Interface**:

```javascript
class R2Config {
  constructor() {
    this.accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    this.accessKeyId = process.env.R2_ACCESS_KEY_ID;
    this.secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    this.bucketName = process.env.R2_BUCKET_NAME;
    this.publicDomain = process.env.R2_PUBLIC_DOMAIN;
    this.devSubdomain = process.env.R2_DEV_SUBDOMAIN;
  }

  validate() {
    const required = {
      'CLOUDFLARE_ACCOUNT_ID': this.accountId,
      'R2_ACCESS_KEY_ID': this.accessKeyId,
      'R2_SECRET_ACCESS_KEY': this.secretAccessKey,
      'R2_BUCKET_NAME': this.bucketName,
    };

    const missing = Object.entries(required)
      .filter(([key, value]) => !value)
      .map(([key]) => key);

    if (missing.length > 0) {
      throw new Error(
        `Missing required environment variables: ${missing.join(', ')}\n` +
        `Please check your .env file.`
      );
    }

    if (!this.publicDomain && !this.devSubdomain) {
      console.warn(
        '⚠️  Warning: Neither R2_PUBLIC_DOMAIN nor R2_DEV_SUBDOMAIN is set.\n' +
        'Generated URLs will use the R2 endpoint format which is not publicly accessible.'
      );
    }

    return true;
  }

  getClient() {
    this.validate();

    return new S3Client({
      region: 'auto',
      endpoint: `https://${this.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: this.accessKeyId,
        secretAccessKey: this.secretAccessKey,
      },
    });
  }

  async testConnection() {
    return testR2Connection();
  }
}

export const r2Config = new R2Config();
```

**Environment Variables**:

```bash
CLOUDFLARE_ACCOUNT_ID=abc123def456
R2_ACCESS_KEY_ID=1234567890abcdef
R2_SECRET_ACCESS_KEY=abcdefghijklmnopqrstuvwxyz1234567890
R2_BUCKET_NAME=mattfisher-media
R2_PUBLIC_DOMAIN=media.mattfisher.io
R2_DEV_SUBDOMAIN=mattfisher-media.r2.dev
```

---

## Error Handling Contract

**All operations MUST handle failures gracefully**:

```javascript
class UploadError extends Error {
  constructor(message, code, details = {}) {
    super(message);
    this.name = 'UploadError';
    this.code = code;
    this.details = details;
  }
}

// Error codes
const ErrorCodes = {
  FILE_NOT_FOUND: 'FILE_NOT_FOUND',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  CONFIG_INVALID: 'CONFIG_INVALID',
  BUCKET_NOT_FOUND: 'BUCKET_NOT_FOUND',
  ACCESS_DENIED: 'ACCESS_DENIED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  QUOTA_EXCEEDED: 'QUOTA_EXCEEDED',
  UPLOAD_FAILED: 'UPLOAD_FAILED',
};

// Usage
try {
  await uploadFileToR2(filePath, options);
} catch (error) {
  if (error.code === ErrorCodes.FILE_TOO_LARGE) {
    console.error('File exceeds 5GB limit. Please split or compress the file.');
  } else if (error.code === ErrorCodes.ACCESS_DENIED) {
    console.error('Check R2 API credentials in .env file.');
  } else {
    console.error('Upload failed:', error.message);
  }
  process.exit(1);
}
```

---

## Testing Contract

**Unit Tests** (scripts/lib/r2-config.test.js):

```javascript
describe('R2Config', () => {
  it('should validate required environment variables', () => {
    delete process.env.R2_ACCESS_KEY_ID;
    expect(() => r2Config.validate()).toThrow('Missing required environment variables');
  });

  it('should create S3 client with R2 endpoint', () => {
    const client = r2Config.getClient();
    expect(client.config.endpoint).toContain('.r2.cloudflarestorage.com');
  });
});

describe('R2UrlBuilder', () => {
  it('should generate public URL with custom domain', () => {
    const builder = new R2UrlBuilder({ publicDomain: 'media.example.com' });
    const url = builder.getPublicUrl('videos/demo.mp4');
    expect(url).toBe('https://media.example.com/videos/demo.mp4');
  });

  it('should build key with date-based organization', () => {
    const builder = new R2UrlBuilder({});
    const key = builder.buildKey('demo.mp4', 'videos');
    expect(key).toMatch(/^videos\/\d{4}-\d{2}-\d{2}\/demo\.mp4$/);
  });
});

describe('uploadFileToR2', () => {
  it('should throw error for non-existent file', async () => {
    await expect(uploadFileToR2('/nonexistent/file.mp4'))
      .rejects.toThrow('File not accessible');
  });

  it('should throw error for file >5GB', async () => {
    // Mock file with size >5GB
    await expect(uploadFileToR2('/path/to/huge-file.mp4'))
      .rejects.toThrow('File too large');
  });
});
```

**Integration Tests** (test with actual R2 bucket):

```bash
# Test connection
npm run upload-r2 test

# Test dry run
npm run upload-r2 upload /path/to/test.mp4 -- --dry-run

# Test actual upload (small file)
npm run upload-r2 upload /path/to/small-test.jpg -- --category images
```

---

## Performance Requirements

- **Upload Speed**: Limited by network bandwidth, not implementation
- **Memory Usage**: <50MB per concurrent upload (streaming, not buffering)
- **Progress Updates**: ~10 updates/second (smooth animation)
- **Batch Upload Overhead**: <1 second per file (queue management)
- **Connection Test**: <2 seconds (HeadBucket lightweight operation)

---

## Next Steps

1. Define CLI commands and argument parsing (scripts/upload-to-r2.js)
2. Create quickstart guide for R2 setup, CLI usage, and pin integration
3. Update plan.md with contract definitions and technical architecture
