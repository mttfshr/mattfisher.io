# Contract: Remove Support Link

**Operation**: `removeSupportLink()`
**Type**: Dev-mode function (modifies pin JSON)
**Purpose**: Remove a support link from a pin

## Request

### Function Signature
```typescript
async function removeSupportLink(
  pinId: string,
  linkUrl: string
): Promise<RemoveResponse>
```

### Parameters

**pinId** (string, required):
- Unique identifier for the pin
- Must exist in `docs/.vitepress/pins/{pinId}.json`
- Example: `"pin-001"`

**linkUrl** (string, required):
- Exact URL of the support link to remove
- Case-insensitive match
- Example: `"https://artist.bandcamp.com/album/great-album"`

### Example Request
```javascript
await removeSupportLink(
  "pin-001",
  "https://artist.bandcamp.com/album/great-album"
);
```

---

## Response

### Success Response
```typescript
interface RemoveResponse {
  success: true;
  pin: Pin;                    // Updated pin object
  removedLink: SupportLink;    // The link that was removed
  supportLinksCount: number;   // Remaining count after removal
}
```

### Example Success Response
```json
{
  "success": true,
  "pin": {
    "id": "pin-001",
    "title": "Amazing Album",
    "url": "https://spotify.com/album/xyz",
    "tags": ["music"],
    "visibility": "public",
    "supportLinks": [
      {
        "url": "https://patreon.com/artist",
        "platform": "Patreon",
        "linkType": "subscription",
        "addedAt": "2025-10-21T14:31:00Z"
      }
    ]
  },
  "removedLink": {
    "url": "https://artist.bandcamp.com/album/great-album",
    "platform": "Bandcamp",
    "linkType": "purchase",
    "label": "Buy on Bandcamp",
    "addedAt": "2025-10-21T14:30:00Z"
  },
  "supportLinksCount": 1
}
```

### Error Response
```typescript
interface RemoveResponse {
  success: false;
  error: string;
  code: ErrorCode;
}

type ErrorCode =
  | "PIN_NOT_FOUND"
  | "LINK_NOT_FOUND"
  | "WRITE_ERROR";
```

### Example Error Responses

**Pin Not Found**:
```json
{
  "success": false,
  "error": "Pin with ID 'pin-999' not found",
  "code": "PIN_NOT_FOUND"
}
```

**Link Not Found**:
```json
{
  "success": false,
  "error": "Support link with URL 'https://example.com' not found on this pin",
  "code": "LINK_NOT_FOUND"
}
```

---

## Behavior

