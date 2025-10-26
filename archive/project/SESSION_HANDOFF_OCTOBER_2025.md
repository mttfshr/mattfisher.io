# Session Continuity: Spec-Kit Development for mattfisher.io
## Idea-Space Explorer Architecture

**Date**: October 20, 2025  
**Status**: Ready to draft spec-kit sections 1-4  
**Next Session Focus**: Build comprehensive specification document  
**Key Files**: `/project/SESSION_HANDOFF_APRIL_2025.md` (prior breakthrough), this document

---

## 🎯 What We Accomplished This Session

### The Architectural Breakthrough
Pivoted from "how do I post videos easier?" to understanding the actual need:
- **Not a portfolio site** or CMS
- **Not a knowledge graph** or sophisticated analysis tool
- **A spatial idea-space explorer** with video showcase
- Mental model: **Corkboard/desktop where proximity = relationship**

### The Clarification
Moved from abstract strategy to concrete specification answers:
- Answered all 12 specification questions
- Clarified MVP scope (much smaller than initially imagined)
- Identified critical distinction: **Studio (private) vs Gallery (public)**
- Confirmed key priorities: portability, extensibility, lean MVP

### The Framework
Established spec-kit methodology:
- Specification is source of truth (what, not how)
- Implementation is fungible (database choice deferred)
- Database/framework/deployment chosen AFTER spec is solid

---

## 🏗️ The Architecture (Clarified)

### **One Data Source, Two Interfaces**

**Studio Interface** (Private / Dev Mode)
- Purpose: Exploration and understanding
- Audience: You only
- Features: Canvas (corkboard view), search, theme editor, full editing
- Visibility: All 2,621 pins + all relationships visible
- Metaphor: Desktop/corkboard where you arrange ideas spatially

**Gallery Interface** (Public)
- Purpose: Showcase creative work in context
- Audience: Visitors ("Do you have socials?")
- Features: Video gallery + "Explore related ideas" links to studio
- Visibility: Curated subset (published items only)
- Metaphor: Clean presentation of videos + related context

**Connection**: Same underlying data, filtered by visibility rules and presentation model

### **Key Distinction: Visibility Model**
- NOT everything is public
- NOT everything in studio appears in gallery
- Pin in studio + relationships in studio = exploration material
- Pin in theme + video in gallery = public presentation
- Import capability: Studio can reference private annotations that don't appear publicly

---

## 📋 Specification Answers (Locked In)

### Data Model Decisions

**Pins**
- Core: url, title, thumbnail (essential)
- Added: tags, notes (what you add post-import)
- Source: OG tags extract title/image from URLs
- Type: Optional basic field, not primary organizer
- Import: Limited control (come from elsewhere), organize after import

**Relationships**
- Type: Extensible (start with "related_to", add more later)
- Direction: Generic "connected" for MVP (can categorize later)
- Metadata: Skip for MVP (strength, direction, timestamp not needed)
- Presentation: Proximity on canvas = relationship (no lines/arrows)

**Themes/Contexts**
- Definition: Manually curated collections based on tag rules
- Scope: Can include pins and videos (multiple themes per item)
- Hierarchy: Flat for MVP (no nested themes)
- Auto-generation: Future enhancement, not MVP

