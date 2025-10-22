# SpecKit Workflow Guide

## Branch Strategy

This project uses a **design hub** approach where planning and implementation are separated:

### `spec-kit` Branch - Design Hub (Planning Phase)
**Purpose**: Central workspace for all design, planning, and specification work

**Contains**:
- All feature specifications (`/specs/`)
- Architecture Decision Records (`/.specify/adrs/`)
- Planning documents and design artifacts
- SpecKit infrastructure (`/.specify/scripts/`, `/.specify/templates/`)
- Project constitution and design principles (`/.specify/memory/`)

**When to use**:
- Creating new feature specifications
- Running clarification sessions
- Writing ADRs for design decisions
- Planning implementation approaches
- Discussing and refining feature scope
- Cross-referencing between features

**Why this works**:
- All context is visible at once
- Easy cross-referencing between specs
- ADRs and design docs inform all features
- No branch-switching during thinking/writing phase
- Maintains design coherence across the project

### Feature Branches - Implementation (Coding Phase)
**Purpose**: Isolated workspaces for implementing specific features

**Naming**: `implement-XXX-feature-name` (e.g., `implement-001-idea-space-explorer`)

**When to create**:
- Only after the spec on `spec-kit` is complete and approved
- When you're ready to write code

**Workflow**:
```bash
# Start from spec-kit to get latest specs and context
git checkout spec-kit
git pull

# Create implementation branch
git checkout -b implement-001-idea-space-explorer

# Do your implementation work
# Commit code changes
# When done, merge to main
```

### `main` Branch - Production Code
**Purpose**: Stable, deployable codebase

**Contains**:
- Working application code
- Dependencies and configuration
- Deployment artifacts

**Does NOT contain** (these live on `spec-kit`):
- Unimplemented specs
- Draft design documents
- Experimental ADRs

## Typical Workflows

### Creating a New Feature

```bash
# 1. Switch to design hub
git checkout spec-kit

# 2. Create spec using SpecKit commands
/speckit.specify "feature description"

# 3. Clarify and refine
/speckit.clarify
/speckit.plan

# 4. Commit completed spec to spec-kit
git add specs/XXX-feature-name/
git commit -m "docs: add specification for XXX"

# 5. When ready to implement, branch off spec-kit
git checkout -b implement-XXX-feature-name spec-kit

# 6. Implement the feature
# ... code work ...

# 7. Merge implementation to main
git checkout main
git merge implement-XXX-feature-name
```

### Updating Existing Specs

```bash
# Always work on spec-kit for spec updates
git checkout spec-kit

# Update the spec directly or use SpecKit commands
# Commit changes
git commit -m "docs: clarify collection visibility model for 001"
```

### Referencing Other Specs While Planning

```bash
# Since you're on spec-kit, everything is visible:
cat specs/001-idea-space-explorer/spec.md
cat specs/006-new-media-styling/spec.md
cat .specify/adrs/001-spatial-layout-philosophy.md

# All specs inform each other without branch switching
```

### Creating an ADR

```bash
# ADRs live on spec-kit
git checkout spec-kit

# Create ADR in .specify/adrs/
# Format: NNN-decision-title.md
# Commit to spec-kit
```

## Why This Approach?

### Problems It Solves

1. **Context Loss**: No more "I can't see spec 001 while working on spec 007"
2. **Fragmentation**: All design artifacts in one place
3. **Confusion**: Clear separation between "thinking" (spec-kit) and "building" (feature branches)
4. **Merge Conflicts**: Specs don't conflict with code changes

### Benefits

- **Single Source of Truth**: `spec-kit` is the authoritative source for all design decisions
- **Easy Collaboration**: Team members can review/discuss specs without code noise
- **Clean History**: Design evolution separate from implementation history
- **Flexibility**: Can iterate on specs without touching code
- **Reference**: Specs remain accessible even after features are implemented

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
| Write ADR | `spec-kit` | Create in `.specify/adrs/` |
| Start coding | Create from `spec-kit` | `git checkout -b implement-XXX spec-kit` |
| Deploy code | `main` | Merge from feature branch |

## Tips

- **Always start on `spec-kit`** when doing design work
- **Commit specs frequently** - they evolve through discussion
- **Reference other specs liberally** - cross-links help maintain coherence
- **Use ADRs** for significant design decisions that affect multiple features
- **Keep `spec-kit` clean** - it's your thinking space, but still needs organization
