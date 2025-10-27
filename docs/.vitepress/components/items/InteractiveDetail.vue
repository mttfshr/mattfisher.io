<template>
  <div class="interactive-detail">
    <InteractiveEmbed :item="item" />
    
    <div class="interactive-detail__meta">
      <span v-if="item.data.interaction_type" class="interactive-detail__type">
        Type: {{ item.data.interaction_type }}
      </span>
    </div>
  </div>
</template>

<script setup>
import InteractiveEmbed from '@primitives/InteractiveEmbed.vue';

defineProps({
  item: { type: Object, required: true }
});
</script>

<style scoped>
.interactive-detail {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.interactive-detail__meta {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
}

.interactive-detail__type {
  text-transform: capitalize;
}
</style>
