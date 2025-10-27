Implementation Order (with Prerequisites)
Tier 1: Foundation (No dependencies)

Spec 006 - New Media Styling

Pure CSS/design tokens
No database changes
Can be applied incrementally to other specs


Tier 2: Core Infrastructure (Depend on Tier 1 only)

Spec 001 - Idea Space Explorer

Creates items and collections tables
Required by: 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13


Spec 003 - External Media Strategy

Extends items table with thumbnail_url
Can run parallel to Spec 001 (minimal table extension)


Spec 004 - NAS Media Workflow

Independent R2 setup
Can run parallel to Spec 001
No database dependencies



Tier 3: Content Types (Depend on Tier 2)

Spec 010 - Multi-Type Creative Work

Extends items table with type field
Required by: 8, 12, 13
Prerequisite: Spec 001


Spec 005 - Microblog Chronological View

Creates log_entries table (independent)
Can run parallel to other specs
Prerequisite: Spec 001 (for database structure patterns)


Spec 011 - Notes

Creates notes table (independent)
Can run parallel to Spec 005
Prerequisite: Spec 001 (for database structure patterns)



Tier 4: Collection Management (Depend on Tier 2 & 3)

Spec 007 - Collection Visibility Model

Extends collections table from Spec 001
Required by: 12, 13
Prerequisites: Spec 001


Spec 002 - Social Bookmark Sync

Extends items table with source tracking
Prerequisites: Spec 001, 003



Tier 5: Enhancements (Depend on Tier 2-4)

Spec 009 - Artist Support Links

Extends items table with supportLinks array
Prerequisites: Spec 001, 010


Spec 008 - Item Sharing & Bluesky Posting

Extends items table with Bluesky fields
Prerequisites: Spec 001, 010, 012 (for canonical URLs)



Tier 6: Views (Depend on multiple previous specs)

Spec 012 - Workbook View

Presentation-only (no database changes)
Prerequisites: Spec 001, 007, 010


Spec 013 - Collection-Based Navigation

Presentation-only (no database changes)
Prerequisites: Spec 001, 007, 010, 012




Quick Reference Matrix
SpecNameDatabase ChangesPrerequisitesCan Start After006StylingNoneNoneImmediately001Idea SpaceCreates tablesNoneImmediately003External MediaALTER itemsNoneImmediately (parallel)004NAS UploadNoneNoneImmediately (parallel)010Multi-TypeALTER items001After Tier 2005LogCreates table001 (pattern)After Tier 2 (parallel)011NotesCreates table001 (pattern)After Tier 2 (parallel)007CollectionsALTER collections001After Tier 2002Social SyncALTER items, new tables001, 003After Tier 2009Support LinksALTER items001, 010After Tier 3008BlueskyALTER items001, 010, 012After Tier 5012WorkbookNone001, 007, 010After Tier 4013NavigationNone001, 007, 010, 012After Tier 5

Recommended Fast-Track Path
If you want to get a working site ASAP:

Spec 006 (styling foundation)
Spec 001 (core infrastructure)
Spec 010 (multi-type support)
Spec 007 (collections)
Spec 012 (workbook view)
Spec 013 (navigation)