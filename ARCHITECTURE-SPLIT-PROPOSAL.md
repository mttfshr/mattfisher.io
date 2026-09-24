# Architecture Split Proposal: Workspace vs. Public Site

**Status**: Proposed — discussion only, not an ADR, nothing decided or built
**Date**: 2026-09-24
**Related**: ADR-002 (static-only), ADR-003 (local-only private features),
ADR-007 (foundation), ADR-011 (loader visibility), ADR-012 (sections and view
modes), spec 014 (data portability, not re-read for this note)
**Related note in the f_ repo**: `f_/ideas/walkthrough_and_capture.md`

If adopted, this becomes ADR-013 and would need reconciling with the
Create/Show-mode-in-one-codebase pattern (`SYSTEM-ARCHITECTURE.md`, Pattern 5).

---

## Problem

One codebase serves two very different jobs:

- **Workspace (Create mode):** local CRUD, sync from six platforms, tag and
  collection management, Konva spatial canvas, admin UI.
- **Public site (Show mode):** a read-only static build of public items.

They are separated only by `import.meta.env.DEV` overlays and build-time
`WHERE public = 1` filtering. Consequences observed 2026-09-24 (from a skim of
`package.json`, `SYSTEM-ARCHITECTURE.md`, the VitePress config/theme, one data
loader, and the file tree; individual components not read):

- ~90 Vue components, every public-facing one built to also serve the admin
  workspace.
- One `package.json` carrying site dependencies (VitePress, Vue, Konva,
  PhotoSwipe, Howler) alongside pipeline dependencies (puppeteer, googleapis,
  Vimeo/Spotify SDKs, Playwright).
- Scope from 17 specs; `SYSTEM-ARCHITECTURE.md` describes a product-sized system.
- A new goal the current shape doesn't serve: a public walkthrough of the `f_`
  work. The Folio view (ADR-012; still implemented as `WorkbookViewer`, the
  pre-rename name) is a slideshow over peer items sorted reverse-chronologically.
  A walkthrough needs an authored, ordered, explanatory sequence.

## What stays true

Nothing in ADR-002 or ADR-003 changes: production is static, private features
are local-only, single user. The data model (items table, JSON `data`,
tag-query collections) is the durable layer and is kept. This proposal changes
**packaging**, not principles.

## Proposal

Two artifacts with one narrow interface between them.

**1. Workspace (local, never deployed).** Sync scripts, SQLite, migrations,
vault-to-db, dev-api, admin UI, spatial canvas, tag/collection management, and
their tests. Framework choice barely matters because nothing ships; Vue can
stay. Pipeline-only dependencies live here.

**2. Public site (static).** Reads a **public export** and emits static
files. Markdown content, design tokens in CSS, and a small set of custom
elements for the interactive parts. No database access, no admin code. Whether
this uses VitePress, another static generator, or a plain build step is an open
choice (see below).

**3. The interface: the public export.** The workspace produces a
human-readable export of public items only (JSON and/or markdown plus a media
manifest). This is the single place `public = 1` is enforced, instead of every
loader and component. The site cannot leak what it never receives. This
overlaps with spec 014 (data portability) and may reuse its format.

**4. A second content source.** Walkthrough content (`f_` docs, module
inventory, clips) is read directly from the `f_` repo at build time, not routed
through the SQLite items DB.

## Temporal separation (added 2026-09-24)

The two apps don't need to overlap in time. The workspace only ever runs under
a dev server; the public site only ever exists as a built artifact. They are
two apps, not one app in two modes. That makes the interface a **file handoff,
not a runtime boundary**, and simplifies several things:

- **The workspace never needs a production build.** No static generation,
  SSR-safe code, or build hooks (e.g. the `buildEnd` collection summary in
  `config.mts`). It currently borrows VitePress as an app shell, and the
  `dev-api` middleware plugin is what that costs. A plain Vite + Vue app with a
  small local API would fit better. Not evaluated.
- **The export is a real, inspectable artifact.** The public site can only
  get data from files, so they can be human-readable and diffable, in line with
  ADR-006's JSON exports for version control.
- **Publishing gets an explicit step,** and that step is where checks belong:
  nothing private in the export, no missing media, no broken collection queries.
- **Create/Show mode disappears from the public code.** No `isCreateMode`, no
  `import.meta.env.DEV` branches; the public site doesn't know a workspace exists.
- **VitePress is an open choice again** for the public site, since it is no
  longer carrying admin duties.

**Preview:** seeing public pages while editing doesn't require embedding them
in the workspace. The public site runs its own dev server against the export,
and the workspace regenerates the export when something changes. Preview is a
separate window, not shared code.

## Workspace direction (evolving, not decided; added 2026-09-24)

**Ideal:** the workspace is a macOS app. The driver is friction, not
technology: starting a dev server and working inside what feels like a web
project makes studio work feel like app development. The goal is for it to
open like a tool. That means nothing to start (watchers and syncs run inside
the app), no web-project chrome or URL bar, data kept apart from code (e.g. a
library folder, not `data/mattfisher.db` inside the repo), and publishing as
one action rather than a terminal step.

