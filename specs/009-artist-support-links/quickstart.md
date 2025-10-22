# Quickstart Guide: Artist Support Links

**Feature**: Artist Support Links (Spec 009)
**Audience**: Developers implementing this feature
**Prerequisites**: Spec 001 (Idea Space Explorer) must be implemented

## Setup (5 minutes)

### 1. Install Dependencies

All required dependencies are already in the project:
```bash
# Verify existing dependencies
grep -E "(cheerio|node-fetch|dotenv)" package.json
```

Expected output:
```json
{
  "cheerio": "^1.0.0",
  "dotenv": "^16.5.0",
  "node-fetch": "^2.7.0"
}
```

### 2. Environment Configuration

Create `.env` file in project root (if not already exists):
```bash
# Optional: API keys for future platform integrations
# PATREON_API_KEY=your_patreon_api_key_here
# GOOGLE_CSE_API_KEY=your_google_custom_search_key
```

**Note**: For MVP, no API keys are required (using web scraping).

### 3. Verify Pin Data Structure

Check existing pin JSON format:
```bash
cat docs/.vitepress/pins/pin-001.json
```

Expected structure (from spec 001):
```json
{
  "id": "pin-001",
  "title": "Example Pin",
  "url": "https://example.com",
  "tags": ["tag1"],
  "visibility": "public",
  "createdAt": "2025-10-21T10:00:00Z"
}
```

## Quick Implementation (15 minutes)

### Step 1: Create Platform Connectors

Create `docs/.vitepress/utils/services/external/bandcamp.js`:
```javascript
import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

export async function searchBandcamp(artistName, options = {}) {
  const { timeout = 5000, maxResults = 5 } = options;

  const searchUrl = `https://bandcamp.com/search?q=${encodeURIComponent(artistName)}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(searchUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'mattfisher.io Support Link Search/1.0'
      }
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const results = [];

    // Parse search results
    $('.searchresult').slice(0, maxResults).each((i, elem) => {
      const $elem = $(elem);
      const url = $elem.find('.itemurl').attr('href');
      const title = $elem.find('.heading').text().trim();
      const description = $elem.find('.subhead').text().trim();
      const thumbnailUrl = $elem.find('img').attr('src');

      if (url && title) {
        results.push({
          url,
          platform: 'Bandcamp',
          linkType: 'purchase',
          title,
          description: description || undefined,
          thumbnailUrl: thumbnailUrl || undefined,
          confidence: 0.8  // Base confidence for search results
        });
      }
    });

    return results;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('TIMEOUT');
    }
    throw error;
  }
}
```

### Step 2: Create Search Orchestrator

Create `docs/.vitepress/utils/services/external/supportLinkSearch.js`:
```javascript
import { searchBandcamp } from './bandcamp.js';
// Import other platform connectors when ready

export async function searchSupportLinks(query, options = {}) {
  const {
    platforms = ['Bandcamp', 'Patreon', 'Ko-fi'],
    timeout = 5000,
    maxResults = 5
  } = options;

  const startTime = Date.now();
  const platformResults = [];
  const errors = [];

  // Run searches in parallel
  const searchPromises = platforms.map(async (platform) => {
    try {
      let results = [];

      switch (platform) {
        case 'Bandcamp':
          results = await searchBandcamp(query.artistName, { timeout, maxResults });
          break;
        // Add other platforms here
        default:
          console.warn(`Platform ${platform} not implemented`);
      }

      return { platform, results, success: true };
    } catch (error) {
      return {
        platform,
        results: [],
        success: false,
        error: error.message
      };
    }
  });

  const platformResponses = await Promise.all(searchPromises);

  // Aggregate results and errors
  let allResults = [];
  platformResponses.forEach(({ platform, results, success, error }) => {
    if (success) {
      allResults = allResults.concat(results);
    } else {
      errors.push({
        platform,
        error: error || 'Unknown error',
        code: error === 'TIMEOUT' ? 'TIMEOUT' : 'NETWORK_ERROR'
      });
    }
  });

  // Sort by confidence (descending)
  allResults.sort((a, b) => b.confidence - a.confidence);

  return {
    success: true,
    results: allResults,
    platformsSearched: platforms,
    searchTime: Date.now() - startTime,
    errors: errors.length > 0 ? errors : undefined
  };
}
```

### Step 3: Extend Pin Management

Add to `docs/.vitepress/utils/services/content/pins.js`:
```javascript
import fs from 'fs/promises';
import path from 'path';

