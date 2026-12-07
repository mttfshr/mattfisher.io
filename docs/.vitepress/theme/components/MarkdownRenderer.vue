<template>
  <div class="markdown-content" v-html="renderedHtml"></div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

const props = defineProps({
  content: String
});

// DOMPurify needs a DOM, which the server render at build time does not have, so the
// content renders in the browser only (empty on the server and during hydration).
const mounted = ref(false);
onMounted(() => { mounted.value = true; });

const renderedHtml = computed(() => {
  if (!mounted.value) return '';
  const rawHtml = marked.parse(props.content || '');
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: ['p', 'a', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'hr', 'br', 'img'],
    ALLOWED_ATTR: ['href', 'class', 'src', 'alt', 'title']
  });
});
</script>

<style scoped>
.markdown-content {
  line-height: 1.6;
}

.markdown-content :deep(h1) {
  font-size: 2em;
  margin-top: 0;
}


.markdown-content :deep(h2) {
  font-size: 1.5em;
  margin-top: 1.5em;
}

.markdown-content :deep(pre) {
  background: var(--vp-c-bg-soft);
  padding: 1rem;
  border-radius: 4px;
  overflow-x: auto;
}

.markdown-content :deep(code) {
  background: var(--vp-c-bg-soft);
  padding: 0.2em 0.4em;
  border-radius: 3px;
  font-family: monospace;
}

.markdown-content :deep(blockquote) {
  border-left: 4px solid var(--vp-c-brand);
  padding-left: 1rem;
  margin-left: 0;
  color: var(--vp-c-text-2);
}

.markdown-content :deep(a) {
  color: var(--vp-c-brand);
  text-decoration: none;
}

.markdown-content :deep(a:hover) {
  text-decoration: underline;
}
</style>
