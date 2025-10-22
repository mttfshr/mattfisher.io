# Feature Specification: Bluesky Posting Queue

**Feature Branch**: `008-bluesky-posting-queue`
**Created**: 2025-10-21
**Status**: Draft
**Input**: User description: "My primary outbound social media layer will be posting items to Bluesky. I should be able to tag/identify items to adding to a Bluesky posting queue as I am working in dev mode. I do not need to track interactions or responses that occur after posting to Bluesky in this app"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Queue Items for Bluesky While Working (Priority: P1)

As an author working in dev mode, I can mark items (pins, ideas, bookmarks, microblog posts) for posting to Bluesky by adding them to a posting queue, so that I can build up a batch of content to share without leaving my working context.

**Why this priority**: This is the core value proposition - seamless queue management during content work. Without this, there's no way to identify what should be posted to Bluesky, making the entire feature non-functional.

**Independent Test**: Can be fully tested by working with various item types in dev mode, marking them for Bluesky posting, and verifying they appear in a queue view. Delivers immediate value by organizing outbound social content.

**Acceptance Scenarios**:

1. **Given** I am viewing an item in dev mode (pin, bookmark, or microblog post), **When** I mark it for Bluesky posting, **Then** the item is added to the Bluesky posting queue and visually indicates its queued status
2. **Given** I am working with multiple items, **When** I mark several items for Bluesky in succession, **Then** each item is added to the queue in the order I marked them
3. **Given** I have marked an item for posting, **When** I change my mind, **Then** I can remove it from the queue and the item returns to its normal (non-queued) state
4. **Given** I am browsing my collections, **When** I view the Bluesky queue, **Then** I see all items I've marked for posting with their content preview

---

### User Story 2 - Review and Edit Queue Before Posting (Priority: P2)

As an author, I can review all queued items, reorder them, edit their posting text, and preview how they'll appear on Bluesky, so that I can curate the final presentation before actual posting occurs.

**Why this priority**: Queue management and curation improves posting quality. Users need to review, refine, and sequence their outbound content. Still valuable independently - even without actual posting integration, organizing the queue helps planning.

**Independent Test**: Can be fully tested by adding items to queue, accessing the queue view, reordering items, editing post text, and verifying changes persist. Delivers curation capability without requiring Bluesky API integration.

**Acceptance Scenarios**:

1. **Given** I have multiple items in the posting queue, **When** I access the queue view, **Then** I see all queued items with their preview text, order, and content details
2. **Given** I am reviewing the queue, **When** I drag items to reorder them, **Then** the new sequence persists and will be used for posting order
3. **Given** I am reviewing a queued item, **When** I edit its posting text or add hashtags, **Then** the customized text is saved and will be used instead of default content
4. **Given** I want to see how content will appear, **When** I preview a queued item, **Then** I see a representation of how it will look on Bluesky (text, link preview, character count)

---

### User Story 3 - Export Queue for External Posting (Priority: P3)

As an author, I can export the posting queue in a simple format (text file or JSON), so that I can manually post the content to Bluesky or use external tools without needing this app to integrate directly with Bluesky's API.

**Why this priority**: Provides an escape hatch and flexibility. If Bluesky API integration isn't ready or fails, users can still get value from the queue by exporting and posting manually or via other tools.

**Independent Test**: Can be fully tested by creating a queue, clicking export, receiving a file, and verifying it contains all queued items with their posting text in a usable format.

**Acceptance Scenarios**:

