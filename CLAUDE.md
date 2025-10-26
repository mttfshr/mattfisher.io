# mattfisher.io Development Guidelines

Auto-generated from all feature plans. Last updated: 2025-10-25

## Active Technologies
- JavaScript (ES2020+) / Vue 3 Composition API + VitePress 1.6+, Vue 3, SQLite (better-sqlite3), Konva.js (canvas rendering), vue-konva (Vue integration) (001-idea-space-explorer)
- JavaScript (ES2020+) / Node.js 18+ + simple-oauth2 (OAuth flows), googleapis (YouTube), @vimeo/vimeo, spotify-web-api-node, cheerio (HTML bookmark parsing), Express (OAuth callback server) (002-social-bookmark-sync)
- SQLite (extends items table with source fields), Encrypted JSON files (~/.mattfisher/*.json.enc) for OAuth tokens using Node.js crypto (AES-256-GCM) (002-social-bookmark-sync)
- SQLite `collections` table + existing `items` table (from spec 001) (007-collection-visibility-model)
- JavaScript (ES2020+) / Node.js 18+ + VitePress 1.6+, @atproto/api (Bluesky SDK), Open Graph meta tag generation (008-item-sharing-and-bluesky-posting)
- SQLite (extends items table: bluesky_marked, bluesky_posted_at, bluesky_post_text) (008-item-sharing-and-bluesky-posting)

## Project Structure
```
src/
tests/
```

## Commands
npm test && npm run lint

## Code Style
JavaScript (ES2020+) / Vue 3 Composition API: Follow standard conventions

## Recent Changes
- 008-item-sharing-and-bluesky-posting: Added JavaScript (ES2020+) / Node.js 18+ + VitePress 1.6+, @atproto/api (Bluesky SDK), Open Graph meta tag generation
- 007-collection-visibility-model: Added JavaScript (ES2020+) / Vue 3 Composition API + VitePress 1.6+, Vue 3, SQLite (better-sqlite3)
- 002-social-bookmark-sync: Added JavaScript (ES2020+) / Node.js 18+ + simple-oauth2 (OAuth flows), googleapis (YouTube), @vimeo/vimeo, spotify-web-api-node, cheerio (HTML bookmark parsing), Express (OAuth callback server)

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