### Removal Process
1. Load pin JSON from file
2. Find support link matching `linkUrl` (case-insensitive)
3. Remove link from `supportLinks` array
4. If `supportLinks` becomes empty, leave it as empty array `[]` (don't delete field)
5. Write updated pin JSON back to file
6. Return updated pin and removed link details

### Case-Insensitive Matching
```javascript
const normalizedUrl = linkUrl.toLowerCase();
const linkIndex = pin.supportLinks.findIndex(
  link => link.url.toLowerCase() === normalizedUrl
);
```

### Empty Array Handling
After removing last link:
```json
{
  "id": "pin-001",
  "supportLinks": []  // Empty array, not undefined
}
```

---

## Implementation

```javascript
import fs from 'fs/promises';
import path from 'path';

async function removeSupportLink(pinId, linkUrl) {
  const pinPath = path.join(
    process.cwd(),
    'docs/.vitepress/pins',
    `${pinId}.json`
  );

  // 1. Read pin file
  let pinData;
  try {
    const fileContent = await fs.readFile(pinPath, 'utf-8');
    pinData = JSON.parse(fileContent);
  } catch (error) {
    return {
      success: false,
      error: `Pin with ID '${pinId}' not found`,
      code: 'PIN_NOT_FOUND'
    };
  }

  // 2. Find link to remove
  if (!pinData.supportLinks || pinData.supportLinks.length === 0) {
    return {
      success: false,
      error: `Support link with URL '${linkUrl}' not found on this pin`,
      code: 'LINK_NOT_FOUND'
    };
  }

  const normalizedUrl = linkUrl.toLowerCase();
  const linkIndex = pinData.supportLinks.findIndex(
    link => link.url.toLowerCase() === normalizedUrl
  );

  if (linkIndex === -1) {
    return {
      success: false,
      error: `Support link with URL '${linkUrl}' not found on this pin`,
      code: 'LINK_NOT_FOUND'
    };
  }

  // 3. Remove link
  const [removedLink] = pinData.supportLinks.splice(linkIndex, 1);

  // 4. Write back to file
  await fs.writeFile(
    pinPath,
    JSON.stringify(pinData, null, 2),
    'utf-8'
  );

  return {
    success: true,
    pin: pinData,
    removedLink,
    supportLinksCount: pinData.supportLinks.length
  };
}
```

---

## Usage Example

### Vue Component (Dev Mode)
```vue
<script setup>
import { ref } from 'vue';
import { removeSupportLink } from '@/utils/services/content/pins';

const props = defineProps(['pinId', 'supportLinks']);
const removing = ref(false);
const error = ref(null);

async function handleRemove(linkUrl) {
  if (!confirm('Remove this support link?')) return;

  removing.value = true;
  error.value = null;

  try {
    const response = await removeSupportLink(props.pinId, linkUrl);

    if (response.success) {
      console.log('Link removed successfully');
      // Refresh pin display
    } else {
      error.value = response.error;
    }
  } catch (err) {
    error.value = 'Failed to remove link: ' + err.message;
  } finally {
    removing.value = false;
  }
}
</script>

<template>
  <div v-for="link in supportLinks" :key="link.url">
    <span>{{ link.label || link.url }}</span>
    <button
      @click="handleRemove(link.url)"
      :disabled="removing"
    >
      Remove
    </button>
  </div>
</template>
```

---

## Testing

### Unit Tests
```javascript
describe('removeSupportLink', () => {
  beforeEach(async () => {
    // Setup: Create pin with 2 support links
    await attachSupportLink('pin-001', {
      url: 'https://artist.bandcamp.com',
      platform: 'Bandcamp',
      linkType: 'purchase'
    });
    await attachSupportLink('pin-001', {
      url: 'https://patreon.com/artist',
      platform: 'Patreon',
      linkType: 'subscription'
    });
  });

  it('should remove support link by URL', async () => {
    const response = await removeSupportLink(
      'pin-001',
      'https://artist.bandcamp.com'
    );

    expect(response.success).toBe(true);
    expect(response.supportLinksCount).toBe(1);
    expect(response.removedLink.url).toBe('https://artist.bandcamp.com');
    expect(response.pin.supportLinks).toHaveLength(1);
  });

  it('should handle case-insensitive URL matching', async () => {
    const response = await removeSupportLink(
      'pin-001',
      'https://ARTIST.BANDCAMP.COM'  // Uppercase
    );

    expect(response.success).toBe(true);
    expect(response.removedLink.url).toBe('https://artist.bandcamp.com');
  });

  it('should return error for non-existent link', async () => {
    const response = await removeSupportLink(
      'pin-001',
      'https://nonexistent.com'
    );

    expect(response.success).toBe(false);
    expect(response.code).toBe('LINK_NOT_FOUND');
  });

  it('should return error for non-existent pin', async () => {
    const response = await removeSupportLink(
      'pin-999',
      'https://artist.bandcamp.com'
    );

    expect(response.success).toBe(false);
    expect(response.code).toBe('PIN_NOT_FOUND');
  });

  it('should leave empty array when removing last link', async () => {
    // Remove first link
    await removeSupportLink('pin-001', 'https://artist.bandcamp.com');

    // Remove second (last) link
    const response = await removeSupportLink(
      'pin-001',
      'https://patreon.com/artist'
    );

    expect(response.success).toBe(true);
    expect(response.supportLinksCount).toBe(0);
    expect(response.pin.supportLinks).toEqual([]);
  });
});
```

---

## Related Contracts
- [attach-support-link.md](./attach-support-link.md) - Attach support link to pin
- [get-pin-support-links.md](./get-pin-support-links.md) - Retrieve all support links for a pin