1. **Given** I have items in the posting queue, **When** I click "Export Queue", **Then** I receive a text or JSON file containing all queued items with their posting text
2. **Given** I receive an export file, **When** I open it, **Then** I can read and copy the content to manually post to Bluesky
3. **Given** I export the queue, **When** the export completes, **Then** the queue items remain in the app (export doesn't clear the queue)
4. **Given** I have customized posting text for items, **When** I export, **Then** the customized text is included in the export file

---

### Edge Cases

- What happens when an item is deleted from the system but still exists in the posting queue?
- What happens when the same item is added to the queue multiple times?
- What happens when queue export is triggered with 100+ items?
- What happens when a queued item's source content changes (bookmark URL updates, microblog post edited)?
- What happens when an item belongs to multiple collections and is queued from different contexts?
- What happens when there are no items in the queue and user tries to view/export it?
- What happens to queue state when exporting/importing workspace data (spec 001 FR-030-035)?

## Requirements *(mandatory)*

### Functional Requirements

#### Queue Management

- **FR-001**: System MUST allow marking any item type (pins, bookmarks, microblog posts) for addition to the Bluesky posting queue from dev mode
- **FR-002**: System MUST visually indicate when an item has been added to the posting queue (badge, icon, or status label)
- **FR-003**: System MUST allow removing items from the posting queue without deleting the underlying item
- **FR-004**: System MUST maintain queue order based on the sequence items were added (FIFO by default)
- **FR-005**: System MUST provide a dedicated queue view showing all queued items with content previews

#### Queue Curation

- **FR-006**: System MUST allow reordering items in the queue via drag-and-drop or move up/down controls
- **FR-007**: System MUST allow editing the posting text for each queued item (override default content)
- **FR-008**: System MUST show a character count for posting text to indicate Bluesky's character limit compliance
- **FR-009**: System MUST provide a preview of how each queued item will appear when posted (text + link preview)
- **FR-010**: System MUST preserve customized posting text even if the original item content changes

#### Queue Export

- **FR-011**: System MUST provide an export function that generates a file containing all queued items
- **FR-012**: Export format MUST be human-readable (plain text or JSON) with item content and posting text
- **FR-013**: Export MUST include items in queue order
- **FR-014**: Export MUST NOT clear the queue (queue persists after export)

#### Data Persistence

- **FR-015**: Queue state MUST persist across browser sessions (items remain queued after page refresh)
- **FR-016**: Queue state MUST be included in workspace export (spec 001 FR-030-035 compatibility)
- **FR-017**: Queue state MUST be restored when importing workspace data

#### Scope Boundaries

- **FR-018**: System MUST NOT track Bluesky interactions, replies, likes, or reposts (explicitly out of scope)
- **FR-019**: System MUST NOT implement Bluesky API integration for automatic posting (out of scope for MVP)
- **FR-020**: System MUST NOT fetch or display Bluesky analytics or engagement metrics (out of scope)

### Key Entities

- **Bluesky Queue**: A collection of items marked for posting to Bluesky, maintained in a specific order with optional customized posting text for each item

- **Queued Item**: A reference to an existing item (pin, bookmark, microblog post) plus metadata including queue position, custom posting text (if edited), and timestamp when added to queue

- **Posting Text**: The text content that will be posted to Bluesky for a given item - either auto-generated from item content (title, URL, notes) or manually customized by the user

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Author can mark 20 items for Bluesky posting in under 2 minutes while browsing collections in dev mode
- **SC-002**: Author can reorder a queue of 30+ items and edit posting text for specific items in under 5 minutes
- **SC-003**: Queue export completes in under 5 seconds for queues with up to 100 items
- **SC-004**: Queue state persists perfectly across browser sessions (100% of queued items remain after refresh)
- **SC-005**: Exported queue file is immediately usable - author can copy/paste content to manually post to Bluesky without additional formatting

## Assumptions

- Items (pins, bookmarks, microblog posts) already exist in the system from other features (specs 001, 002, 005)
- Dev mode provides a working context where author can interact with items
- Bluesky character limit is approximately 300 characters (industry standard for short-form social posts)
- Default posting text can be auto-generated from item attributes (title, URL, excerpt from notes)
- Queue is single-user (no collaboration or shared queue management)
- Bluesky API integration or third-party posting tools are handled separately (out of scope)
- Queue doesn't need scheduling capabilities (all items are "post when ready", no time-based posting)

## Dependencies

- Items from specs 001 (pins/ideas), 002 (bookmarks), and 005 (microblog posts) must exist as data entities
- Dev mode working environment (per spec 001's single-user local development architecture)
- Workspace export/import functionality (spec 001 FR-030-035) for queue persistence in backups

## Out of Scope

- Bluesky API integration (automatic posting to Bluesky)
- Scheduling or time-based posting (queue is manual "post when ready")
- Tracking Bluesky interactions (replies, likes, reposts, analytics)
- Multi-account support (multiple Bluesky accounts)
- Thread creation (multi-post sequences)
- Media attachment handling beyond link previews
- Draft management (queue is for ready-to-post content, not drafts)
- Bluesky authentication or account connection