export async function attachSupportLink(pinId, supportLink) {
  const pinPath = path.join(process.cwd(), 'docs/.vitepress/pins', `${pinId}.json`);

  // 1. Load pin
  let pin;
  try {
    const content = await fs.readFile(pinPath, 'utf-8');
    pin = JSON.parse(content);
  } catch (error) {
    return {
      success: false,
      error: `Pin '${pinId}' not found`,
      code: 'PIN_NOT_FOUND'
    };
  }

  // 2. Validate
  if (!supportLink.url.startsWith('https://')) {
    return {
      success: false,
      error: 'URL must use HTTPS',
      code: 'VALIDATION_ERROR'
    };
  }

  if (!pin.supportLinks) {
    pin.supportLinks = [];
  }

  if (pin.supportLinks.length >= 10) {
    return {
      success: false,
      error: 'Maximum 10 support links per pin',
      code: 'MAX_LINKS_EXCEEDED'
    };
  }

  // Check for duplicates
  const isDuplicate = pin.supportLinks.some(
    link => link.url.toLowerCase() === supportLink.url.toLowerCase()
  );

  if (isDuplicate) {
    return {
      success: false,
      error: 'Link already attached',
      code: 'DUPLICATE_LINK'
    };
  }

  // 3. Add link
  const newLink = {
    ...supportLink,
    addedAt: new Date().toISOString()
  };

  pin.supportLinks.push(newLink);

  // 4. Save
  await fs.writeFile(pinPath, JSON.stringify(pin, null, 2), 'utf-8');

  return {
    success: true,
    pin,
    supportLinksCount: pin.supportLinks.length
  };
}

export async function removeSupportLink(pinId, linkUrl) {
  const pinPath = path.join(process.cwd(), 'docs/.vitepress/pins', `${pinId}.json`);

  // Load pin
  let pin;
  try {
    const content = await fs.readFile(pinPath, 'utf-8');
    pin = JSON.parse(content);
  } catch (error) {
    return {
      success: false,
      error: `Pin '${pinId}' not found`,
      code: 'PIN_NOT_FOUND'
    };
  }

  // Find and remove link
  if (!pin.supportLinks || pin.supportLinks.length === 0) {
    return {
      success: false,
      error: 'Link not found',
      code: 'LINK_NOT_FOUND'
    };
  }

  const normalizedUrl = linkUrl.toLowerCase();
  const index = pin.supportLinks.findIndex(
    link => link.url.toLowerCase() === normalizedUrl
  );

  if (index === -1) {
    return {
      success: false,
      error: 'Link not found',
      code: 'LINK_NOT_FOUND'
    };
  }

  const [removedLink] = pin.supportLinks.splice(index, 1);

  // Save
  await fs.writeFile(pinPath, JSON.stringify(pin, null, 2), 'utf-8');

  return {
    success: true,
    pin,
    removedLink,
    supportLinksCount: pin.supportLinks.length
  };
}
```

### Step 4: Create Dev-Mode UI Component

Create `docs/.vitepress/theme/components/SupportLinkManager.vue`:
```vue
<script setup>
import { ref } from 'vue';
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import { searchSupportLinks } from '@/utils/services/external/supportLinkSearch';
import { attachSupportLink, removeSupportLink } from '@/utils/services/content/pins';

const props = defineProps({
  pinId: String,
  initialLinks: Array
});

const visible = ref(false);
const searchQuery = ref('');
const searching = ref(false);
const searchResults = ref([]);
const supportLinks = ref(props.initialLinks || []);

async function handleSearch() {
  searching.value = true;
  try {
    const response = await searchSupportLinks({
      artistName: searchQuery.value
    });

    if (response.success) {
      searchResults.value = response.results;
    }
  } catch (error) {
    console.error('Search failed:', error);
  } finally {
    searching.value = false;
  }
}

async function handleAttach(result) {
  const response = await attachSupportLink(props.pinId, {
    url: result.url,
    platform: result.platform,
    linkType: result.linkType,
    label: result.title
  });

  if (response.success) {
    supportLinks.value = response.pin.supportLinks;
    searchResults.value = searchResults.value.filter(r => r.url !== result.url);
  }
}

async function handleRemove(linkUrl) {
  const response = await removeSupportLink(props.pinId, linkUrl);
  if (response.success) {
    supportLinks.value = response.pin.supportLinks;
  }
}
</script>

<template>
  <div>
    <Button label="Manage Support Links" @click="visible = true" />

    <Dialog v-model:visible="visible" header="Support Links" :style="{ width: '600px' }">
      <!-- Attached Links -->
      <div v-if="supportLinks.length > 0">
        <h3>Attached Links</h3>
        <div v-for="link in supportLinks" :key="link.url" class="support-link-item">
          <span>{{ link.label || link.url }}</span>
          <Button
            label="Remove"
            severity="danger"
            size="small"
            @click="handleRemove(link.url)"
          />
        </div>
      </div>

      <!-- Search -->
      <div class="search-section">
        <h3>Find Support Links</h3>
        <InputText
          v-model="searchQuery"
          placeholder="Enter artist name"
          @keyup.enter="handleSearch"
        />
        <Button
          label="Search"
          @click="handleSearch"
          :loading="searching"
        />
      </div>

      <!-- Search Results -->
      <div v-if="searchResults.length > 0" class="search-results">
        <h3>Results</h3>
        <div v-for="result in searchResults" :key="result.url" class="result-item">
          <div>
            <strong>{{ result.title }}</strong>
            <p>{{ result.description }}</p>
            <small>{{ result.platform }} · {{ result.linkType }}</small>
          </div>
          <Button
            label="Attach"
            @click="handleAttach(result)"
          />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<style scoped>
