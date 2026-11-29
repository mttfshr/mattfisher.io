# CLI Commands Contract

**Feature**: NAS Media Upload Workflow
**Context**: Command-Line Interface
**Purpose**: Define command structure, arguments, and behavior for R2 upload CLI tool

## CLI Tool: `upload-to-r2`

**Entry Point**: `scripts/upload-to-r2.js`

**Framework**: Commander.js for command parsing and help generation

**Global Options**: None (all options command-specific)

---

## Commands

### 1. `upload` - Single File Upload

**Syntax**:

```bash
upload-to-r2 upload <file> [options]
```

**Description**: Upload a single file from local filesystem to R2.

**Arguments**:

- `<file>` (required): Path to file to upload (absolute or relative)

**Options**:

- `-c, --category <type>`: File category for organization (default: `media`)
  - Values: `videos`, `images`, `archives`, `thumbnails`, or custom
- `-k, --key <path>`: Custom object key (overrides automatic key generation)
  - Example: `projects/2025/animation/demo.mp4`
- `--dry-run`: Preview upload without executing (validate, show key and URL)

**Examples**:

```bash
# Upload video to default category (media)
npm run upload-r2 upload /Volumes/NAS/videos/demo.mp4

# Upload video to videos category
npm run upload-r2 upload /Volumes/NAS/videos/demo.mp4 -- --category videos

# Upload with custom key
npm run upload-r2 upload /path/to/file.mp4 -- --key "projects/2025/demo.mp4"

# Dry run (preview without uploading)
npm run upload-r2 upload /path/to/file.mp4 -- --dry-run

# Upload high-res image to images category
npm run upload-r2 upload /path/to/artwork.png -- --category images
```

**Output**:

```
🚀 Uploading file to R2...

File: /Volumes/NAS/videos/demo.mp4
Size: 500 MB
Category: videos
Key: videos/2025-10-24/demo.mp4

Progress |████████████████████| 100% | 500 MB/500 MB | ETA: 0s | 11.2 MB/s
Upload completed in 45.3s

✓ Upload successful!
Public URL: https://media.mattfisher.io/videos/2025-10-24/demo.mp4
Object Key: videos/2025-10-24/demo.mp4
```

**Error Output**:

```
✗ Upload failed: File not accessible: /nonexistent/file.mp4
```

```
✗ Upload failed: File too large: 6.2 GB (max 5GB)
```

```
✗ Upload failed: Missing required environment variables: R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY
Please check your .env file.
```

---

### 2. `batch` - Batch Upload

**Syntax**:

```bash
upload-to-r2 batch <directory> [options]
```

**Description**: Upload multiple files from a directory.

**Arguments**:

- `<directory>` (required): Path to directory containing files to upload

**Options**:

- `-c, --category <type>`: File category (default: `media`)
- `-r, --recursive`: Include subdirectories
- `-p, --pattern <glob>`: File pattern (e.g., `*.mp4`, `*.{jpg,png}`)
- `--preserve-path`: Preserve directory structure in R2 (relative to directory)
- `--dry-run`: Preview uploads without executing
- `--parallel <n>`: Number of concurrent uploads (default: `3`, max: `10`)

**Examples**:

```bash
# Upload all files in directory
npm run upload-r2 batch /Volumes/NAS/videos

# Upload all MP4 files recursively
npm run upload-r2 batch /Volumes/NAS/media -- --recursive --pattern "*.mp4"

# Upload with 5 concurrent uploads
npm run upload-r2 batch /Volumes/NAS/videos -- --recursive --parallel 5

# Preserve directory structure
npm run upload-r2 batch /Volumes/NAS/projects -- --preserve-path --recursive

# Batch specific file types
npm run upload-r2 batch /Volumes/NAS/images -- --pattern "*.{jpg,png,webp}"

# Dry run batch upload
npm run upload-r2 batch /Volumes/NAS/videos -- --recursive --dry-run
```

**Output**:

