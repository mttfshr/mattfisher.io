---
title: Log
description: Chronological feed of creative process notes and updates
---

<script setup>
import { data as logData } from '../.vitepress/loaders/log.data.js';
import LogFeed from '../.vitepress/components/log/LogFeed.vue';

// Pass log entries and metadata to the component
const { entries, meta } = logData;
</script>

# Log

A chronological feed of my creative process, studio notes, and project updates.

<LogFeed :entries="entries" :meta="meta" />
