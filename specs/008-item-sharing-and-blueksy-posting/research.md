# Research: Item Sharing and Bluesky Posting

**Feature**: 008-item-sharing-and-bluesky-posting | **Date**: 2025-10-25 | **Phase**: 0

## Research Questions Resolved

### Q1: Canonical URL Structure

**Question**: How should item URLs be structured to support collection-independent sharing?

**Decision**: `/items/[item-id]` (per spec 012 clarification)

**Rationale**:
- **Collection-independent**: Same URL regardless of which collection contains the item
- **Predictable**: Clear pattern for constructing URLs programmatically
- **SEO-friendly**: Clean URLs without query parameters in path
- **Shareable**: Works for social media sharing without collection context

**Collection Context**: Passed as query parameter `?collection=[slug]` when needed for navigation context, but canonical URL remains `/items/[id]`

**Integration with Spec 012**: Workbook View spec established this URL architecture; spec 008 reuses it for sharing

**Alternatives Considered**:
- `/collections/[slug]/items/[id]`: Ties URL to specific collection, breaks when item in multiple collections
- `/items/[slug]`: Requires unique slugs, harder to maintain than numeric IDs
- UUID-based: `/items/[uuid]`: More portable but longer, less readable URLs

---

### Q2: Bluesky Authentication Method

**Question**: How should the site authenticate with Bluesky API for posting?

**Decision**: **App Passwords** (not OAuth)

**Rationale**:
- **Single-user system**: No multi-user OAuth flows needed
- **Simpler**: App passwords are straightforward credential pairs (handle + password)
- **Local execution**: Post-deployment script runs with stored credentials
- **Bluesky recommendation**: App passwords are the recommended method for bots/automation

**Implementation**:
```javascript
import { BskyAgent } from '@atproto/api';

const agent = new BskyAgent({ service: 'https://bsky.social' });
await agent.login({
  identifier: process.env.BLUESKY_HANDLE,
  password: process.env.BLUESKY_APP_PASSWORD
});
```

**Credential Storage**: Environment variables or encrypted config file (similar to spec 002 OAuth tokens)

**Alternatives Considered**:
- **OAuth 2.0**: Overkill for single-user automation; requires web server for callback
- **API tokens**: Bluesky doesn't offer this auth method
- **Session cookies**: Not suitable for programmatic access

**Security**: App passwords should be restricted scope when Bluesky supports it; store encrypted at rest

---

### Q3: Open Graph Meta Tag Generation

**Question**: How to dynamically generate Open Graph tags for each item page?

**Decision**: **VitePress `transformHead` hook**

**Implementation**:
```javascript
// docs/.vitepress/config.js
export default {
  transformHead: ({ pageData }) => {
    if (pageData.relativePath.startsWith('items/')) {
      const item = getItemFromPageData(pageData);

      return [
        ['meta', { property: 'og:title', content: item.title }],
        ['meta', { property: 'og:description', content: item.description || '' }],
        ['meta', { property: 'og:image', content: item.thumbnail || '/default-og.jpg' }],
        ['meta', { property: 'og:url', content: `https://mattfisher.io/items/${item.id}` }],
        ['meta', { property: 'og:type', content: 'article' }]
      ];
    }
  }
};
```

**Rationale**:
- **Build-time**: Tags generated during static site build (no runtime logic)
- **VitePress native**: Uses existing build hooks, no external plugin
- **Per-page**: Each item page gets unique OG tags

**Image Strategy**:
- **Videos**: Use video thumbnail (YouTube/Vimeo thumbnail URL)
- **Images**: Use the image itself
- **Text items** (posts, notes): Use default site image or generated card

**Alternatives Considered**:
- **Static markdown frontmatter**: Doesn't scale for hundreds of items; hard to maintain
- **External OG service** (like Cloudinary): Adds dependency, unnecessary complexity
- **Runtime meta injection**: Not possible with static site

---

### Q4: Post-Deployment Automation Architecture

**Question**: When and how should Bluesky posting happen after deployment?

**Decision**: **Post-deployment Node.js script triggered by CI/CD**

**Workflow**:
```
1. Build static site (VitePress)
2. Deploy to hosting (Cloudflare Pages, Netlify, etc.)
3. Trigger post-deployment hook
4. Run: node scripts/post-to-bluesky.js
   - Queries items WHERE bluesky_marked = 1 AND bluesky_posted_at IS NULL
   - Posts each item via Bluesky API
   - Updates bluesky_posted_at timestamp
