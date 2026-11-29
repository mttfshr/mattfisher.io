# mattfisher.io Workspace Constitution

**Version**: 1.0.0 | **Ratified**: 2026-09-25
**Supersedes** (for the workspace only): `constitution.md` v1.1.0

Companion document: [`constitution-public-site.md`](./constitution-public-site.md).
See `ARCHITECTURE-SPLIT-PROPOSAL.md` for the full reasoning.

## What the workspace is

A local, private tool for capturing, triaging, and curating raw material —
media, bookmarks, notes — into intentional collections and published work.
It never ships. It is the "Create" side of the original constitution's
Create/Show split, now a separate app rather than a mode.

It carries forward the original vision's real core (manual, spatial curation;
relationships expressed through arrangement, not typed graph edges) and adds
the stage that vision never had: capture and triage for large volumes of raw
material without turning into a second job.

## Core Principles

### I. Capture Is Not Owned

The workspace doesn't dictate where capture happens. Sources evolve (vault,
platform syncs, bookmarklet, inbox folder, `f_` captures) and each is an
adapter normalizing into one items store. Obsidian remains the writing
surface; the workspace never becomes a second editor for prose. New capture
habits must never require rearchitecting the workspace.

### II. Finding Requires No Assessment

Ingest is silent and automatic (metadata, dates, source, provenance —
whatever can be captured without asking, is). Retrieval — browsing,
searching, filtering by what's already known — must never force a judgment
about an item first. Chronological and provenance-based browsing are always
available with zero setup cost.

### III. Assessment Happens Inside a Purpose

Judging what an item is, whether it's good, or where it belongs is real
cognitive work, and it's only answerable relative to a use: a collection,
a walkthrough, a piece being written. Tagging or organizing an item with no
present purpose is deferred, not forced. A collection is the record of a
decision actually made, not a container to fill in advance.

### IV. The Backlog Is Invisible

No unread counts, no "N untagged" badges, no inbox-zero framing anywhere in
the UI. Unprocessed is the default, permanent state of most items, not a
debt. Review, when it happens, is scoped to a project ("is this collection
ready to publish?"), never to the whole library.

### V. The Canvas Is Where Relationships Live (from original Principle II & V)

Manual, spatial arrangement — not algorithmic clustering, tagging engines,
or graph structures — is how items become related to each other.
`collection_positions` (x, y, z-index, scale per item per collection) is the
relationship mechanism: proximity and arrangement inside a collection *is*
the relationship, exactly per the original constitution's spatial metaphor.
No auto-clustering, no suggested relationships, no algorithmic organization.
Placing an item into a collection is both curation and relating it, at once.

### VI. Publishing Is a Deliberate, Inspectable Step

Turning workspace state into public content happens through an explicit
export step, not a build-time filter buried in loaders. The export is the
one place visibility rules are enforced, and it should be a real,
human-readable artifact (JSON/markdown), not a live database connection.
Nothing is public by default or by accident.

### VII. Authored Content Lives in Files; Derived State Lives in the Database

Notes, post text, and anything Matt writes are files (Obsidian), read
directly — no CMS layer duplicating an editor that already exists and
already works. SQLite holds only what's rebuildable from files and media:
search indexes, sync/provenance metadata, thumbnail URLs, capture-pipeline
state. If the database were deleted, only convenience would be lost, never
authored content.

### VIII. Minimal Viable Complexity (carried from original Principle VI)

Every feature is evaluated for complexity cost before being added. Prefer
reconfiguring or adopting existing tools (see the build-vs-reuse
reassessment in `ARCHITECTURE-SPLIT-PROPOSAL.md`) over building bespoke
software, unless the need is genuinely specific to this project (e.g. the
`f_` capture pipeline).

## Scope Boundaries

### What the workspace IS

- Capture from many sources into one items store, with provenance
- Silent, automatic metadata at ingest (no required tagging)
- Browsing and search over what's already known (date, source, type)
- A spatial canvas for arranging items into collections (relationships by
  proximity)
- A media library covering the gap Obsidian doesn't cover (files, not prose)
- An explicit publish/export step producing the public site's input
- Headless-first: the database, sync scripts, and export logic should run
  without any UI, so the shell (whatever it becomes) is swappable

### What the workspace is NOT (open questions, not yet ruled out)

- **Not necessarily a Mac app.** Native/Tauri/launcher-plus-browser are all
  still open; the requirement is "opens like a tool," not any specific shell.
- **Not necessarily its own media-browsing UI.** Try reconfiguring an
  existing DAM (Eagle, Kyno) around Principles II–IV before building one.
- **Not a bookmark manager in the Eagle sense.** Pins (bookmarked URLs) are a
  distinct object from local media files; whatever handles one may not fit
  the other. Not yet decided how pins specifically should work.
- **Not a second writing surface.** Prose stays in Obsidian.

### Carried forward from the original constitution, unchanged

- No automated/algorithmic organization (original Principle II)
- No social/collaboration features
- No specialized creative tool replacement (video editing, DAW, etc.) —
  a media *library* (browsing, tagging-on-use, publishing) is not the same
  as a media *production* tool, and stays in scope; production tools stay out

## Status

This is a working constitution, not a finished one. Several open questions
from `ARCHITECTURE-SPLIT-PROPOSAL.md` remain genuinely undecided and this
document doesn't resolve them: the shell (native/Tauri/launcher), editorial
state for vault notes (frontmatter vs. database), whether pins get folded
into the same media-library thinking or handled separately, and the scope
audit of the multi-platform sync pipeline. Amend this document as those
resolve — don't let it go stale the way `constitution.md` did.

**Provenance**: synthesized 2026-09-25 from a chat discussion covering the
architecture split, the Eagle/media-library reassessment, the
finding-vs-assessing principle, the build-vs-reuse audit, and a brownfield
review of the existing codebase (schema, specs, git history) against the
original `constitution.md`.
