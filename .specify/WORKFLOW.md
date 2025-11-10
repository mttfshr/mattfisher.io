# SpecKit Workflow Guide

## Branch Strategy

This project uses a **single working branch** approach:

### `spec-kit` Branch - Design and Implementation Hub
**Purpose**: Central workspace for all design, planning, specification, and implementation work

**Contains**:
- All feature specifications (`/specs/`)
- Architecture Decision Records (`/.specify/adrs/`)
- Planning documents and design artifacts
- SpecKit infrastructure (`/.specify/scripts/`, `/.specify/templates/`)
- Project constitution and design principles (`/.specify/memory/`)
- Working application code
- Dependencies and configuration

**When to use**:
- Creating new feature specifications
- Running clarification sessions
- Writing ADRs for design decisions
- Planning implementation approaches
- Implementing features
- All development work

**Why this works**:
- All context is visible at once
- Easy cross-referencing between specs
- ADRs and design docs inform all features
- No branch-switching ever needed
- Maintains design coherence across the project
- Simpler workflow with fewer merge conflicts

### `main` Branch - Production Deployments (Optional)
**Purpose**: Stable, deployable releases

**Note**: This branch is optional and only used if you need to maintain stable production releases separate from active development. Most projects can work entirely on `spec-kit`.

## Typical Workflows

### Creating and Implementing a New Feature

```bash
# 1. Ensure you're on spec-kit (you should always be here)
git checkout spec-kit

# 2. Create spec using SpecKit commands
/speckit.specify "feature description"

# 3. Clarify and refine
/speckit.clarify
/speckit.plan

# 4. Commit completed spec
git add specs/XXX-feature-name/
git commit -m "docs: add specification for XXX"

# 5. Generate tasks
/speckit.tasks XXX

# 6. Implement the feature (on the same branch)
/speckit.implement XXX

# 7. Commit implementation work
git add .
git commit -m "feat: implement XXX feature"
```

### Updating Existing Specs

```bash
# You're already on spec-kit, just edit and commit
# Update the spec directly or use SpecKit commands
git commit -m "docs: clarify collection visibility model for 001"
```

### Referencing Other Specs

```bash
# Since everything is on spec-kit, all context is always visible:
cat specs/001-idea-space-explorer/spec.md
cat specs/006-new-media-styling/spec.md
cat .specify/adrs/001-spatial-layout-philosophy.md
```

### Creating an ADR

```bash
# Create ADR in .specify/adrs/
# Format: ADR-NNN-decision-title.md
git add .specify/adrs/ADR-NNN-decision-title.md
git commit -m "docs: add ADR-NNN decision title"
```

## Why This Approach?

### Problems It Solves

1. **Context Loss**: No more "I can't see spec 001 while working on spec 007"
2. **Fragmentation**: All design artifacts and code in one place
3. **Branch Confusion**: No need to switch between branches
4. **Merge Conflicts**: Simpler workflow means fewer merge issues

### Benefits

- **Single Source of Truth**: `spec-kit` contains everything
- **Always in Context**: All specs, ADRs, and code visible at once
- **Simpler Workflow**: One branch for all work
- **Faster Development**: No branch switching overhead
- **Reference**: Specs and code evolve together

## Current State

As of 2025-10-21, `spec-kit` branch contains:

- **7 Feature Specifications**:
  - 001-idea-space-explorer
  - 002-social-bookmark-sync
  - 003-external-media-strategy
  - 004-nas-media-workflow
  - 005-microblog-chronological-view
  - 006-new-media-styling (with clarifications)
  - 007-collection-visibility-model

- **SpecKit Infrastructure**:
  - `/scripts/bash/` - Automation scripts
  - `/templates/` - Spec and plan templates
  - `/memory/` - Constitution and design principles
  - `/adrs/` - Architecture Decision Records

- **Documentation**:
  - FILE_STRUCTURE.md
  - ORGANIZATION_SUMMARY.md
  - SESSION-SUMMARY-OCTOBER-2025.md
  - HANDOFF-OCTOBER-2025.md

## Quick Reference

| Activity | Branch | Command |
|----------|--------|---------|
| Create new spec | `spec-kit` | `/speckit.specify "description"` |
| Clarify spec | `spec-kit` | `/speckit.clarify` |
| Plan implementation | `spec-kit` | `/speckit.plan` |
| Generate tasks | `spec-kit` | `/speckit.tasks XXX` |
| Implement feature | `spec-kit` | `/speckit.implement XXX` |
| Write ADR | `spec-kit` | Create in `.specify/adrs/` |
| Commit work | `spec-kit` | `git commit -m "message"` |

## Tips

- **Stay on `spec-kit`** - all work happens here
- **Commit frequently** - specs and code evolve together
- **Reference liberally** - all context is always available
- **Use ADRs** for significant design decisions
- **Keep organized** - specs and code both need good structure
