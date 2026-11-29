# Quickstart: Item Sharing and Bluesky Posting

**Feature**: 008-item-sharing-and-bluesky-posting | **Time to Working Demo**: 1-2 hours

## Prerequisites

- Spec 001 (Idea-Space Explorer) implemented
- Spec 012 (Workbook View) implemented (provides `/items/[id]` URL structure)
- Node.js 18+
- Bluesky account with app password
- VitePress site deployed and accessible

## Step 1: Database Setup (5 minutes)

Add Bluesky posting columns to existing `items` table:

```bash
# Open SQLite database
sqlite3 workspace.db
```

```sql
-- Add Bluesky posting columns
ALTER TABLE items ADD COLUMN bluesky_marked BOOLEAN DEFAULT 0;
ALTER TABLE items ADD COLUMN bluesky_posted_at TEXT;
ALTER TABLE items ADD COLUMN bluesky_post_text TEXT;
ALTER TABLE items ADD COLUMN bluesky_link_override TEXT;

-- Create indexes for performance
CREATE INDEX idx_items_bluesky_marked ON items(bluesky_marked);
CREATE INDEX idx_items_bluesky_posted_at ON items(bluesky_posted_at);

-- Verify schema
PRAGMA table_info(items);

-- Exit
.quit
```

**Verify**: Check that new columns exist with correct types and defaults.

---

## Step 2: Install Bluesky SDK (2 minutes)

```bash
npm install @atproto/api
```

**Package**: `@atproto/api` is the official Bluesky AT Protocol SDK.

---

## Step 3: Configure Bluesky Credentials (5 minutes)

### Option A: Environment Variables (Development)

Create `.env` file in project root:

```bash
# .env
BLUESKY_HANDLE=your-handle.bsky.social
BLUESKY_APP_PASSWORD=your-app-password-here
```

**Add to `.gitignore`**:
```bash
echo ".env" >> .gitignore
```

### Option B: CI/CD Secrets (Production)

**GitHub Actions**:
1. Go to repository Settings → Secrets and variables → Actions
2. Add secrets:
   - `BLUESKY_HANDLE`: Your Bluesky handle
   - `BLUESKY_APP_PASSWORD`: App password from Bluesky settings

**Get App Password**:
1. Log into Bluesky → Settings → App Passwords
2. Click "Add App Password"
3. Name: "mattfisher.io deployment"
4. Copy password (shown only once)

---

## Step 4: Create Posting Script (15 minutes)

Create `scripts/post-to-bluesky.js`:

```javascript
import { BskyAgent } from '@atproto/api';
import Database from 'better-sqlite3';
import dotenv from 'dotenv';

dotenv.config();

const db = new Database('workspace.db');

async function postToBluesky() {
  // Authenticate
  const agent = new BskyAgent({ service: 'https://bsky.social' });

  try {
    await agent.login({
      identifier: process.env.BLUESKY_HANDLE,
      password: process.env.BLUESKY_APP_PASSWORD
    });
  } catch (error) {
    console.error('❌ Authentication failed:', error.message);
    process.exit(1);
  }

  // Get posting queue
  const items = db.prepare(`
    SELECT * FROM items
    WHERE bluesky_marked = 1
      AND bluesky_posted_at IS NULL
    ORDER BY created_at ASC
  `).all();

  console.log(`📋 Found ${items.length} items to post`);

  let posted = 0;
  let failed = 0;

  for (const item of items) {
    try {
      const postText = buildPostText(item);
      const link = getPostLink(item);

      console.log(`\n📝 Posting: ${item.title}`);
      console.log(`   Link: ${link}`);
      console.log(`   Text: ${postText.substring(0, 100)}...`);

      await agent.post({
        text: postText,
        createdAt: new Date().toISOString()
      });

      // Update timestamp
      db.prepare(`
        UPDATE items
        SET bluesky_posted_at = datetime('now')
        WHERE id = ?
      `).run(item.id);

      posted++;
      console.log(`✅ Posted successfully`);

      // Rate limiting: 1 second delay between posts
      await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error) {
      failed++;
      console.error(`❌ Failed to post item ${item.id}:`, error.message);
    }
  }

  console.log(`\n📊 Summary: ${posted} posted, ${failed} failed`);
}

function buildPostText(item) {
  const MAX_LENGTH = 300;
  const link = getPostLink(item);

  let text = item.bluesky_post_text;

  // Generate default if not set
  if (!text) {
    const description = item.data?.description || '';
    const title = item.title;

    if (item.type === 'pin') {
      text = `${title} via ${link}`;
    } else {
      text = description
        ? `${title}\n\n${description}\n\n${link}`
        : `${title}\n\n${link}`;
    }
  }

  // Truncate if needed
  if (text.length > MAX_LENGTH) {
    const urlReserve = link.length + 4; // "\n\n" + link
    const availableLength = MAX_LENGTH - urlReserve - 3; // -3 for "..."

    text = text.substring(0, availableLength) + '...\n\n' + link;
  }

  return text;
}

function getPostLink(item) {
  // Manual override
  if (item.bluesky_link_override) {
    return item.bluesky_link_override;
  }

  // Pins use source URL
  if (item.type === 'pin') {
    return item.url;
  }

  // Creative work uses canonical URL
  return `https://mattfisher.io/items/${item.id}`;
}

