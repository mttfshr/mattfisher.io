# Media Upload Workflow

Unified workflow for uploading all media types: video, audio, image, and interactive projects.

---

## Overview

This workflow uses a single interactive script to upload any media type:
- **Video**: Master,web, clips, stills → R2 + Vimeo
- **Audio**: Master, web, clips, artwork → R2
- **Image**: Master, web, thumbnails, process shots → R2
- **Interactive**: Source, deployed URL, screenshots → R2

**Key Features:**
- **Idempotent**: Can add files to existing items later
- **Type-aware**: Different prompts per media type
- **Iterative**: Upload in stages as you create files
- **Flexible**: Skip any files you don't have yet

---

## Quick Start

```bash
node scripts/upload-media-project.js
```

The wizard will guide you through:
1. Select media type (video, audio, image, interactive)
2. Enter project title (checks for existing items)
3. Locate files (press Enter to skip)
4. Review summary
5. Confirm and upload

---

## Media Types

### 🎬 Video

**Files:**
- **Master**: High-quality version (ProRes, DNxHD) → R2 download
- **Web**: H.264 MP4 → Vimeo embed
- **Clips**: 10-20s snippets → Vimeo (for Bluesky)
- **Stills**: Frame grabs → R2 (separate image items)

**Use Case:**
```
/Volumes/NAS/projects/performance-2024/
├── master.mov (2.4GB) → R2
├── web.mp4 (450MB) → Vimeo
├── clips/
│   ├── intro.mp4 → Vimeo
│   ├── chorus.mp4 → Vimeo
│   └── finale.mp4 → Vimeo
└── stills/
    ├── frame-001.jpg → R2
    └── frame-002.jpg → R2
```

**Result:**
- 1 video item with Vimeo embed + download link
- N image items (stills) linked to video

---

### 🎵 Audio

**Files:**
- **Master**: High-quality audio (WAV, FLAC) → R2 download
- **Web**: Streaming format (MP3, AAC) → R2 playback
- **Clips**: Short snippets (intros, highlights) → R2
- **Artwork**: Cover image → R2

**Use Case:**
```
/Volumes/NAS/projects/album-2024/
├── master.wav (1.2GB) → R2
├── web.mp3 (45MB) → R2
├── clips/
│   ├── preview.mp3 → R2
│   └── highlight.mp3 → R2
└── artwork.jpg → R2
```

**Result:**
- 1 sound item with web audio player + download link
- Clips array for social sharing
- Artwork displayed with player

---

### 🖼️ Image

**Files:**
- **Master**: Original high-res (PSD, TIFF) → R2 download
- **Web**: Optimized for web (JPG, PNG) → R2 display
- **Thumbnails**: Gallery thumbnails → R2
- **Process**: Work-in-progress shots → R2 (separate items)

**Use Case:**
```
/Volumes/NAS/projects/artwork-2024/
├── master.psd (500MB) → R2
├── web.jpg (2MB) → R2
├── thumbnails/
│   ├── thumb-small.jpg → R2
│   └── thumb-large.jpg → R2
└── process/
    ├── sketch-01.jpg → R2
    └── wip-02.jpg → R2
```

**Result:**
- 1 image item with web version + download link
- N process shot items linked to main image

---

### ✨ Interactive

**Files:**
- **Source**: Code and assets (p5.js, HTML, JS) → R2
- **Deployed URL**: Live version (p5.js editor, CodePen, etc.)
- **Screenshots**: Preview images → R2

**Use Case:**
```
/Volumes/NAS/projects/sketch-2024/
├── source/
│   ├── sketch.js → R2
│   ├── index.html → R2
│   └── assets/ → R2
├── deployed: https://editor.p5js.org/user/full/abc123
└── screenshots/
    ├── screenshot-01.png → R2
    └── screenshot-02.png → R2
```

**Result:**
- 1 interactive item with embed iframe
- Source files downloadable
- Screenshots as previews

---

## Idempotent Workflow