```
🚀 Batch upload to R2...

Found 10 files to upload

⬆️  Uploading: demo-1.mp4
Progress |████████████████████| 100% | 100 MB/100 MB | ETA: 0s | 12.3 MB/s
Upload completed in 8.2s
✓ Success: https://media.mattfisher.io/videos/2025-10-24/demo-1.mp4

⬆️  Uploading: demo-2.mp4
Progress |████████████████████| 100% | 150 MB/150 MB | ETA: 0s | 11.8 MB/s
Upload completed in 12.7s
✓ Success: https://media.mattfisher.io/videos/2025-10-24/demo-2.mp4

... (8 more files)

📊 Batch Upload Summary:
   Total:      10
   Successful: 9
   Failed:     1

✗ Failed Uploads:
   - demo-3.mp4: Network error (timeout)
```

**Dry Run Output**:

```
🚀 Batch upload to R2...

Found 10 files to upload

[DRY RUN] Files that would be uploaded:
  - /Volumes/NAS/videos/demo-1.mp4 → videos/2025-10-24/demo-1.mp4
  - /Volumes/NAS/videos/demo-2.mp4 → videos/2025-10-24/demo-2.mp4
  - /Volumes/NAS/videos/demo-3.mp4 → videos/2025-10-24/demo-3.mp4
  ... (7 more files)
```

---

### 3. `test` - Test Connection

**Syntax**:

```bash
upload-to-r2 test
```

**Description**: Test R2 connection and configuration.

**Arguments**: None

**Options**: None

**Examples**:

```bash
# Test R2 connection
npm run upload-r2 test

# Or via npm script alias
npm run upload-r2:test
```

**Output (Success)**:

```
🔍 Testing R2 configuration...

✓ Environment variables configured
✓ Connection successful! Bucket is accessible.

✓ All tests passed!
Bucket: mattfisher-media
Public domain: https://media.mattfisher.io/
Dev subdomain: https://mattfisher-media.r2.dev/
```

**Output (Failure - Missing Credentials)**:

```
🔍 Testing R2 configuration...

✗ Configuration test failed: Missing required environment variables: R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY
Please check your .env file.
```

**Output (Failure - Bucket Not Found)**:

```
🔍 Testing R2 configuration...

✓ Environment variables configured
✗ Connection failed: NotFound
  Bucket "mattfisher-media" does not exist.
  Check R2_BUCKET_NAME in .env
```

**Output (Failure - Access Denied)**:

```
🔍 Testing R2 configuration...

✓ Environment variables configured
✗ Connection failed: Forbidden
  Access denied. Check your API credentials and bucket permissions.
  Verify R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY in .env
```

---

### 4. `url` - Generate Public URL

**Syntax**:

```bash
upload-to-r2 url <key>
```

**Description**: Generate public URL for an R2 object key (utility).

**Arguments**:

- `<key>` (required): R2 object key (e.g., `videos/2025-10-24/demo.mp4`)

**Options**: None

**Examples**:

```bash
# Generate URL for key
npm run upload-r2 url "videos/2025-10-24/demo.mp4"

# Generate URL for custom key
npm run upload-r2 url "projects/2025/animation/demo.mp4"
```

**Output**:

```
https://media.mattfisher.io/videos/2025-10-24/demo.mp4
```

**Use Cases**:

- Preview URL before uploading
- Generate URLs for existing objects
- Verify custom domain configuration

---

## Help Output

**Command**: `upload-to-r2 --help`

**Output**:

```
Usage: upload-to-r2 [options] [command]

Upload files from NAS to Cloudflare R2 storage

Options:
  -V, --version                    output the version number
  -h, --help                       display help for command

Commands:
  upload [options] <file>          Upload a single file to R2
  batch [options] <directory>      Upload multiple files from a directory
  test                             Test R2 connection and configuration
  url <key>                        Generate public URL for an object key
  help [command]                   display help for command
```

**Command Help**: `upload-to-r2 upload --help`

**Output**:

```
Usage: upload-to-r2 upload [options] <file>

Upload a single file to R2

Arguments:
  file                     File to upload (path)

Options:
  -c, --category <type>    File category (videos, images, archives) (default: "media")
  -k, --key <path>         Custom object key (path in bucket)
  --dry-run                Preview upload without executing
  -h, --help               display help for command

Examples:
  $ upload-to-r2 upload /path/to/video.mp4 --category videos
  $ upload-to-r2 upload /path/to/file.mp4 --key "projects/2025/demo.mp4"
  $ upload-to-r2 upload /path/to/file.mp4 --dry-run
```

---

## Implementation Contract

**CLI Entry Point** (`scripts/upload-to-r2.js`):