**Layer the workspace** so the shell stays swappable:
- **Core:** SQLite, sync scripts, migrations, the public-export step. Headless,
  runnable on its own (CLI or local service).
- **Shell/UI:** browsing, tagging, collections, editing, and possibly the
  spatial canvas.

**Shell options (not chosen):** native Swift/SwiftUI (best macOS integration:
Keychain, Finder, Quick Look, file events; the Vue components and Konva canvas
don't carry over); Tauri (existing Vue/Konva carries over into a real `.app`);
Electron (heavier, no advantage for a macOS-only target). A cheap experiment
before choosing: a double-clickable launcher that starts everything and opens
a chromeless window. If that alone makes the workspace feel like a tool, the
friction was the ritual, and the shell can be picked on its merits.

**Shape of the app: GTD + CMS, not a canvas.** Uncertain, but current
thinking is that the workspace is more a content pipeline than a canvas app:
capture → clarify (type, tags, public/private) → organize (collections, notes,
walkthrough sequences) → review (untagged, unfinished, stale) → publish. The
front door is an inbox and review queue; the spatial canvas becomes one view
among several. Pieces of every stage appear to exist already (from file
names, components not read): `data/inbox`, `import-inbox.js`,
`bookmarklet.html`, `QuickPinCreator`, `UntaggedItemsModal`, `TagManager`,
`CollectionManager`, the public flag. Demoting the canvas also removes the
main cost of going native.

**Capture is not owned by the workspace.** Obsidian is where writing happens,
but not necessarily a single inbox; capture sources are still evolving
(vault, platform syncs, bookmarklet, inbox folder). Design principle: the
workspace owns what happens after capture. The items table is the stable
meeting point; each source is an adapter that normalizes into it, so new
capture habits don't require rethinking the workspace. Implication: record
provenance on every item (the architecture doc already sketches source and
source ID in `items.data` for synced items), and treat Obsidian as a one-way
writing surface so the workspace stays a curation and publishing tool, not
another editor.

## Public site component approach (tentative)

Small framework-agnostic custom elements (media stage, stop navigator, module
card) using light DOM by default, with Lit only if templating pain shows up
across a few components. A possible side effect: the Vue workspace could reuse
the same elements for its own item views, so display renderers (video, image,
sound) aren't written twice. Optional; page preview itself stays a separate
window (see above), not shared code.

This is not a rewrite for its own sake. Vue 3 and VitePress 1.x are stable, so
the framework-churn concern is not currently biting; the driver is the
workspace/public split, and the component approach follows from it.

## Incremental path

1. Define the export format and write the public-export script (workspace side).
2. Build the walkthrough as the first page type in the new public site,
   fed by the `f_` repo.
3. Decide whether existing public sections (Folio, Log, Notes) migrate or the
   current Show mode stays until superseded.
4. Strip Show-mode paths and `DEV` overlays out of the workspace once nothing
   depends on them.

Start as separate folders in this repo; split into two repos only if it earns it.

## Open questions

- **Is the spatial canvas a public feature, or only how you organize things
  privately?** Decides how much of the current component tree the public site
  carries. If Create-only, Konva and most of `components/spatial/` stay in the
  workspace.
- **Scope audit.** Which of the 17 specs serve the public site? Candidates for
  the public side: items display, log, notes, collections (read-only), sharing
  metadata. Candidates for the workspace only: bookmark sync, tag management,
  spatial canvas, NAS media workflow.
- **Static generator and workspace shell.** Public site: keep VitePress
  (Vue-coupled data loaders and layouts would need rethinking) or move to
  something framework-neutral. Workspace: stay on VitePress-as-shell, or move
  to plain Vite + Vue with a small local API (see Temporal separation). Neither
  evaluated.
- **Export format.** Reuse spec 014's, or define a leaner public-only one?
  Markdown-per-item vs. JSON bundle.
- **Editorial state: frontmatter or database?** For vault notes, do tags and
  the public flag live in the note's frontmatter (settable from Obsidian,
  portable files) or in the workspace database (vault stays free of
  publishing concerns)? Not checked which way `scripts/vault-to-db.js`
  leans today. Affects the export format and how much the workspace is a
  viewer vs. an editor.
- **Shell.** Native Swift, Tauri, or launcher-first (see Workspace
  direction). Depends partly on whether the canvas stays and how central it is.
- **Data location.** Move the database and media manifests out of the code
  repo into a library folder? Needed for the "opens like a tool" goal.
- **Migration.** Does the existing Show mode get ported, or run in parallel
  until the new site supersedes it?
- **Media.** Reference clips for the walkthrough may be self-hosted static
  files rather than Vimeo/R2; affects the media manifest in the export
  (see the f_ note and spec 003).

## Risks

- Two build targets to keep working instead of one.
- Duplicated display logic if the shared-custom-elements idea doesn't hold up
  in the Vue workspace (untested).
- Migration cost for existing public pages if they are ported rather than left.
- Doing the split before the scope audit could carry dead weight across.