The script is **idempotent** - you can run it multiple times for the same project.

### First Upload

```bash
node scripts/upload-media-project.js

✔ Project title … My Performance 2024

# Upload master and web, skip clips and stills for now
```

**Result:** Item created with master and web version only.

---

### Add Files Later

Days/weeks later, you create clips:

```bash
node scripts/upload-media-project.js

✔ Project title … My Performance 2024

⚠️  Found existing item: "My Performance 2024" (#850)

Already uploaded:
  ✓ Master (R2)
  ✓ Web version (Vimeo)

✔ What would you like to do? › Add files to existing item

# Now you only get prompted for missing files
✔ Path to clips directory … /Volumes/NAS/projects/my-performance/clips/
```

**Result:** Clips added to existing item, previous files untouched.

---

## Update Modes

When an item with the same slug exists, you get 3 options:

### 1. Add Files to Existing Item (Recommended)

- **Behavior**: Merges new uploads with existing data
- **Keeps**: All previously uploaded files
- **Adds**: New files you provide
- **Use Case**: Iterative workflow, adding files over time

**Example:**
```
First run:   master + web
Second run:  clips (keeps master + web)
Third run:   stills (keeps all previous)
```

### 2. Create New Item with Different Slug

- **Behavior**: Creates entirely new item
- **Prompts**: For new unique slug
- **Use Case**: Similar projects, different content

**Example:**
```
Existing: my-performance-2024
New:      my-performance-2024-2
```

### 3. Replace Entire Item

- **Behavior**: Overwrites all data
- **Warning**: Previous uploads lost (URLs broken)
- **Use Case**: Complete re-upload after major changes

---

## Example Sessions

### Video Project - Iterative Upload

**Week 1: Upload master and web**
```bash
$ node scripts/upload-media-project.js

✔ What type of project? › 🎬 Video
✔ Project title … November Performance
✔ Description … Live modular synth set
✔ Tags … music,live,modular

✔ Path to master file … /Volumes/NAS/nov-performance/master.mov
✔ Path to web-optimized file … /Volumes/NAS/nov-performance/web.mp4
✔ Path to clips directory …
✔ Path to stills directory …

✔ Proceed with upload? › yes

✅ Upload Complete!

Item page: /items/november-performance
Item ID: #850
```

**Week 2: Add clips**
```bash
$ node scripts/upload-media-project.js

✔ What type of project? › 🎬 Video
✔ Project title … November Performance

⚠️  Found existing item: "November Performance" (#850)

Already uploaded:
  ✓ Master (R2)
  ✓ Web version (Vimeo)

✔ What would you like to do? › Add files to existing item

✔ Path to clips directory … /Volumes/NAS/nov-performance/clips/*.mp4

⬆️  Uploading 3 clips to Vimeo...
✓ intro: https://vimeo.com/999990
✓ chorus: https://vimeo.com/999991
✓ finale: https://vimeo.com/999992

✅ Upload Complete!

Clips for Bluesky:
  • intro: https://vimeo.com/999990
  • chorus: https://vimeo.com/999991
  • finale: https://vimeo.com/999992
```

**Week 3: Add stills**
```bash
$ node scripts/upload-media-project.js

✔ Project title … November Performance

Already uploaded:
  ✓ Master (R2)
  ✓ Web version (Vimeo)
  ✓ 3 clips

✔ What would you like to do? › Add files to existing item

✔ Path to stills directory … /Volumes/NAS/nov-performance/stills/*.jpg

⬆️  Uploading 5 stills to Cloudflare R2...

💾 Creating 5 related image items...
✓ Created 5 image items
✓ Linked related items

✅ Upload Complete!
```

---

### Audio Project - Single Upload

