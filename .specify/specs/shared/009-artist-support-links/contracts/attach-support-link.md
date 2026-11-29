# Contract: Attach Support Link

**Operation**: `attachSupportLink()`
**Type**: Dev-mode function (modifies pin JSON)
**Purpose**: Attach a support link to a pin after user selects from search results or manually enters

## Request

### Function Signature
```typescript
async function attachSupportLink(
  pinId: string,
  supportLink: SupportLinkInput
): Promise<AttachResponse>
```

### Parameters

**pinId** (string, required):
- Unique identifier for the pin
- Must exist in `docs/.vitepress/pins/{pinId}.json`
- Example: `"pin-001"`

**supportLink** (required):
```typescript
interface SupportLinkInput {
  url: string;           // HTTPS URL (required)
  platform: string;      // Platform name (required)
  linkType: LinkType;    // Link classification (required)
  label?: string;        // Custom display text (optional)
}

type LinkType = "purchase" | "donation" | "subscription" | "other";
```

### Example Request
```javascript
await attachSupportLink("pin-001", {
  url: "https://artist.bandcamp.com/album/great-album",
  platform: "Bandcamp",
  linkType: "purchase",
  label: "Buy on Bandcamp"
});
```

---

## Response

### Success Response
```typescript
interface AttachResponse {
  success: true;
  pin: Pin;              // Updated pin object with new support link
  supportLinksCount: number;  // Total count after addition
}

interface Pin {
  id: string;
  title: string;
  url: string;
  tags: string[];
  visibility: "public" | "private";
  supportLinks: SupportLink[];
  // ... other pin fields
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
        "url": "https://artist.bandcamp.com/album/great-album",
        "platform": "Bandcamp",
        "linkType": "purchase",
        "label": "Buy on Bandcamp",
        "addedAt": "2025-10-21T14:30:00Z"
      }
    ]
  },
  "supportLinksCount": 1
}
```

### Error Response
```typescript
interface AttachResponse {
  success: false;
  error: string;
  code: ErrorCode;
  validationErrors?: ValidationError[];
}

type ErrorCode =
  | "PIN_NOT_FOUND"
  | "INVALID_URL"
  | "DUPLICATE_LINK"
  | "MAX_LINKS_EXCEEDED"
  | "VALIDATION_ERROR"
  | "WRITE_ERROR";

interface ValidationError {
  field: string;
  message: string;
}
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

**Duplicate Link**:
```json
{
  "success": false,
  "error": "Support link already attached to this pin",
  "code": "DUPLICATE_LINK"
}
```

**Max Links Exceeded**:
```json
{
  "success": false,
  "error": "Pin already has maximum of 10 support links",
  "code": "MAX_LINKS_EXCEEDED"
}
```

**Validation Error**:
```json
{
  "success": false,
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "validationErrors": [
    {
      "field": "url",
      "message": "URL must start with https://"
    },
    {
      "field": "label",
      "message": "Label exceeds maximum length of 100 characters"
    }
  ]
}
```

---

## Behavior

### Validation Steps
1. **Pin Existence**: Verify pin file exists
2. **URL Format**: Check URL is valid HTTPS
3. **Platform**: Verify platform is in allowed list
4. **LinkType**: Verify linkType is valid enum value
5. **Label Length**: Check label ≤ 100 characters if provided
6. **Duplicate Check**: Compare URL (case-insensitive) against existing links
7. **Max Links**: Ensure pin has < 10 support links

### Data Modification
1. Load pin JSON from file
2. Initialize `supportLinks` array if doesn't exist
3. Create SupportLink object with `addedAt` timestamp
4. Append to `supportLinks` array
5. Write updated pin JSON back to file
6. Return updated pin object

### Timestamp Generation
- `addedAt` field automatically set to current ISO-8601 timestamp
- Format: `new Date().toISOString()` → `"2025-10-21T14:30:00.000Z"`
- User cannot override this field (system-managed)

### Label Defaulting
If `label` is omitted or null:
- Generate from linkType + platform
- Examples:
  - `{linkType: "purchase", platform: "Bandcamp"}` → `"Buy on Bandcamp"`
  - `{linkType: "donation", platform: "Ko-fi"}` → `"Donate on Ko-fi"`
  - `{linkType: "subscription", platform: "Patreon"}` → `"Subscribe on Patreon"`

---

## Validation Rules

### URL Validation
```javascript
function validateUrl(url) {
  // Must start with https://
  if (!url.startsWith('https://')) {
    return { valid: false, error: "URL must start with https://" };
  }

  // Must be parseable URL
  try {
    new URL(url);
  } catch {
    return { valid: false, error: "Invalid URL format" };
  }

  return { valid: true };
}
```

### Platform Validation
```javascript
const ALLOWED_PLATFORMS = ["Bandcamp", "Patreon", "Ko-fi", "Other"];

function validatePlatform(platform) {
  if (!ALLOWED_PLATFORMS.includes(platform)) {
    return {
      valid: false,
      error: `Platform must be one of: ${ALLOWED_PLATFORMS.join(', ')}`
    };
  }
  return { valid: true };
}
```

### LinkType Validation
```javascript
const LINK_TYPES = ["purchase", "donation", "subscription", "other"];