// Run
postToBluesky().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
```

**Make executable**:
```bash
chmod +x scripts/post-to-bluesky.js
```

---

## Step 5: Add Create Mode UI (20 minutes)

Add "Mark for Bluesky" button to item edit UI:

**File**: `docs/.vitepress/theme/components/ItemEditor.vue` (or similar)

```vue
<template>
  <div class="item-editor">
    <!-- Existing fields: title, type, url, tags, etc. -->

    <!-- Bluesky Posting Section -->
    <div v-if="isDevelopment" class="bluesky-section">
      <h3>Bluesky Posting</h3>

      <div class="bluesky-controls">
        <label>
          <input
            type="checkbox"
            v-model="item.bluesky_marked"
            @change="handleMarkToggle"
          />
          Mark for Bluesky posting
        </label>

        <textarea
          v-if="item.bluesky_marked"
          v-model="item.bluesky_post_text"
          placeholder="Custom post text (or leave blank for auto-generated)"
          rows="4"
          maxlength="300"
        ></textarea>

        <div v-if="item.bluesky_marked" class="preview">
          <strong>Preview:</strong>
          <p>{{ postPreview }}</p>
          <small>{{ postPreview.length }} / 300 characters</small>
        </div>

        <input
          v-if="item.bluesky_marked && item.type === 'pin'"
          type="text"
          v-model="item.bluesky_link_override"
          placeholder="Link override (optional)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  item: Object
});

const isDevelopment = import.meta.env.DEV;

const postPreview = computed(() => {
  if (props.item.bluesky_post_text) {
    return props.item.bluesky_post_text;
  }

  // Generate default preview
  const link = getPostLink(props.item);
  const title = props.item.title || 'Untitled';
  const description = props.item.data?.description || '';

  if (props.item.type === 'pin') {
    return `${title} via ${link}`;
  }

  return description
    ? `${title}\n\n${description}\n\n${link}`
    : `${title}\n\n${link}`;
});

function getPostLink(item) {
  if (item.bluesky_link_override) return item.bluesky_link_override;
  if (item.type === 'pin') return item.url || '';
  return `https://mattfisher.io/items/${item.id || 'NEW'}`;
}

function handleMarkToggle() {
  if (!props.item.bluesky_marked) {
    // Clear fields when unmarking
    props.item.bluesky_post_text = null;
    props.item.bluesky_link_override = null;
  }
}
</script>

<style scoped>
.bluesky-section {
  margin-top: 2rem;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}

.bluesky-controls textarea {
  width: 100%;
  margin-top: 0.5rem;
  padding: 0.5rem;
  font-family: inherit;
}

.preview {
  margin-top: 1rem;
  padding: 1rem;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
  white-space: pre-wrap;
}
</style>
```

**Database Service Update**: Ensure `saveItem()` function persists new Bluesky fields.

---

## Step 6: Test Locally (10 minutes)

### 6a. Mark an Item for Posting

1. Start dev server: `npm run docs:dev`
2. Open Create mode
3. Edit an existing item or create a new one
4. Check "Mark for Bluesky posting"
5. Review auto-generated preview
6. Save item

### 6b. Verify Database

```bash
sqlite3 workspace.db "SELECT id, title, bluesky_marked, bluesky_post_text FROM items WHERE bluesky_marked = 1;"
```

**Expected**: See your marked item with generated post text.

### 6c. Test Posting Script

```bash
node scripts/post-to-bluesky.js
```

**Expected Output**:
```
📋 Found 1 items to post

📝 Posting: Your Item Title
   Link: https://mattfisher.io/items/42
   Text: Your Item Title...
✅ Posted successfully

📊 Summary: 1 posted, 0 failed
```

### 6d. Verify on Bluesky

1. Open your Bluesky profile
2. Check latest post
3. Verify link, text, and formatting

### 6e. Verify Timestamp

```bash
sqlite3 workspace.db "SELECT id, title, bluesky_posted_at FROM items WHERE bluesky_marked = 1;"
```

**Expected**: `bluesky_posted_at` now has a timestamp.

---

## Step 7: CI/CD Integration (15 minutes)

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Site and Post to Bluesky

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Build VitePress site
        run: npm run docs:build

      - name: Deploy to Cloudflare Pages
        run: npx wrangler pages deploy docs/.vitepress/dist
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}

      - name: Post to Bluesky
        run: node scripts/post-to-bluesky.js
        env:
          BLUESKY_HANDLE: ${{ secrets.BLUESKY_HANDLE }}
          BLUESKY_APP_PASSWORD: ${{ secrets.BLUESKY_APP_PASSWORD }}

      - name: Commit updated database
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add workspace.db
          git diff --quiet && git diff --staged --quiet || git commit -m "chore: update bluesky posting timestamps [skip ci]"
          git push
```

