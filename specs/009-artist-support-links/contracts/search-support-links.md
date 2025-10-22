# Contract: Search Support Links

**Operation**: `searchSupportLinks()`
**Type**: Dev-mode function (Node.js script)
**Purpose**: Search configured platforms for artist support opportunities based on pin metadata

## Request

### Function Signature
```typescript
async function searchSupportLinks(
  query: SearchQuery,
  options?: SearchOptions
): Promise<SearchResponse>
```

### Parameters

**query** (required):
```typescript
interface SearchQuery {
  artistName: string;      // Primary search term (required)
  workTitle?: string;      // Album/track/artwork title (optional, improves matching)
  pinUrl?: string;         // Original pin URL (optional, for context extraction)
}
```

**options** (optional):
```typescript
interface SearchOptions {
  platforms?: string[];    // Limit search to specific platforms (default: all enabled)
  timeout?: number;        // Max time per platform in ms (default: 5000)
  maxResults?: number;     // Max results per platform (default: 5)
}
```

### Example Request
```javascript
const query = {
  artistName: "Kamasi Washington",
  workTitle: "The Epic",
  pinUrl: "https://open.spotify.com/album/xyz"
};

const options = {
  platforms: ["Bandcamp", "Patreon"],
  timeout: 3000,
  maxResults: 3
};

const results = await searchSupportLinks(query, options);
```

---

## Response

### Success Response
```typescript
interface SearchResponse {
  success: true;
  results: SearchResult[];
  platformsSearched: string[];
  searchTime: number;       // Total search time in ms
  errors?: PlatformError[]; // Partial failures (some platforms errored)
}

interface SearchResult {
  url: string;
  platform: string;
  linkType: LinkType;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  confidence: number;       // 0.0-1.0 match confidence
}

interface PlatformError {
  platform: string;
  error: string;
  code: ErrorCode;
}

type LinkType = "purchase" | "donation" | "subscription" | "other";
type ErrorCode = "TIMEOUT" | "NETWORK_ERROR" | "PARSE_ERROR" | "RATE_LIMITED";
```

### Example Success Response
```json
{
  "success": true,
  "results": [
    {
      "url": "https://kamasiwashington.bandcamp.com/album/the-epic",
      "platform": "Bandcamp",
      "linkType": "purchase",
      "title": "Kamasi Washington - The Epic",
      "description": "Jazz album released 2015",
      "thumbnailUrl": "https://f4.bcbits.com/img/a123.jpg",
      "confidence": 0.95
    },
    {
      "url": "https://patreon.com/kamasiwashington",
      "platform": "Patreon",
      "linkType": "subscription",
      "title": "Kamasi Washington",
      "description": "Support my music directly",
      "confidence": 0.88
    }
  ],
  "platformsSearched": ["Bandcamp", "Patreon"],
  "searchTime": 2340
}
```

### Error Response (Complete Failure)
```typescript
interface SearchResponse {
  success: false;
  error: string;
  code: ErrorCode;
  platformsSearched: string[];
  searchTime: number;
}
```

### Example Error Response
```json
{
  "success": false,
  "error": "All platforms failed to respond",
  "code": "NETWORK_ERROR",
  "platformsSearched": ["Bandcamp", "Patreon", "Ko-fi"],
  "searchTime": 15000
}
```

### Partial Failure Response
```json
{
  "success": true,
  "results": [
    {
      "url": "https://artist.bandcamp.com",
      "platform": "Bandcamp",
      "linkType": "purchase",
      "title": "Artist Name",
      "confidence": 0.85
    }
  ],
  "platformsSearched": ["Bandcamp", "Patreon"],
  "searchTime": 3200,
  "errors": [
    {
      "platform": "Patreon",
      "error": "Request timeout after 3000ms",
      "code": "TIMEOUT"
    }
  ]
}
```

---

## Behavior