5. Commit updated database to git (or separate state file)
```

**CI/CD Integration** (example: GitHub Actions):
```yaml
- name: Deploy site
  run: npm run docs:build && deploy-to-cloudflare

- name: Post to Bluesky
  run: node scripts/post-to-bluesky.js
  env:
    BLUESKY_HANDLE: ${{ secrets.BLUESKY_HANDLE }}
    BLUESKY_APP_PASSWORD: ${{ secrets.BLUESKY_APP_PASSWORD }}
```

**Rationale**:
- **Post-deployment**: Show mode URLs must exist before posting
- **Automated**: No manual intervention after marking items
- **Idempotent**: Script checks `bluesky_posted_at` to avoid duplicate posts
- **Error handling**: Failed posts leave items marked for retry

**Alternatives Considered**:
- **Pre-deployment**: URLs don't exist yet; can't include canonical links
- **Manual script**: Defeats automation goal; error-prone
- **Webhook from hosting**: Not all hosts support post-deployment webhooks; adds complexity
- **Separate service**: Over-engineering for single-user system

---

### Q5: Link Strategy for Different Item Types

**Question**: Should posted links point to canonical URLs (my site) or original sources (for pins)?

**Decision**: **Type-based strategy** (per spec requirements)

**Rules**:
- **Creative work** (my videos, images, posts, notes): Canonical URL → `https://mattfisher.io/items/[id]`
- **Pins** (bookmarks of external content): Original source URL → item's `url` field
- **Override**: Allow manual override via `bluesky_link_override` field

**Implementation**:
```javascript
function getPostLink(item) {
  // Manual override takes precedence
  if (item.bluesky_link_override) {
    return item.bluesky_link_override;
  }

  // Pins use original source URL
  if (item.type === 'pin') {
    return item.url;
  }

  // Creative work uses canonical Show mode URL
  return `https://mattfisher.io/items/${item.id}`;
}
```

**Rationale**:
- **Attribution**: Pins credit original creator by linking to source
- **Promotion**: Creative work drives traffic to my site
- **Flexibility**: Override allows exceptions (e.g., pin I want to link to my commentary)

**Alternatives Considered**:
- **Always canonical**: Doesn't credit original creators for pins
- **Always source**: Doesn't promote my own work effectively
- **User chooses per item**: Too much configuration burden; defaults should be smart

---

### Q6: Bluesky Post Text Templating

**Question**: How should post text be generated from item metadata?

**Decision**: **Template strings with variable substitution**

**Default Templates** (user-configurable):
- **Creative work**: `{title} {url}`
- **Pins**: `{title} via {url}`
- **With description**: `{title}\n\n{description}\n\n{url}`

**Variables**:
- `{title}`: Item title
- `{description}`: Item description (truncated if needed)
- `{url}`: Link (canonical or source per Q5)
- `{tags}`: Space-separated hashtags from item tags

**Character Limit**: Bluesky max = 300 characters

**Truncation Strategy**:
```javascript
function buildPostText(item, template) {
  let text = template
    .replace('{title}', item.title)
    .replace('{description}', item.description || '')
    .replace('{url}', getPostLink(item))
    .replace('{tags}', item.tags.join(' '));

  // Ensure URL always fits (reserve 50 chars for link + space)
  const MAX_LENGTH = 300;
  const URL_RESERVE = 50;

  if (text.length > MAX_LENGTH) {
    const availableLength = MAX_LENGTH - URL_RESERVE - 3; // -3 for "..."
    text = text.substring(0, availableLength) + '...' + ' ' + getPostLink(item);
  }

  return text;
}
```

**Alternatives Considered**:
- **Fixed format**: Not flexible enough for different item types
- **Rich text editor**: Over-engineering; templates are simpler
- **AI-generated text**: Adds dependency, latency, cost

---

## Summary of Decisions

| Research Question | Decision | Rationale |
|------------------|----------|-----------|
| Canonical URL structure | `/items/[item-id]` | Collection-independent, clean, shareable (per spec 012) |
| Bluesky authentication | App passwords | Single-user, simpler than OAuth, Bluesky-recommended |
| Open Graph generation | VitePress transformHead hook | Build-time, native, per-page customization |
| Post-deployment automation | Node.js script in CI/CD | Post-deployment ensures URLs exist, automated, idempotent |
| Link strategy | Type-based (canonical for work, source for pins) | Attribution for pins, promotion for own work |
| Post text templating | Template strings with variables | Flexible, user-configurable, character limit handling |

**Next**: Phase 1 (Data Model & Contracts)
