---
layout: false
---

<script setup>
import { data as logData } from '../.vitepress/loaders/log.data.js';
import { useRoute } from 'vitepress';
import LogEntry from '../.vitepress/components/log/LogEntry.vue';

const route = useRoute();
const slug = route.path.split('/').filter(Boolean).pop().replace('.html', '');

// Find the entry from the loaded log data
const entry = logData.entries.find(e => e.slug === slug);
</script>

<LogEntry v-if="entry" :entry="entry" />

<div v-else style="padding: 2rem; text-align: center;">
  <h1>Log Entry Not Found</h1>
  <p>The log entry you're looking for doesn't exist or is not available.</p>
  <a href="/log/" style="color: var(--vp-c-brand);">← Back to Log</a>
</div>