### Platform Search Order
1. Load enabled platforms from `PlatformConfig`
2. Sort by `priority` (ascending: 1, 2, 3...)
3. Execute searches in parallel (all platforms simultaneously)
4. Aggregate results as they complete

### Timeout Handling
- Each platform has independent timeout (default 5s, configurable)
- If platform times out, log error and continue with other platforms
- Return partial results if at least one platform succeeds

### Result Ranking
Results sorted by:
1. **Confidence** (descending: high confidence first)
2. **Platform priority** (if confidence equal, use config priority)
3. **Link type** preference: `purchase` > `subscription` > `donation` > `other`

### Empty Results
If no platforms return results:
```json
{
  "success": true,
  "results": [],
  "platformsSearched": ["Bandcamp", "Patreon", "Ko-fi"],
  "searchTime": 1200
}
```

### Error Codes
- `TIMEOUT`: Platform didn't respond within timeout period
- `NETWORK_ERROR`: Network request failed (DNS, connection refused, etc.)
- `PARSE_ERROR`: HTML/JSON parsing failed (platform changed format)
- `RATE_LIMITED`: Platform returned 429 Too Many Requests

---

## Implementation Notes

### Platform Connectors
Each platform has dedicated connector module:
- `bandcamp.js`: Scrapes Bandcamp search results
- `patreon.js`: Searches Patreon (API or web scraping)
- `kofi.js`: Constructs Ko-fi URLs or uses Google CSE

### Caching (Optional)
- Cache search results for 5 minutes (TTL)
- Cache key: `search:${artistName}:${platforms.join(',')}`
- Prevents duplicate searches during same session

### Rate Limiting
- Add 500ms delay between requests to same domain
- Respect `Retry-After` header if rate limited
- User-Agent: `mattfisher.io Support Link Search/1.0`

---

## Usage Example

### Vue Component (Dev Mode)
```vue
<script setup>
import { ref } from 'vue';
import { searchSupportLinks } from '@/utils/services/external/supportLinkSearch';

const query = ref({ artistName: '' });
const results = ref([]);
const loading = ref(false);
const error = ref(null);

async function handleSearch() {
  loading.value = true;
  error.value = null;

  try {
    const response = await searchSupportLinks(query.value);

    if (response.success) {
      results.value = response.results;

      // Warn about partial failures
      if (response.errors?.length > 0) {
        console.warn('Some platforms failed:', response.errors);
      }
    } else {
      error.value = response.error;
    }
  } catch (err) {
    error.value = 'Search failed: ' + err.message;
  } finally {
    loading.value = false;
  }
}
</script>
```

---

## Testing

### Unit Tests
```javascript
describe('searchSupportLinks', () => {
  it('should return results from all platforms', async () => {
    const response = await searchSupportLinks({
      artistName: 'Test Artist'
    });

    expect(response.success).toBe(true);
    expect(response.results.length).toBeGreaterThan(0);
    expect(response.platformsSearched).toContain('Bandcamp');
  });

  it('should handle timeout gracefully', async () => {
    const response = await searchSupportLinks(
      { artistName: 'Test Artist' },
      { timeout: 1 } // 1ms timeout (will fail)
    );

    // Should succeed with partial results or empty array
    expect(response.success).toBe(true);
    expect(response.errors?.length).toBeGreaterThan(0);
  });

  it('should respect platform filter', async () => {
    const response = await searchSupportLinks(
      { artistName: 'Test Artist' },
      { platforms: ['Bandcamp'] }
    );

    expect(response.platformsSearched).toEqual(['Bandcamp']);
    expect(response.results.every(r => r.platform === 'Bandcamp')).toBe(true);
  });
});
```

---

## Related Contracts
- [attach-support-link.md](./attach-support-link.md) - Attach selected result to pin
- [remove-support-link.md](./remove-support-link.md) - Remove attached link
- [configure-platforms.md](./configure-platforms.md) - Manage platform settings