**Test**:
1. Commit workflow file
2. Push to main branch
3. Monitor Actions tab for deployment
4. Verify Bluesky post appears after deployment

---

## Step 8: Add Open Graph Tags (15 minutes)

Update VitePress config to generate Open Graph meta tags:

**File**: `docs/.vitepress/config.js`

```javascript
import { defineConfig } from 'vitepress';
import Database from 'better-sqlite3';

const db = new Database('workspace.db');

export default defineConfig({
  // ... existing config

  transformHead: ({ pageData }) => {
    // Check if this is an item page
    const itemMatch = pageData.relativePath.match(/^items\/(\d+)\.md$/);
    if (!itemMatch) return [];

    const itemId = parseInt(itemMatch[1], 10);

    // Load item from database
    const item = db.prepare('SELECT * FROM items WHERE id = ?').get(itemId);
    if (!item) return [];

    // Parse data JSON
    const data = typeof item.data === 'string' ? JSON.parse(item.data) : item.data;

    // Determine thumbnail
    let thumbnail = data.thumbnail || '/default-og-image.jpg';

    // For videos, use platform thumbnail
    if (data.vimeo_id) {
      thumbnail = `https://i.vimeocdn.com/video/${data.vimeo_id}_640.jpg`;
    } else if (data.youtube_id) {
      thumbnail = `https://i.ytimg.com/vi/${data.youtube_id}/maxresdefault.jpg`;
    }

    // Generate meta tags
    return [
      ['meta', { property: 'og:title', content: item.title }],
      ['meta', { property: 'og:description', content: data.description || '' }],
      ['meta', { property: 'og:image', content: thumbnail }],
      ['meta', { property: 'og:url', content: `https://mattfisher.io/items/${item.id}` }],
      ['meta', { property: 'og:type', content: 'article' }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      ['meta', { name: 'twitter:image', content: thumbnail }]
    ];
  }
});
```

**Test**:
1. Build site: `npm run docs:build`
2. Serve locally: `npx serve docs/.vitepress/dist`
3. Open item page: `http://localhost:3000/items/42`
4. View page source
5. Verify `<meta property="og:*">` tags exist

**Validate with Tools**:
- [Open Graph Debugger](https://www.opengraph.xyz/)
- [Twitter Card Validator](https://cards-dev.twitter.com/validator)

---

## Working Demo Checklist

✅ **Database schema updated** with 4 new columns + indexes
✅ **Bluesky SDK installed** (@atproto/api)
✅ **Credentials configured** (environment variables or CI/CD secrets)
✅ **Posting script created** (scripts/post-to-bluesky.js)
✅ **Create mode UI** shows "Mark for Bluesky" checkbox with preview
✅ **Local posting works** (script posts to Bluesky successfully)
✅ **CI/CD workflow** deploys site and triggers posting automatically
✅ **Open Graph tags** generated for all item pages

---

## Next Steps

1. **Batch Unmarking**: Add UI to bulk unmark items
2. **Posting History**: Show posting status on items list (e.g., "Posted 2 hours ago")
3. **Error Notifications**: Email or Slack alerts for failed posts
4. **Post Templates**: User-configurable templates per item type
5. **Scheduled Posting**: Queue posts for future dates (requires time field)
6. **Re-posting**: Allow clearing timestamp to re-post with updated text
7. **Analytics**: Track click-throughs from Bluesky posts

---

## Troubleshooting

**Issue**: "Authentication failed" error

**Solution**: Verify `BLUESKY_HANDLE` and `BLUESKY_APP_PASSWORD` are correct. Generate new app password if needed.

---

**Issue**: Posts not appearing on Bluesky

**Solution**: Check Bluesky account status. Verify no rate limits hit. Increase delay between posts to 2 seconds.

---

**Issue**: Character limit exceeded error

**Solution**: Review `bluesky_post_text` in database. Ensure truncation logic works. Test `buildPostText()` function with long titles/descriptions.

---

**Issue**: Database locked error in CI/CD

**Solution**: Ensure only one CI/CD job runs at a time. Add concurrency control to workflow:
```yaml
concurrency:
  group: deploy
  cancel-in-progress: false
```

---

**Issue**: Open Graph images not loading

**Solution**: Verify image URLs are publicly accessible. Check CORS headers. Use absolute URLs (not relative paths).

---

## Summary

**Time to Working Demo**: 1-2 hours

**Key Files Created**:
- `scripts/post-to-bluesky.js` (posting automation)
- `.github/workflows/deploy.yml` (CI/CD integration)
- Updated `ItemEditor.vue` (Create mode UI)
- Updated `docs/.vitepress/config.js` (Open Graph tags)

**Database Changes**:
- 4 new columns on `items` table
- 2 new indexes

**Result**: Mark items for posting in Create mode → Deploy site → Automated Bluesky posts with Open Graph previews
