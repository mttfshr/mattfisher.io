<script setup>
defineProps({ emoji: String, text: String })
</script>
<template><span class="fbadge" :title="text">{{ emoji }}</span></template>
<style scoped>.fbadge { display: inline-block; width: 1.7em; cursor: help; }</style>
