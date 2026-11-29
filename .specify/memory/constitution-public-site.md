# mattfisher.io Public Site Constitution

**Version**: 1.0.0 | **Ratified**: 2026-09-25
**Supersedes** (for the public site only): `constitution.md` v1.1.0

Companion document: [`constitution-workspace.md`](./constitution-workspace.md).
See `ARCHITECTURE-SPLIT-PROPOSAL.md` for the full reasoning.

## What the public site is

A static, published artifact: what visitors see at mattfisher.io. It is
built from a public export produced by the workspace and from the `f_`
repo's own content (for the walkthrough). It never runs the workspace's
code, never touches the live database, and never has an admin surface.

## Core Principles

### I. Static Output Only (carried from original Principle: static deployment)

Production is a static build. No server-side logic, no database connection,
no authentication. Anything that requires "Create mode" belongs in the
workspace, not here.

### II. The Export Is the Only Input

The site reads from a public export (human-readable, versionable) and from
the `f_` repo's markdown/inventory directly — never from the workspace's
live SQLite database. This is the one narrow interface between the two apps.
The site cannot leak what it never receives.

### III. Public/Private Is Enforced Upstream, Not Here

The site has no concept of "private" content because private content never
reaches it. There is no `public` flag to check, no visibility logic to get
wrong, because the export already filtered.

### IV. Content Model: Items, Collections, Stops

Three shapes of content: individual items (video, image, sound, note, log,
post), collections (curated groupings, including spatial "folio" views), and
walkthrough stops (authored, ordered sequences with a spine — currently
planned for `f_`, extensible to other bodies of work). A walkthrough's order
carries meaning; a collection's does not (see the Folio/Workbook distinction
in ADR-012).

### V. Portability First (carried from original Principle I, narrowed)

The public export itself must be human-readable and reconstructable — this
is now a property of the export contract between the two apps, not just an
end-user-facing feature. Whether the site *also* offers visitor-facing
export is a separate, undecided product question.

## Scope Boundaries

### What the public site IS

- A static build (VitePress or otherwise — open, see
  `ARCHITECTURE-SPLIT-PROPOSAL.md`) of public items, collections, and the
  `f_` walkthrough
- Read-only, for visitors
- Deployable anywhere that serves static files

### What the public site is NOT

- Not an editor. No admin UI, no forms, no write path of any kind.
- Not a database client. No live queries; build-time reads of the export only.
- Not aware of the workspace's existence beyond the export contract.
- Not (yet decided) necessarily VitePress — open per the build-vs-reuse
  reassessment; Astro/Eleventy remain candidates if the Vue coupling in
  VitePress's data loaders is judged not worth it.

## Status

**Provenance**: synthesized 2026-09-25 from the same chat discussion as
`constitution-workspace.md`. Open questions carried over from
`ARCHITECTURE-SPLIT-PROPOSAL.md`: static generator choice, export format,
whether existing public sections (Folio, Log, Notes) migrate or run in
parallel with the new site during transition, and hosting for `f_`
walkthrough media (self-hosted clips vs. Vimeo).
