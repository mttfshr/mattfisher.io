# Video Publishing Workflow

Complete workflow for publishing video projects across R2, Vimeo, site, and Bluesky.

---

## Overview

This workflow takes a finished video project and makes it available across multiple platforms:
- **R2 (Cloudflare)**: High-quality master for downloads
- **Vimeo**: Full-length web-optimized version (site embed)
- **Vimeo**: Short clips for social sharing (Bluesky)
- **Site Database**: All URLs and metadata linked together
- **R2**: Still frames as individual image items

---

## File Structure

Before running the upload script, organize your files like this:

```
/Volumes/NAS/projects/my-performance-2024/
├── master.mov              # Highest quality version (ProRes, DNxHD, etc.)
├── web-optimized.mp4       # H.264, web-ready, full length
├── clips/                  # Social sharing clips (10-20s each)
│   ├── clip-intro.mp4
│   ├── clip-chorus.mp4
│   └── clip-finale.mp4
└── stills/                 # Frame grabs from video
    ├── frame-001.jpg
    ├── frame-002.jpg
    └── frame-003.jpg
```

### File Requirements

**Master:**
- Any high-quality format (ProRes, DNxHD, MOV, etc.)
- Will be stored in R2 for download only (not streamed)
- Can be any size (multi-GB is fine)

**Web-optimized:**
- H.264 MP4, 1920x1080 or lower
- Optimized for web streaming
- Full length video (3-10 minutes typical)
- Uploaded to Vimeo for site embedding

**Clips:**
- H.264 MP4, 1920x1080 or lower
- 10-20 seconds each (Bluesky-optimized)
- Each clip uploaded to Vimeo separately
- Named descriptively (clip-intro, clip-highlight, etc.)

**Stills:**
- JPG or PNG
- High resolution (1920px+ width recommended)
- Each becomes a separate image item in database

---

## Step 1: Prepare Files

Export from your video editor:

1. **Master**: Export highest quality (for archival/download)
2. **Web version**: Export H.264 MP4 (for site viewing)
3. **Clips**: Export 3-5 short clips (for social sharing)
4. **Stills**: Export key frames as images

Place all files in organized folder structure on NAS.

---

## Step 2: Run Upload Script

### Interactive Mode (Recommended)

Run the script and follow the prompts:

```bash
node scripts/upload-video-project.js
```

The wizard will ask you for:
1. File paths (master, web, clips, stills) - press Enter to skip any
2. Project metadata (title, description, tags)
3. Confirmation before uploading

See [INTERACTIVE-UPLOAD-EXAMPLE.md](./INTERACTIVE-UPLOAD-EXAMPLE.md) for example session.

### What Happens:

**Uploads:**
1. ✅ Master → Cloudflare R2 (`/videos/my-performance-2024-master.mov`)
2. ✅ Web version → Vimeo (full length, returns Vimeo ID)
3. ✅ Each clip → Vimeo (separate videos, each gets Vimeo ID)
4. ✅ Each still → Cloudflare R2 (`/images/my-performance-2024-still-001.jpg`)

**Database Records:**
1. Creates 1 video item (with main Vimeo ID + clips array)
2. Creates N image items (one per still, linked to video)
3. Optionally creates collection (groups video + stills)

---

## Step 3: What Gets Created

### Video Item Record

```javascript
{
  id: 842,
  type: 'video',
  title: 'My Performance 2024',
  slug: 'my-performance-2024',
  public: 0,  // Private by default - set to 1 to publish
  data: {
    // Main embed version
    vimeo_id: '123456789',
    platform: 'vimeo',
    duration: 180,
    thumbnail: 'https://i.vimeocdn.com/video/123456789_640.jpg',

    // High-quality download
    download_url: 'https://r2.example.com/videos/my-performance-2024-master.mov',
    download_size: 2400000000,  // bytes
    download_format: 'ProRes 422',

    // Social sharing clips
    clips: [
      {
        title: 'Intro',
        vimeo_id: '123456790',
        duration: 15,
        thumbnail: 'https://i.vimeocdn.com/video/123456790_640.jpg'
      },
      {
        title: 'Chorus',
        vimeo_id: '123456791',
        duration: 20,
        thumbnail: 'https://i.vimeocdn.com/video/123456791_640.jpg'
      },
      {
        title: 'Finale',
        vimeo_id: '123456792',
        duration: 12,
        thumbnail: 'https://i.vimeocdn.com/video/123456792_640.jpg'
      }
    ],

    // Metadata
    tags: ['music', 'performance', 'live'],
    description: 'Optional description...',
    related_work: [843, 844, 845]  // Links to still image items
  }
}
```

