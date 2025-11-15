# Media Project Upload Scripts

Interactive wizards for uploading media projects to Cloudflare R2 and external platforms.

## Scripts

- **upload-media-project.js**: Unified uploader for all media types (recommended)
- **upload-video-project.js**: Video-specific uploader (legacy, use upload-media-project.js instead)

## Status

**Current**: Database integration complete, upload simulation working
**TODO**: Implement actual R2 and Vimeo API uploads

## Usage

### Recommended: Unified Script

```bash
node scripts/upload-media-project.js
```

Supports all media types:
- 🎬 Video (master, web, clips, stills)
- 🎵 Audio (master, web, clips, artwork)
- 🖼️ Image (master, web, thumbnails, process shots)
- ✨ Interactive (source, deployed URL, screenshots)

### Legacy: Video-Only Script

```bash
node scripts/upload-video-project.js
```

Video projects only. Use unified script for new projects.

## What Works

✅ Interactive prompts for file paths
✅ File validation (checks files exist)
✅ Glob pattern support (`path/*.mp4`)
✅ Media type selection (video, audio, image, interactive)
✅ **Idempotent uploads** - add files to existing items
✅ Update modes (add files, create new, replace)
✅ Project metadata collection
✅ Upload summary and confirmation
✅ Database record creation (all item types)
✅ Related work linking (stills/process shots → main item)
✅ Skip functionality (press Enter to skip)
✅ Type-specific prompts and workflows

## What's TODO

⏳ Cloudflare R2 upload implementation
⏳ Vimeo API upload implementation
⏳ Progress bars during upload
⏳ Retry logic for failed uploads
⏳ Upload resume capability

## Current Behavior

Script currently **simulates** uploads:
- Shows what would be uploaded
- Generates placeholder URLs
- Creates database records with placeholder data
- Perfect for testing workflow without API credentials

## Next Steps

To implement actual uploads:

1. **Add R2 SDK**:
   ```bash
   npm install @aws-sdk/client-s3
   ```

2. **Configure credentials** in `.env`:
   ```
   R2_ACCOUNT_ID=your_account_id
   R2_ACCESS_KEY_ID=your_access_key
   R2_SECRET_ACCESS_KEY=your_secret_key
   R2_BUCKET_NAME=your_bucket_name
   R2_PUBLIC_URL=https://your-domain.com
   ```

3. **Implement upload functions** in script:
   - `uploadToR2(filePath, destPath)`
   - `uploadToVimeo(filePath, title)`

## Idempotent Workflow

The unified script supports iterative uploads:

1. **First run**: Upload master and web version
2. **Later**: Add clips to existing item
3. **Later**: Add stills to existing item

The script detects existing items by slug and offers:
- Add files to existing item (recommended)
- Create new item with different slug
- Replace entire item

See [docs/workflows/MEDIA-UPLOAD-WORKFLOW.md](../docs/workflows/MEDIA-UPLOAD-WORKFLOW.md) for complete documentation.