```bash
$ node scripts/upload-media-project.js

✔ What type of project? › 🎵 Audio
✔ Project title … Track 001
✔ Description … Ambient soundscape
✔ Tags … audio,ambient,experimental

✔ Path to master audio file … /Volumes/NAS/track-001/master.wav
✔ Path to web-optimized file … /Volumes/NAS/track-001/web.mp3
✔ Path to clips directory … /Volumes/NAS/track-001/clips/*.mp3
✔ Path to artwork/cover image … /Volumes/NAS/track-001/cover.jpg

📋 Upload Summary

Project: Track 001
Type: 🎵 audio
Tags: audio, ambient, experimental

✓ Master: master.wav (1.2 GB) → R2
✓ Web version: web.mp3 (45 MB) → R2
✓ 2 clip(s):
  • preview.mp3 (5 MB) → R2
  • highlight.mp3 (3 MB) → R2
✓ Artwork: cover.jpg (2 MB) → R2

✔ Proceed with upload? › yes

✅ Upload Complete!

Item page: /items/track-001
Download URL: https://r2.example.com/sounds/track-001-master.wav
```

---

## Skipping Files

Press **Enter** without typing to skip any file:

```bash
✔ Path to master file … /Volumes/NAS/video.mov
✔ Path to web-optimized file …              ← SKIPPED
✔ Path to clips directory …                 ← SKIPPED
✔ Path to stills directory … /Volumes/NAS/stills/

# Only uploads master and stills
```

This is useful when:
- You haven't exported all versions yet
- You want to upload incrementally
- You're testing the workflow

---

## File Organization Best Practices

### Recommended Structure

```
/Volumes/NAS/projects/
├── project-name/
│   ├── master.mov          # High-quality original
│   ├── web.mp4             # Web-optimized
│   ├── clips/              # Short clips
│   │   ├── clip-01.mp4
│   │   └── clip-02.mp4
│   └── stills/             # Frame grabs
│       ├── frame-01.jpg
│       └── frame-02.jpg
```

### Naming Conventions

- **Master files**: `master.mov`, `master.wav`, `master.psd`
- **Web versions**: `web.mp4`, `web.mp3`, `web.jpg`
- **Clips**: `clip-intro.mp4`, `clip-chorus.mp4`
- **Stills/Screenshots**: `frame-001.jpg`, `screenshot-01.png`

Descriptive names help identify files later.

---

## Tips

### Glob Patterns

Use glob patterns to select multiple files:

```bash
✔ Path to clips directory … /Volumes/NAS/project/clips/*.mp4
✔ Path to stills directory … /Volumes/NAS/project/stills/*.{jpg,png}
```

### Tab Completion

Most terminals support tab completion for file paths:
```bash
/Volumes/NAS/pro<TAB>  → /Volumes/NAS/projects/
```

### Update Metadata

To update metadata (tags, description) without uploading new files:

1. Run script with existing title
2. Choose "Add files to existing item"
3. Skip all file prompts (press Enter)
4. Update metadata
5. Confirm

The script updates metadata even if no new files.

---

## Troubleshooting

### "File not found"

- Check file path (use absolute paths)
- Verify NAS is mounted: `ls /Volumes/NAS`
- Use tab completion to avoid typos

### "Slug already exists"

- Choose "Add files to existing item" to update
- Or choose "Create new item" and provide different slug

### "No files match pattern"

- Check glob pattern syntax: `path/*.mp4`
- Verify files exist: `ls path/*.mp4`
- Use directory path instead: `path/to/clips/`

---

## What's Next

After uploading:

1. **Review item**: Check `/items/your-slug` page
2. **Set public**: Edit item, set `public: 1` to publish
3. **Create collection**: Group related items via tags
4. **Share to Bluesky**: Use clips for social media

See also:
- [VIDEO-PUBLISHING-WORKFLOW.md](./VIDEO-PUBLISHING-WORKFLOW.md) - Video-specific details
- [INTERACTIVE-UPLOAD-EXAMPLE.md](./INTERACTIVE-UPLOAD-EXAMPLE.md) - Example sessions

---

**Last Updated**: 2025-11-15
**Script**: `scripts/upload-media-project.js`
**Related Spec**: 004-nas-media-workflow