### Image Item Records (one per still)

```javascript
{
  id: 843,
  type: 'image',
  title: 'My Performance 2024 - Still 1',
  slug: 'my-performance-2024-still-1',
  public: 0,
  data: {
    image_url: 'https://r2.example.com/images/my-performance-2024-still-001.jpg',
    width: 1920,
    height: 1080,
    tags: ['music', 'performance', 'live', 'still'],
    related_work: [842]  // Links back to video item
  }
}
```

---

## Step 4: Site Usage

### Item Detail Page

URL: `/items/my-performance-2024`

**Shows:**
- Vimeo embed (full length version)
- Download button → R2 master URL
- Gallery of stills (clickable)
- Related work section
- Tags/metadata

### Collections

Create collection via tag query:
- Query: `tag = "my-performance-2024-collection"`
- Add this tag to video + stills + inspiration pins
- Collection page shows spatial canvas with all related items

---

## Step 5: Bluesky Sharing

When sharing video item to Bluesky, you get **clip selection UI**:

```
📹 Share: My Performance 2024

Choose version:
○ Full version (3:00)
  https://vimeo.com/123456789

○ Clip: Intro (0:15)
  https://vimeo.com/123456790

○ Clip: Chorus (0:20)
  https://vimeo.com/123456791

○ Clip: Finale (0:12)
  https://vimeo.com/123456792

[Share to Bluesky]
```

**What gets posted:**
- Item title + description
- Selected Vimeo URL (embeds as video player)
- Link back to your site's item detail page
- Tags as hashtags

---

## Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│ 1. VIDEO EDITING                                        │
│    Export: master, web, clips, stills                   │
└────────────────┬────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────┐
│ 2. FILE ORGANIZATION (NAS)                              │
│    /projects/my-video/                                  │
│    ├── master.mov                                       │
│    ├── web-optimized.mp4                                │
│    ├── clips/ (3-5 files)                               │
│    └── stills/ (N files)                                │
└────────────────┬────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────┐
│ 3. UPLOAD SCRIPT                                        │
│    node scripts/upload-video-project.js                 │
└─────┬──────────────────────────────────────────────┬────┘
      │                                              │
      ▼                                              ▼
┌──────────────────┐                       ┌─────────────────┐
│ CLOUDFLARE R2    │                       │ VIMEO           │
│ • Master (HQ)    │                       │ • Web version   │
│ • Stills (JPG)   │                       │ • Clips (3-5)   │
└──────────────────┘                       └─────────────────┘
      │                                              │
      └──────────────┬───────────────────────────────┘
                     ▼
            ┌─────────────────┐
            │ DATABASE        │
            │ • Video item    │
            │ • Image items   │
            │ • URLs linked   │
            └────────┬────────┘
                     │
        ┌────────────┴────────────┐
        ▼                         ▼
