# API Contracts: Artist Support Links

**Feature**: Artist Support Links (Spec 009)
**Version**: 1.0
**Status**: Phase 1 Design

## Overview

This directory contains API contract definitions for all support link operations. Each contract specifies request/response formats, validation rules, error handling, and implementation guidelines.

## Contracts

### Core Operations

1. **[search-support-links.md](./search-support-links.md)**
   - **Purpose**: Search platforms for artist support links
   - **Type**: Dev-mode async function
   - **Returns**: Array of search results with match confidence
   - **Platforms**: Bandcamp, Patreon, Ko-fi
   - **Key Features**: Parallel search, timeout handling, partial failure support

2. **[attach-support-link.md](./attach-support-link.md)**
   - **Purpose**: Attach support link to a pin
   - **Type**: Dev-mode async function (modifies JSON)
   - **Validates**: URL format, duplicate check, max 10 links
   - **Auto-generates**: `addedAt` timestamp, default labels

3. **[remove-support-link.md](./remove-support-link.md)**
   - **Purpose**: Remove support link from a pin
   - **Type**: Dev-mode async function (modifies JSON)
   - **Matching**: Case-insensitive URL comparison
   - **Behavior**: Preserves empty array after removing last link

## Common Patterns

### Error Response Format
All contracts use consistent error structure:
```typescript
interface ErrorResponse {
  success: false;
  error: string;        // Human-readable error message
  code: ErrorCode;      // Machine-readable error code
  validationErrors?: ValidationError[];  // Field-specific errors
}
```

### Success Response Format
```typescript
interface SuccessResponse {
  success: true;
  // ... operation-specific data
}
```

### Error Codes
- `PIN_NOT_FOUND`: Pin ID doesn't exist
- `VALIDATION_ERROR`: Input validation failed
- `DUPLICATE_LINK`: URL already attached to pin
- `MAX_LINKS_EXCEEDED`: Pin has 10 links (max)
- `LINK_NOT_FOUND`: Support link URL not found
- `TIMEOUT`: Platform search timed out
- `NETWORK_ERROR`: Network request failed
- `PARSE_ERROR`: HTML/JSON parsing failed
- `RATE_LIMITED`: Platform returned 429
- `WRITE_ERROR`: File system write failed

### Validation Rules

#### URL Validation
- Must start with `https://` (security requirement)
- Must be parseable by `new URL()`
- No HTTP URLs allowed

#### Platform Validation
- Must be in allowed list: `["Bandcamp", "Patreon", "Ko-fi", "Other"]`
- Case-sensitive (use title case)

#### LinkType Validation
- Must be in enum: `["purchase", "donation", "subscription", "other"]`
- Lowercase only

#### Label Validation
- Max 100 characters
- Optional (auto-generated if omitted)

#### Pin Constraints
- Max 10 support links per pin
- No duplicate URLs (case-insensitive)

## Data Types

### SupportLink
```typescript
interface SupportLink {
  url: string;
  platform: "Bandcamp" | "Patreon" | "Ko-fi" | "Other";
  linkType: "purchase" | "donation" | "subscription" | "other";
  label?: string;
  addedAt?: string;      // ISO-8601 timestamp
  verified?: boolean;    // Future: link validation status
}
```

### SearchResult
```typescript
interface SearchResult {
  url: string;
  platform: string;
  linkType: LinkType;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  confidence: number;    // 0.0-1.0 match confidence
}
```

### Pin (Extended)
```typescript
interface Pin {
  id: string;
  title: string;
  url: string;
  tags: string[];
  visibility: "public" | "private";
  supportLinks?: SupportLink[];  // NEW field
  // ... other fields from spec 001
}
```

## File System Operations

### Pin JSON Location
```
docs/.vitepress/pins/{pinId}.json
```

### Read Operation
```javascript
const pinPath = path.join(process.cwd(), 'docs/.vitepress/pins', `${pinId}.json`);
const fileContent = await fs.readFile(pinPath, 'utf-8');
const pinData = JSON.parse(fileContent);
```

### Write Operation
```javascript
await fs.writeFile(
  pinPath,
  JSON.stringify(pinData, null, 2),  // Pretty-print with 2-space indent
  'utf-8'
);
```

## Testing Requirements

### Unit Test Coverage
Each contract must have unit tests for:
- ✅ Happy path (success case)
- ✅ Validation errors (all error codes)
- ✅ Edge cases (empty arrays, max limits)
- ✅ Case sensitivity (URL matching)
- ✅ File system errors (pin not found)

### E2E Test Scenarios
- User searches for support links
- User attaches link from search results
- User manually adds custom link
- User removes attached link
- Link displays in public view
- Export includes support links
- Import restores support links

## Implementation Guidelines

### Async/Await
All file operations and network requests use async/await:
```javascript
async function attachSupportLink(pinId, supportLink) {
  const pin = await loadPin(pinId);
  // ... operations
  await savePin(pinId, pin);
  return response;
}
```

### Error Handling
Use try/catch for file operations and network requests:
```javascript
try {
  const fileContent = await fs.readFile(pinPath, 'utf-8');
  return JSON.parse(fileContent);
} catch (error) {
  return {
    success: false,
    error: `Pin with ID '${pinId}' not found`,
    code: 'PIN_NOT_FOUND'
  };
}
```

### Validation Functions
Extract validation logic into reusable functions:
```javascript
function validateUrl(url) {
  if (!url.startsWith('https://')) {
    return { valid: false, error: "URL must start with https://" };
  }
  try {
    new URL(url);
  } catch {
    return { valid: false, error: "Invalid URL format" };
  }
  return { valid: true };
}
```

## Related Documentation

- **[../data-model.md](../data-model.md)**: Entity schemas and relationships
- **[../research.md](../research.md)**: Platform search implementation research
- **[../quickstart.md](../quickstart.md)**: Setup and usage guide
- **[../spec.md](../spec.md)**: Feature specification and requirements
