# Session Handoff — 2026-09-25

**Purpose of this file**: bring a future session (human or Claude) up to
speed on the mattfisher.io architecture rethink, without re-reading the full
chat. Ends with a concrete agenda for the next session: an in-depth review
of `.specify/specs/` to untangle the shared specs.

## The core decision: two apps, not one

mattfisher.io is being split into:
- **The workspace** — local, private, never ships. Capture, triage, curation.
- **The public site** — static build, visitor-facing, no admin surface.

They don't overlap at runtime (no dev-server-plus-build-mode toggle); the
only connection is a **public export** the workspace produces and the site
builds from. Full reasoning: `/ARCHITECTURE-SPLIT-PROPOSAL.md` (repo root).

Governing documents (new, replacing the old single constitution):
- `.specify/memory/constitution-workspace.md`
- `.specify/memory/constitution-public-site.md`
- `.specify/memory/constitution.md` — kept, now marked superseded at the top,
  historical record of the original single-app "Idea-Space Explorer" vision

## How we got here (brownfield findings, worth remembering)

- Git history shows a real reset: branch `spec-kit`'s earliest commit is
  `init` (author date Feb 2025) but sits recent in the log, meaning history
  was reset/squashed at some point. `archive/vitepress/` holds a complete
  earlier implementation (own theme, own Pinterest components) — a fossil of
  a prior rewrite.
- Many `*-COMPLETE.md` status docs were generated and later deleted across
  the commit history — a pattern of declaring "done" repeatedly without it
  sticking. This is likely why the project felt hard to trace.
- **Correction made mid-session**: "thumbnail generation" was assumed to be
  local image processing; it's actually just fetching a URL (OpenGraph /
  platform CDN patterns) and storing the string. No derived media files
  exist. The genuine "SQLite as rebuildable index" example is `items_fts`
  (full-text search), not thumbnails.
- **Correction made mid-session**: Eagle (media library) and pins (bookmarked
  URLs) are different objects and were wrongly conflated. Live DB check:
  699 pins, only 10 public; ~500 from a Spotify sync, 100 Vimeo, 50 YouTube,
  and a real backlog of ~35-40 individually bookmarked art/design links.
  `UntaggedItemsModal.vue` already implements the "bulk-process a backlog"
  pattern the workspace constitution now argues against.
- Live schema (`data/mattfisher.db`): just `items`, `collections`,
  `collection_positions`, `items_fts`. Simpler than assumed — no derived-media
  tables, no job-tracking tables.

## Workspace direction (see constitution-workspace.md for full principles)

Capture (unowned, multi-source) → **triage** (finding requires no assessment;
assessment happens inside a purpose; no visible backlog) → **canvas**
(manual spatial arrangement — `collection_positions` IS the relationship
mechanism, satisfying the original constitution's "relationships between
pins" without a graph table) → **publish** (explicit export step).

Reuse-first stance (from the build-vs-reuse reassessment): don't build a
bespoke media library. Try reconfiguring Eagle around the finding/assessing
principles first. Don't assume a Mac app is needed — the friction was the
dev-server ritual, not the shell technology; a folder-watcher-plus-browser-
page is a cheaper test than Tauri/Swift before committing to either.

Editorial content: files (Obsidian) are truth for authored text; SQLite
holds only derived/rebuildable state (search index, sync provenance,
thumbnail URLs, capture-pipeline state).

## Public site direction (see constitution-public-site.md)

Static build, reads only the public export (+ the `f_` repo directly for the
walkthrough — see below). No live DB connection, no admin code, no
visibility logic (the export already filtered). Content model: items,
collections, walkthrough stops. VitePress vs. Astro/Eleventy still open.

## The `f_` walkthrough (separate repo, cross-referenced)

Filed at `/Users/matt/Github/f_/ideas/walkthrough_and_capture.md` (index
entry in `f_/ideas/INDEX.md`). A public, authored walkthrough of the `f_`
Max/MSP module library, as the first real content for the new public site.
Decided: recording clips is in scope; clip inputs are a per-clip mix of
standard test signals and real footage, chosen by pedagogical need.
Everything else (capture manifest, two media tiers, spine ordering) is
proposed, not built. Open technical unknown: the existing OSC test benches
capture single frames, not video — a capture-path spike is the natural next
step whenever that thread gets picked back up.

## Specs reorganized: `.specify/specs/{workspace,public-site,shared}/`

17 specs sorted by which app they belong to. This is the prep step for the
**next session's actual task**: reviewing the `shared/` bucket in depth to
resolve real architectural tangles, not just filing.

**`workspace/`** (5) — self-contained, Create-mode-only:
002-social-bookmark-sync, 003-external-media-strategy, 004-nas-media-workflow,
014-data-portability, 015-tag-management

**`public-site/`** (2) — self-contained, visitor-facing:
006-new-media-styling, 016-item-detail-pages

**`shared/`** (10) — touch both apps, the tangled part:
001-idea-space-explorer, 005-microblog-chronological-view,
007-collection-visibility-model, 008-item-sharing-and-blueksy-posting,
009-artist-support-links, 010-multi-type-creative-work, 011-notes,
012-workbook-view, 013-collection-based-navigation,
017-sections-and-view-modes

## Next session: agenda for the deep spec review

Go shared-first, in this order, since each decision constrains the next:

1. **010** (items schema) — the substrate. Does it need to change under the
   split at all?
2. **007** (collection visibility) — currently does `public = 1` filtering
   in data loaders; this should become the logic the export step performs.
   **014** (data-portability, in workspace/) is already close to the export
   mechanism needed here — re-scope it from "full backup/restore" to
   "produce the public site's input," rather than building export fresh.
3. **001 / 012 / 017** (canvas, workbook, view-switching) — **the open
   question flagged this session and not yet resolved**: spec 007 says the
   spatial explorer renders in *both* dev and production for public
   collections. Does the public site get its own read-only canvas
   component, or does it share code with the workspace's canvas? This
   contradicts the clean split assumed elsewhere and needs a real answer.
4. **005 / 011** (Log, Notes) — same Create/Show split pattern as the
   canvas, smaller stakes; good warm-up before tackling #3.
5. **008 / 009 / 013** (sharing, support links, nav) — depend on how #2
   resolves.
6. Then review `workspace/` and `public-site/` specs on their own; they're
   more self-contained now that they're isolated.

**Also flagged, needs a decision during that review**: spec 015
(Tag Management — bulk ops, Untagged Items modal) directly conflicts with
`constitution-workspace.md` Principles II-IV (no visible backlog, assessment
only inside a purpose). Worth deciding whether to revise or retire it.

## Open questions carried forward (unresolved, not just deferred)

- Workspace shell: native / Tauri / launcher-plus-browser
- Pins: distinct from media-library thinking; not yet designed
- Editorial state for vault notes: frontmatter vs. database
- Public site generator: VitePress vs. Astro/Eleventy
- Export format: reuse spec 014's shape or define leaner
- **New, biggest**: canvas — shared code or separate implementations across
  the two apps (see agenda item 3 above)
- Scope audit of the multi-platform sync pipeline (which platforms earn
  their keep)