.support-link-item,
.result-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  border: 1px solid var(--vp-c-divider);
  margin-bottom: 0.5rem;
}

.search-section {
  margin: 1rem 0;
}
</style>
```

### Step 5: Create Public Display Component

Create `docs/.vitepress/theme/components/SupportLinkDisplay.vue`:
```vue
<script setup>
const props = defineProps({
  supportLinks: Array
});

function groupByLinkType(links) {
  const groups = {
    purchase: [],
    donation: [],
    subscription: [],
    other: []
  };

  links.forEach(link => {
    groups[link.linkType]?.push(link);
  });

  return Object.entries(groups).filter(([_, links]) => links.length > 0);
}

const groupedLinks = computed(() => {
  if (!props.supportLinks || props.supportLinks.length === 0) {
    return [];
  }
  return groupByLinkType(props.supportLinks);
});

const linkTypeLabels = {
  purchase: 'Buy this work',
  donation: 'Support the creator',
  subscription: 'Become a supporter',
  other: 'Support links'
};
</script>

<template>
  <div v-if="groupedLinks.length > 0" class="support-links" role="region" aria-label="Creator Support Links">
    <h3>Support the Creator</h3>

    <div v-for="[linkType, links] in groupedLinks" :key="linkType" class="link-group">
      <h4>{{ linkTypeLabels[linkType] }}</h4>

      <div class="link-buttons">
        <a
          v-for="link in links"
          :key="link.url"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
          class="support-button"
        >
          {{ link.label || `${linkType} on ${link.platform}` }}
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.support-links {
  margin: 2rem 0;
  padding: 1.5rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
}

.link-group {
  margin-bottom: 1rem;
}

.link-group h4 {
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
}

.link-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.support-button {
  display: inline-block;
  padding: 0.5rem 1rem;
  background: var(--vp-c-brand);
  color: var(--vp-c-bg);
  text-decoration: none;
  border-radius: 4px;
  font-weight: 500;
  transition: background 0.2s;
}

.support-button:hover {
  background: var(--vp-c-brand-dark);
}
</style>
```

## Testing Your Implementation (5 minutes)

### 1. Unit Tests

Create `tests/unit/supportLinkSearch.test.js`:
```javascript
import { describe, it, expect } from 'vitest';
import { searchSupportLinks } from '../docs/.vitepress/utils/services/external/supportLinkSearch';

describe('searchSupportLinks', () => {
  it('should return search results', async () => {
    const response = await searchSupportLinks({
      artistName: 'Kamasi Washington'
    });

    expect(response.success).toBe(true);
    expect(response.results).toBeDefined();
    expect(response.platformsSearched).toContain('Bandcamp');
  });
});
```

Run tests:
```bash
npm test
```

### 2. Manual Testing (Dev Mode)

1. Start dev server:
   ```bash
   npm run docs:dev
   ```

2. Navigate to a pin in dev mode

3. Click "Manage Support Links"

4. Search for an artist (e.g., "Kamasi Washington")

5. Verify results appear

6. Click "Attach" on a result

7. Verify link is saved to pin JSON:
   ```bash
   cat docs/.vitepress/pins/pin-001.json | grep supportLinks
   ```

### 3. Public Display Test

1. Build site:
   ```bash
   npm run docs:build
   ```

2. Preview:
   ```bash
   npm run docs:preview
   ```

3. Navigate to a pin with support links

4. Verify support links display correctly with proper grouping

## Common Issues & Solutions

### Issue: "Module not found" errors

**Solution**: Ensure imports use correct paths:
```javascript
// Use @ alias for theme/utils
import { searchSupportLinks } from '@/utils/services/external/supportLinkSearch';

// Or use relative paths
import { searchSupportLinks } from '../utils/services/external/supportLinkSearch.js';
```

### Issue: Search returns no results

**Solution**: Check Bandcamp HTML structure hasn't changed:
```javascript
// Add debug logging
console.log('HTML:', html.substring(0, 500));
console.log('Results found:', $('.searchresult').length);
```

### Issue: CORS errors in browser

**Solution**: Search must run in Node.js (dev mode), not browser:
- Dev-mode components call Node.js scripts
- Public build uses pre-fetched data (static JSON)

### Issue: Pin file not updating

**Solution**: Check file permissions and paths:
```bash
ls -la docs/.vitepress/pins/
# Should show write permissions: -rw-r--r--
```

## Next Steps

1. **Implement remaining platforms**:
   - `patreon.js` connector
   - `kofi.js` connector

2. **Add validation script**:
   ```bash
   node scripts/validate-support-links.js
   ```

3. **Create E2E tests**:
   - Full search → attach → display workflow
   - Export/import support links

4. **Styling integration**:
   - Apply dark theme from spec 006
   - Add platform icons from @iconify-json/simple-icons

## Reference Documentation

- **[data-model.md](./data-model.md)**: Entity schemas
- **[contracts/](./contracts/)**: API operation contracts
- **[research.md](./research.md)**: Platform research and decisions
- **[spec.md](./spec.md)**: Feature requirements
