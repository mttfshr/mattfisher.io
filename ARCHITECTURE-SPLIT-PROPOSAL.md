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
walkthrough sequences) → review (untagged, unfinished, stale) → publish.
(Revised below: the inbox/review-queue front door is dropped in favor of
per-project review and no visible backlog; see "Workspace as media library".)
The spatial canvas becomes one view among several. Pieces of every stage appear to exist already (from file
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

## Workspace as media library: design principles (evolving; added 2026-09-24)

**Job of the workspace, refined:** Obsidian is intuitive for writing but hard
to wrangle for media, so the workspace is not a second editor. It is a
**media library with a publishing pipeline** (closer to Lightroom or Eagle
than a CMS). It has to help with getting media in, finding it later, and
connecting it to writing. This refines the GTD + CMS framing above, and
revises its "front door is an inbox and review queue" idea (see below).

**Lesson from Eagle:** a heavily set-up Eagle library became overwhelming. The
diagnosis: backlog as pressure, and conflating *finding* with *assessing*.

- **Finding** = locating something you already know you want. Needs no
  judgment about the item.
- **Assessing** = deciding what it is, whether it's good, where it belongs.
  Real cognitive effort, and only answerable relative to a purpose.

Tagging and foldering try to make future finding easier but force assessment
now, without a purpose, which turns the library into a second job.

**Principles**
1. **Finding never requires assessment.** Ingest is silent and automatic.
   Retrieval works over what the system knows without asking: date, type,
   source, provenance, filename, dimensions, duration. Chronological browsing
   is retrieval on the one axis needing no judgment. Content-based search (by
   what's visible in a frame) might reduce the need for tags; feasibility
   on-device not checked.
2. **Assessing happens inside a purpose.** Judgment is attached to a use
   (chosen for this walkthrough stop, illustrating this note, in this
   collection), not to the file in the abstract. Organization falls out of use;
   a collection records a decision actually made.
3. **The backlog is invisible.** No unread counts, no "N unprocessed" badge, no
   inbox-zero goal. Unprocessed is the normal state of most of the library.
4. **Review is per-project,** e.g. "is this stop ready to publish?", not a
   whole-library inbox.
5. **Metadata you never type.** Automatic at ingest. For `f_` captures, module
   and preset come from the capture manifest.

**Architecture implications** (proposed)
- Media lives in a library outside the Obsidian vault (local folder or NAS),
  not in iCloud alongside notes. Same reason the SQLite file shouldn't sit in
  an iCloud-synced folder.
- Each file gets a stable ID. Notes reference media by ID; the reference
  resolves at publish time, decoupling writing from storage and hosting.
- The core is a media pipeline: ingest, derivatives (thumbnails, poster frames,
  transcodes), metadata extraction, upload (R2/Vimeo). Headless, in the
  background agent. Specs 003 and 004 and the R2 upload scripts appear related
  (not read).
- `f_` capture clips enter the same library as media items with provenance;
  the walkthrough and the workspace share this component.
- Native browsing (Quick Look, AVFoundation scrubbing, Finder drag-and-drop,
  thumbnail caches) is where a Mac app pays off most, which favors native or
  Tauri over a web-app-in-Dock; the canvas is the least important piece.
- Existing tag manager and untagged-items screens may belong to the opposite
  philosophy; behavior not checked.

**Open:** embeds of externally stored media won't preview in Obsidian by
default. Options (local proxy thumbnails, a small plugin, placeholders while
writing) untested.

## Build vs. reuse reassessment (added 2026-09-24)

Prompted by asking, ignoring sunk cost: if starting today, would we build
this the same way? Per piece, honestly:

**Public site — mostly earned.** Content + build step emitting static HTML is
a proven pattern; the actually-custom part is the content model (items,
collections, walkthrough stop sequence), not the plumbing. Reconsider
VitePress specifically, though: it pulls in Vue for a job that could be plain
templates. Astro or Eleventy fit a content-first site without dragging a
component framework into markdown-rendering decisions.

**Database-backed content model — questionable.** SQLite as source of truth
for notes/collections is a choice made less readily today. **Correction
(2026-09-25):** the first draft of this pointed at git-based headless CMSs
(Keystatic, Tina, Decap) as the alternative — that was a reach for a familiar
pattern that doesn't fit here. Those products solve "a non-technical editor
needs a web UI to edit files without touching git." Obsidian already is the
editing UI, and Matt is comfortable with files and git directly, so a CMS
product would be a second editing surface with no gap to fill. The actual,
narrower claim: **files as source of truth, read directly by the site
generator's data layer** (VitePress's data loaders — `items.data.js` already
does this for synced items — extended to read frontmatter from markdown
directly), **instead of** SQLite as truth with a sync-to-database step. No CMS
layer in between either way. This is the same files-as-truth-vs-SQLite fork
flagged as open above; leaning toward files now removes a lot of custom
sync-to-database code and gets version control as the audit trail for free.

**Media library / browsing UI — not earned yet.** The core suspicion: Eagle's
problem was a workflow one (heavy tagging setup → felt like debt), not a
software gap. **Concrete next step, before building anything:** reconfigure
Eagle (or try it fresh) using only the finding/assessing principles above —
automatic metadata, no upfront tagging, folders as dated dumping grounds. If
that removes the overwhelm, no library software needs building. If it still
doesn't fit, purpose-built options exist before a bespoke app: **Kyno**
(macOS, video-first DAM, browsing/scrubbing without full tagging discipline)
or **Apple Photos** (automatic metadata, on-device content search for
photo/video, but no Max-patch or sound-file support and no way to hold `f_`
provenance). The honest gap, if any off-the-shelf tool is adopted: a thin
metadata layer mapping "this clip came from this module/preset" onto files
living in that tool — much smaller than a bespoke library app.

**Mac app shell — not earned.** Most of the pull toward native was the canvas
and inbox metaphors, both dropped above. What's left (quiet browser + publish
button) doesn't need a native shell. A folder watcher + a generated local HTML
page (regenerated on ingest, opened in a browser) satisfies "opens like a
tool" with no app-packaging work; a menu-bar script or a Raycast command can
be the whole publish ritual. Reach for Tauri/Swift only if browsing media in a
plain browser feels wrong in practice — cheap to test.

**Multi-platform sync pipeline — unclear, folded into the scope audit.** Not
reassessed against this frame yet. Each synced platform (YouTube, Vimeo,
Spotify, Pinterest, GitHub) is maintenance burden unrelated to the walkthrough
or the media-library problem; candidate to prune in the scope audit
(see Open questions) — keep what's actually published from, drop the rest.

**`f_` capture pipeline — fully earned.** Nothing off the shelf drives Max
over OSC and records what a specific module does with a specific preset. The
one piece unambiguously worth building, because the need is genuinely
project-specific.

**Net effect:** the honest version of this project is smaller than what
preceded this reassessment — adopt an existing DAM rather than build one,
adopt a git-based CMS rather than a database, keep a static site generator but
a lighter one, reduce "workspace app" to scripts + a generated page. The
capture pipeline and the glue connecting an off-the-shelf library to the
content/export are the real remaining software project.

**Immediate next step:** try reconfiguring Eagle (or a fresh Eagle library)
around the finding/assessing principles, before any further building on the
workspace side.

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
