# Video Project Upload Script

Interactive wizard for uploading video projects to Cloudflare R2 and Vimeo.

## Status

**Current**: Database integration complete, upload simulation working
**TODO**: Implement actual R2 and Vimeo API uploads

## Usage

```bash
node scripts/upload-video-project.js
```

## What Works

✅ Interactive prompts for file paths
✅ File validation (checks files exist)
✅ Glob pattern support (`path/*.mp4`)
✅ Project metadata collection
✅ Upload summary and confirmation
✅ Database record creation (video + image items)
✅ Related work linking (stills → video)
✅ Skip functionality (press Enter to skip)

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

See [docs/workflows/VIDEO-PUBLISHING-WORKFLOW.md](../docs/workflows/VIDEO-PUBLISHING-WORKFLOW.md) for complete workflow documentation.
