---
layout: false
---

<script setup>
import { data as notesData } from '../.vitepress/loaders/notes.data.js';
import { useRoute } from 'vitepress';
import NotePage from '../.vitepress/components/notes/NotePage.vue';

const route = useRoute();
const slug = route.path.split('/').filter(Boolean).pop().replace('.html', '');

// Find the note from the loaded notes data
const note = notesData.notes.find(n => n.slug === slug);
</script>

<NotePage v-if="note" :note="note" />

<div v-else style="padding: 2rem; text-align: center;">
  <h1>Note Not Found</h1>
  <p>The note you're looking for doesn't exist or is not available.</p>
  <a href="/notes/" style="color: var(--vp-c-brand);">← Back to Notes</a>
</div>
