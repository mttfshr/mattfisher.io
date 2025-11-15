# Interactive Video Upload Example

Example session using the interactive upload wizard.

## Running the Script

```bash
node scripts/upload-video-project.js
```

## Example Session

```
🎬 Video Project Upload Wizard

Upload videos to Cloudflare R2 and Vimeo with interactive prompts
Press Ctrl+C anytime to cancel

📁 Step 1: Locate Files

✔ Path to master file (high-quality) … /Volumes/NAS/projects/my-performance/master.mov
✔ Path to web-optimized file (for Vimeo embed) … /Volumes/NAS/projects/my-performance/web.mp4
✔ Path to clips directory (or glob pattern like "path/*.mp4") … /Volumes/NAS/projects/my-performance/clips/*.mp4
✔ Path to stills directory (or glob pattern like "path/*.jpg") … /Volumes/NAS/projects/my-performance/stills/*.jpg

✏️  Step 2: Project Metadata

✔ Project title … November Performance
✔ Description (optional) … Live modular synth performance at Studio XYZ
✔ Tags (comma-separated) … music,performance,live,modular

📋 Step 3: Upload Summary

Project: November Performance
Slug: november-performance
Tags: music, performance, live, modular

✓ Master: /Volumes/NAS/projects/my-performance/master.mov
  → Cloudflare R2: /videos/november-performance-master.mov (2.4 GB)
✓ Web version: /Volumes/NAS/projects/my-performance/web.mp4
  → Vimeo upload (450 MB)
✓ 3 clip(s):
  • clip-intro.mp4 (25 MB) → Vimeo
  • clip-chorus.mp4 (30 MB) → Vimeo
  • clip-finale.mp4 (20 MB) → Vimeo
✓ 5 still(s):
  • frame-001.jpg (2.5 MB) → R2
  • frame-002.jpg (2.3 MB) → R2
  • frame-003.jpg (2.6 MB) → R2
  • frame-004.jpg (2.4 MB) → R2
  • frame-005.jpg (2.7 MB) → R2

✔ Proceed with upload? … yes

🚀 Step 4: Uploading...

⬆️  Uploading master to Cloudflare R2...
✓ Master uploaded: https://r2.example.com/videos/november-performance-master.mov

⬆️  Uploading web version to Vimeo...
✓ Vimeo upload complete: https://vimeo.com/987654321

⬆️  Uploading 3 clips to Vimeo...
✓ clip-intro: https://vimeo.com/987654322
✓ clip-chorus: https://vimeo.com/987654323
✓ clip-finale: https://vimeo.com/987654324

⬆️  Uploading 5 stills to Cloudflare R2...
✓ frame-001.jpg
✓ frame-002.jpg
✓ frame-003.jpg
✓ frame-004.jpg
✓ frame-005.jpg

💾 Creating database records...

✓ Video item created: #850
✓ 5 image items created: #851-855
✓ Linked stills to video item

✅ Upload Complete!

Item page: /items/november-performance
Vimeo embed: https://vimeo.com/987654321
Download URL: https://r2.example.com/videos/november-performance-master.mov

Clips for Bluesky:
  • clip-intro: https://vimeo.com/987654322
  • clip-chorus: https://vimeo.com/987654323
  • clip-finale: https://vimeo.com/987654324

ℹ️  Items are private by default. Set public=1 to publish.
```

## Skipping Items

You can press Enter to skip any item:

```
📁 Step 1: Locate Files

✔ Path to master file (high-quality) …
✔ Path to web-optimized file (for Vimeo embed) … /Volumes/NAS/video.mp4
✔ Path to clips directory (or glob pattern like "path/*.mp4") …
✔ Path to stills directory (or glob pattern like "path/*.jpg") …

✏️  Step 2: Project Metadata

✔ Project title … Quick Video Test
✔ Description (optional) …
✔ Tags (comma-separated) … video,test

📋 Step 3: Upload Summary

Project: Quick Video Test
Slug: quick-video-test
Tags: video, test

✓ Web version: /Volumes/NAS/video.mp4
  → Vimeo upload (100 MB)

✔ Proceed with upload? … yes
```

## Tips

**File Paths:**
- Absolute paths work best: `/Volumes/NAS/...`
- Relative paths work too: `~/Videos/...`
- Tab completion works in most terminals

**Glob Patterns:**
- `path/to/clips/*.mp4` - all MP4s in clips folder
- `path/to/stills/*.{jpg,png}` - all JPGs and PNGs
- Pattern must match at least one file

**Skipping:**
- Press Enter without typing to skip an item
- Can upload just master, just web, just stills, etc.
- At least one item is required (title always required)

**Canceling:**
- Press Ctrl+C at any prompt to cancel
- No changes made to database if canceled
- Safe to cancel mid-prompt

**Validation:**
- Script checks if files exist before upload
- Shows error if file/directory not found
- Summary shows exact what will be uploaded
