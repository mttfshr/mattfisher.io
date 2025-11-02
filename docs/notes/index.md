---
title: Notes
description: Living documents organized by last modified date
---

<script setup>
import { data as notesData } from '../.vitepress/loaders/notes.data.js';
import NotesList from '../.vitepress/components/notes/NotesList.vue';

// Pass notes and metadata to the component
const { notes, meta } = notesData;
</script>

<div class="zone-vibrant">

<NotesList :notes="notes" :meta="meta" />

</div>
