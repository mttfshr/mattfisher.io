<script setup>
defineProps({ emoji: String, text: String })
</script>
<template><span v-if="emoji" :title="text" class="fbadge">{{ emoji }}</span></template>
<style scoped>.fbadge { cursor: help; margin-right: 0.35rem; }</style>
