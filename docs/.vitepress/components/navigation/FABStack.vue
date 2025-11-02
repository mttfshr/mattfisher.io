<template>
  <div class="fab-stack">
    <slot />
  </div>
</template>

<script setup>
/**
 * FABStack - Container for vertically stacked Floating Action Buttons
 *
 * Usage:
 *   <FABStack>
 *     <SectionNavigatorFAB />
 *     <CollectionSwitcherFAB v-if="inCollection" />
 *     <ViewSwitcherFAB v-if="inCollection" />
 *     <MetadataFAB v-if="inWorkbook" />
 *   </FABStack>
 *
 * Each child FAB component will be automatically spaced and positioned.
 */
</script>

<style scoped>
.fab-stack {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 2000;
  display: flex;
  flex-direction: column-reverse; /* Stack from bottom to top */
  gap: 1rem;
  pointer-events: none; /* Allow clicks to pass through container */
}

.fab-stack > :deep(*) {
  pointer-events: auto; /* Re-enable clicks on children */
}

/* Responsive */
@media (max-width: 768px) {
  .fab-stack {
    bottom: 1rem;
    right: 1rem;
    gap: 0.75rem;
  }
}
</style>