```javascript
#!/usr/bin/env node

import { Command } from 'commander';
import { uploadFileToR2, uploadBatch, testR2Connection, generatePublicUrl } from './lib/r2-operations.js';

const program = new Command();

program
  .name('upload-to-r2')
  .description('Upload files from NAS to Cloudflare R2 storage')
  .version('1.0.0');

// Upload command
program
  .command('upload <file>')
  .description('Upload a single file to R2')
  .option('-c, --category <type>', 'File category (videos, images, archives)', 'media')
  .option('-k, --key <path>', 'Custom object key (path in bucket)')
  .option('--dry-run', 'Preview upload without executing')
  .action(async (file, options) => {
    try {
      const result = await uploadFileToR2(file, options);
      if (options.dryRun) {
        console.log('\n✓ Validation successful (dry run, no upload performed)');
      } else {
        console.log('\n✓ Upload successful!');
        console.log(`Public URL: ${result.publicUrl}`);
        console.log(`Object Key: ${result.key}`);
      }
    } catch (error) {
      console.error('✗ Upload failed:', error.message);
      process.exit(1);
    }
  });

// Batch command
program
  .command('batch <directory>')
  .description('Upload multiple files from a directory')
  .option('-c, --category <type>', 'File category', 'media')
  .option('-r, --recursive', 'Include subdirectories')
  .option('-p, --pattern <glob>', 'File pattern (e.g., "*.mp4")')
  .option('--preserve-path', 'Preserve directory structure in R2')
  .option('--dry-run', 'Preview uploads without executing')
  .option('--parallel <n>', 'Number of concurrent uploads', '3')
  .action(async (directory, options) => {
    try {
      const results = await uploadBatch(directory, options);
      // Summary already printed by uploadBatch
    } catch (error) {
      console.error('✗ Batch upload failed:', error.message);
      process.exit(1);
    }
  });

// Test command
program
  .command('test')
  .description('Test R2 connection and configuration')
  .action(async () => {
    try {
      const success = await testR2Connection();
      if (!success) {
        process.exit(1);
      }
    } catch (error) {
      console.error('✗ Configuration test failed:', error.message);
      process.exit(1);
    }
  });

// URL command
program
  .command('url <key>')
  .description('Generate public URL for an object key')
  .action((key) => {
    try {
      const url = generatePublicUrl(key);
      console.log(url);
    } catch (error) {
      console.error('✗ URL generation failed:', error.message);
      process.exit(1);
    }
  });

program.parse();
```

---

## Exit Codes

| Exit Code | Meaning |
|-----------|---------|
| 0 | Success |
| 1 | Upload failed (file not found, too large, network error, etc.) |
| 1 | Configuration error (missing environment variables, invalid credentials) |
| 1 | Connection test failed |

---

## NPM Scripts Integration

**Add to package.json**:

```json
{
  "scripts": {
    "upload-r2": "node scripts/upload-to-r2.js",
    "upload-r2:test": "node scripts/upload-to-r2.js test"
  }
}
```

**Usage**:

```bash
# Via npm run (requires -- before options)
npm run upload-r2 upload /path/to/file.mp4 -- --category videos

# Or make script executable and call directly
chmod +x scripts/upload-to-r2.js
./scripts/upload-to-r2.js upload /path/to/file.mp4 --category videos
```

---

## Validation Contract

**Pre-Command Validation**:

1. **File Existence**: Check file/directory exists before upload
2. **File Size**: Validate <5GB before initiating upload
3. **Configuration**: Validate environment variables before connecting to R2
4. **Bucket Access**: Test bucket accessibility on `test` command

**Post-Command Validation**:

1. **Upload Success**: Verify ETag returned from R2
2. **Public URL**: Verify URL construction (warn if no public domain configured)
3. **Batch Completion**: Ensure all files processed (success or failure tracked)

---

## Performance Requirements

- **CLI Startup**: <1 second (load dependencies, parse args)
- **Help Display**: <100ms
- **Dry Run**: <1 second (file validation, key generation, no network)
- **Connection Test**: <2 seconds (HeadBucket API call)
- **URL Generation**: <10ms (string construction)

---

## Next Steps

1. Create quickstart guide with setup instructions and usage examples
2. Update plan.md with CLI command structure and user workflows
3. Document integration with pin creation workflow