┌──────────────┐          ┌──────────────┐
│ SITE         │          │ BLUESKY      │
│ • Embed      │          │ • Clip URLs  │
│ • Download   │          │ • Backlinks  │
│ • Gallery    │          │              │
└──────────────┘          └──────────────┘
```

---

## Use Cases

### Use Case 1: Site Visitor Watches Video
1. Visitor goes to `/items/my-performance-2024`
2. Sees Vimeo embed (web-optimized version)
3. Can download high-quality master via button
4. Can browse related stills in gallery
5. Can explore related work/inspiration pins

### Use Case 2: Bluesky Promotion
1. You run Bluesky share command for video item
2. Choose "Clip: Intro (0:15)" for engagement
3. Post includes Vimeo URL (embeds as video)
4. Post links back to your site's item page
5. Viewers can watch clip, then visit site for full version

### Use Case 3: Portfolio Collection
1. Create collection: "Live Performances 2024"
2. Tag video item + stills with collection tag
3. Add inspiration pins (other artists, venues, etc.)
4. Collection page shows spatial canvas with all items
5. Viewers explore connections between work and inspirations

### Use Case 4: Download Access
1. Fan wants high-quality version for VJ set
2. Visits `/items/my-performance-2024`
3. Clicks "Download Master (2.4GB)"
4. Gets ProRes file from R2 (no Vimeo compression)
5. Perfect quality for projection/remixing

---

## Tips & Best Practices

### File Naming
- Use descriptive names: `my-performance-2024-master.mov`
- Avoid spaces: use hyphens or underscores
- Include version info: `clip-intro.mp4`, `clip-chorus.mp4`

### Clip Strategy
- **Intro clip**: First 15-20s (hook viewers)
- **Highlight clip**: Best moment (10-15s)
- **Finale clip**: Ending (10-15s)
- Keep under 20s for Bluesky optimization
- Each clip should stand alone (context-free)

### Tags
- Project-specific: `my-performance-2024-collection`
- Category: `music`, `performance`, `live`
- Technical: `modular-synth`, `video-synthesis`
- Thematic: `improvisation`, `experimental`

### Related Work
- Link stills to video (automatic via script)
- Link video to inspiration pins (manual)
- Link collection to other collections (manual)
- Creates web of discoverable content

### Privacy
- Items default to `public: 0` (private)
- Review content before setting `public: 1`
- Private items won't appear in site build
- Vimeo videos can be unlisted (not searchable)

---

## Example Session

```bash
# 1. Navigate to project
cd ~/Github/mattfisher.io

# 2. Run upload (from NAS)
node scripts/upload-video-project.js \
  --master /Volumes/NAS/2024/performance-nov/master.mov \
  --web /Volumes/NAS/2024/performance-nov/web.mp4 \
  --clips "/Volumes/NAS/2024/performance-nov/clips/*.mp4" \
  --stills "/Volumes/NAS/2024/performance-nov/stills/*.jpg" \
  --title "November Performance" \
  --tags "music,performance,live,modular"

# Output:
# ✓ Uploaded master.mov → R2 (2.4GB)
# ✓ Uploaded web.mp4 → Vimeo ID: 987654321
# ✓ Uploaded 3 clips → Vimeo IDs: 987654322-324
# ✓ Uploaded 5 stills → R2
# ✓ Created video item #850
# ✓ Created 5 image items #851-855
#
# Item page: /items/november-performance
# Vimeo embed: https://vimeo.com/987654321
# Download: https://r2.example.com/videos/november-performance-master.mov

# 3. Publish to site
# Edit item #850, set public: 1

# 4. Share to Bluesky
node scripts/share-to-bluesky.js --item 850 --clip intro

# 5. Rebuild site
npm run build
```

---

## Troubleshooting

### Upload fails
- Check Cloudflare R2 credentials in `.env`
- Check Vimeo API token
- Verify NAS is mounted (`ls /Volumes/NAS`)
- Check disk space on NAS and local machine

### Vimeo upload timeout
- Large files may take 10-30 minutes
- Script shows progress bar
- Don't interrupt - Vimeo will queue it

### Missing thumbnails
- Vimeo generates thumbnails after upload completes
- May take 5-10 minutes to appear
- Script refetches thumbnail URL after upload

### Duplicate uploads
- Script checks database for existing items by slug
- Won't re-upload if slug exists
- Use `--force` flag to override (re-uploads to new URLs)

---

**Last Updated**: 2025-11-15
**Related Specs**: 004-nas-media-workflow, 008-bluesky-posting-queue
**Related Scripts**: `scripts/upload-video-project.js`, `scripts/share-to-bluesky.js`