**Videos**
- Properties: title, URL, themes (minimal, you're only audience that matters)
- Relationships: Videos illustrate themes that are made of pins
- Linking: Multiple themes per video

### Interface/Behavior Decisions

**Canvas Exploration**
- Metaphor: Corkboard/desktop (spatial, not graph visualization)
- Interaction: Drag to move (primary), create relationships (secondary)
- Relationships: Proximity = connection (no visual indicators needed)
- Clutter: Avoid lines/arrows, keep clean

**Graph/Network View**
- MVP Scope: Not in MVP (Phase 2+)
- When included: Single pin + connections (not multi-hop path following)
- Filtering: To be determined in Phase 2

**Search**
- Scope: Private (dev-mode only for MVP)
- Index: Pin titles + tags
- Display: Simple list (not thumbnails)
- Saved searches: Not MVP

**Theme/Organization**
- Creation: Manual (specify tag-based rules)
- Modification: Add/remove items by adjusting tags and relationships
- Structure: Flat (non-hierarchical)

**Video Contextualization**
- Public display: Video metadata + "Explore related ideas" button
- Link destination: Studio view filtered to that video's theme
- Relationship naming: Not important (internal only)

### Scope Decisions

**MVP Scope**
- Include: Canvas + basic organization + themes + video gallery
- Exclude: Full graph visualization, multi-relationship types, hierarchical themes, public search, auto-clusters
- Lean but complete: Solves the core problem (exploration + presentation)

**Public/Private Model**
- Studio: Private dev-mode (restricted to you)
- Gallery: Public (curated content only)
- Same database, different visibility rules
- Export: Essential (plain text, portable, occasional backup)

---

## 📄 What Needs to Happen Next Session

### Session Goal: Build Sections 1-4 of Spec-Kit

**Section 1: Constitution** (Project principles)
- Draft from discovery conversation + your values
- Why we're building this
- Core principles (independence, good presentation, exploration focus)
- What we're NOT building (full graph analysis, auto-everything, social media platform)

**Section 2: Problem Statement**
- Current state: Pins scattered, videos hidden, no exploration tools, not using site
- Desired state: Unified idea-space explorer with good presentation
- Gap: Need spatial exploration tools + public showcase

**Section 3: User Stories (Refined)**
- As an explorer of my interests: "I want to arrange ideas spatially so I can see connections"
- As a creator: "I want to organize my thinking into themes that contextualize my videos"
- As a visitor: "I want to see creative work in the context of what influences it"

**Section 4: Specification** (What the system does)
- Data Model: Conceptual structure (pins, relationships, themes, videos)
- Operations: What you can do (search, tag, create relationships, organize themes, export)
- Behaviors: How it responds (canvas arrangement persists, theme queries work, export is plain text)
- Interfaces: What you see (studio corkboard, search results, gallery layout)
- Query Patterns: What questions it answers (find pins by tag, show video's theme, export all data)

### Methodology Notes
- Stay implementation-agnostic (no "use Neo4j" or "use React")
- Focus on "what" not "how"
- Reference specifications to answer questions during implementation
- Capture decisions with rationale (why this approach, not alternatives)

---

## 🔄 Process for Next Session

1. **Review this continuity doc** (5 min)
   - Refresh on architecture clarity
   - Confirm directions/answers still feel right

2. **Draft Section 1: Constitution** (15 min)
   - I'll propose, you refine
   - Lock down project principles

3. **Draft Section 2: Problem Statement** (15 min)
   - Synthesize from April breakthrough
   - Clarify what changed from "post videos easier" to "idea-space explorer"

4. **Draft Section 3: User Stories** (15 min)
   - Refined based on your workflow
   - Multiple personas

5. **Draft Section 4: Specification** (30-45 min)
   - Incorporate your 12 answers
   - Organize into coherent specification
   - Make it unambiguous

6. **Review & Lock** (10 min)
   - Read through all sections together
   - Final adjustments
   - Confirm ready for Section 5-8 in following session

---

## 📚 Key Documents to Reference

**Background/Discovery:**
- `project/SESSION_HANDOFF_APRIL_2025.md` — The breakthrough (why this isn't a website)
- `PROJECT_SUMMARY.md` — Current task status, phase tracking

**This Session's Output:**
- This continuity document (locked decisions)
- Artifact: Spec-Kit development plan (methodology overview)

**Next Session's Input:**
- This continuity document (starting point)
- Your refined thoughts (if any on the answers you gave)

---

## ⚡ TL;DR for Next Session

**We discovered:**
- You're building an idea-space explorer, not a website
- Two interfaces: studio (private exploration) + gallery (public showcase)
- Corkboard metaphor (spatial, not graph visualization)
- Lean MVP: canvas + themes + video gallery
- Everything must be portable/exportable

**We answered:**
- All 12 specification questions
- Clarified MVP scope (much smaller, much more doable)
- Locked down data model, interfaces, scope

**We're doing next:**
- Draft comprehensive spec-kit (sections 1-4)
- Create reference document for all future implementation
- Make decisions stick so coding is straightforward

**Status:**
- ✅ Architecture clear
- ✅ Specification questions answered
- ✅ Methodology established
- 🔄 Next: Draft comprehensive specification document
- ⏳ Then: Evaluate tech stacks against spec, Phase 1.2 integration testing, Phase 2 canvas builder

---

## 💭 Optional Thinking for Before Next Session

You don't need to do this, but if ideas strike you offline:

1. **Constitution section**: Any project principles beyond what we discussed?
2. **Theme model**: Are there specific theme structures you're imagining? (e.g., "all pins tagged #motion grouped together")
3. **Export format**: Any preference for export structure? (JSON, YAML, markdown?)
4. **Public/private boundary**: Any pins/relationships that should NEVER be public?
5. **Phase 1 success**: How do you know canvas exploration is working?

---

**Document Created**: October 20, 2025  
**Reference Session**: Architectural Breakthrough + Specification Answers  
**Status**: READY FOR SPEC-KIT DRAFTING  
**Next Action**: Schedule next session, bring any refined thoughts