function validateLinkType(linkType) {
  if (!LINK_TYPES.includes(linkType)) {
    return {
      valid: false,
      error: `LinkType must be one of: ${LINK_TYPES.join(', ')}`
    };
  }
  return { valid: true };
}
```

### Duplicate Check
```javascript
function isDuplicate(pin, newUrl) {
  const normalizedNewUrl = newUrl.toLowerCase();
  return pin.supportLinks?.some(
    link => link.url.toLowerCase() === normalizedNewUrl
  );
}
```

---

## Implementation Notes

### File Operations
```javascript
import fs from 'fs/promises';
import path from 'path';

async function attachSupportLink(pinId, supportLink) {
  const pinPath = path.join(process.cwd(), 'docs/.vitepress/pins', `${pinId}.json`);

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

  // 2. Validate input
  const validation = validateSupportLink(pinData, supportLink);
  if (!validation.valid) {
    return {
      success: false,
      error: validation.error,
      code: validation.code,
      validationErrors: validation.errors
    };
  }

  // 3. Add support link
  if (!pinData.supportLinks) {
    pinData.supportLinks = [];
  }

  const newLink = {
    ...supportLink,
    addedAt: new Date().toISOString()
  };

  // Auto-generate label if not provided
  if (!newLink.label) {
    newLink.label = generateLabel(newLink.linkType, newLink.platform);
  }

  pinData.supportLinks.push(newLink);

  // 4. Write back to file
  await fs.writeFile(
    pinPath,
    JSON.stringify(pinData, null, 2),
    'utf-8'
  );

  return {
    success: true,
    pin: pinData,
    supportLinksCount: pinData.supportLinks.length
  };
}
```

### Label Generation
```javascript
function generateLabel(linkType, platform) {
  const actionMap = {
    purchase: "Buy",
    donation: "Donate",
    subscription: "Subscribe",
    other: "Support"
  };

  const action = actionMap[linkType] || "Support";
  return `${action} on ${platform}`;
}
```

---

## Usage Example

### Vue Component (Dev Mode)
```vue
<script setup>
import { ref } from 'vue';
import { attachSupportLink } from '@/utils/services/content/pins';

const props = defineProps(['pinId']);
const selectedResult = ref(null);
const attaching = ref(false);
const error = ref(null);

async function handleAttach(searchResult) {
  attaching.value = true;
  error.value = null;

  try {
    const response = await attachSupportLink(props.pinId, {
      url: searchResult.url,
      platform: searchResult.platform,
      linkType: searchResult.linkType,
      label: searchResult.title
    });

    if (response.success) {
      // Show success message
      console.log('Link attached successfully');
      // Refresh pin display
    } else {
      error.value = response.error;
    }
  } catch (err) {
    error.value = 'Failed to attach link: ' + err.message;
  } finally {
    attaching.value = false;
  }
}
</script>
```

---

## Testing

### Unit Tests
```javascript
describe('attachSupportLink', () => {
  it('should attach valid support link', async () => {
    const response = await attachSupportLink('pin-001', {
      url: 'https://artist.bandcamp.com',
      platform: 'Bandcamp',
      linkType: 'purchase'
    });

    expect(response.success).toBe(true);
    expect(response.pin.supportLinks).toHaveLength(1);
    expect(response.pin.supportLinks[0].url).toBe('https://artist.bandcamp.com');
    expect(response.pin.supportLinks[0].addedAt).toBeDefined();
  });

  it('should reject HTTP URL', async () => {
    const response = await attachSupportLink('pin-001', {
      url: 'http://artist.bandcamp.com',
      platform: 'Bandcamp',
      linkType: 'purchase'
    });

    expect(response.success).toBe(false);
    expect(response.code).toBe('VALIDATION_ERROR');
  });

  it('should prevent duplicate links', async () => {
    // Attach first link
    await attachSupportLink('pin-001', {
      url: 'https://artist.bandcamp.com',
      platform: 'Bandcamp',
      linkType: 'purchase'
    });

    // Try to attach same URL again
    const response = await attachSupportLink('pin-001', {
      url: 'https://artist.bandcamp.com',
      platform: 'Bandcamp',
      linkType: 'purchase'
    });

    expect(response.success).toBe(false);
    expect(response.code).toBe('DUPLICATE_LINK');
  });

  it('should enforce max 10 links', async () => {
    // Attach 10 links
    for (let i = 1; i <= 10; i++) {
      await attachSupportLink('pin-001', {
        url: `https://example.com/link-${i}`,
        platform: 'Other',
        linkType: 'other'
      });
    }

    // Try to attach 11th link
    const response = await attachSupportLink('pin-001', {
      url: 'https://example.com/link-11',
      platform: 'Other',
      linkType: 'other'
    });

    expect(response.success).toBe(false);
    expect(response.code).toBe('MAX_LINKS_EXCEEDED');
  });
});
```

---

## Related Contracts
- [search-support-links.md](./search-support-links.md) - Find support links
- [remove-support-link.md](./remove-support-link.md) - Remove attached link
- [get-pin-support-links.md](./get-pin-support-links.md) - Retrieve attached links
