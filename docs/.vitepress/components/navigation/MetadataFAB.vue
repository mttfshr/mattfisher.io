<template>
  <div class="metadata-fab">
    <button
      class="fab-main"
      :class="{ 'active': modelValue }"
      @click="$emit('update:modelValue', !modelValue)"
      aria-label="Toggle item information"
      title="Show/hide item details"
    >
      <component :is="InfoIconComponent" :size="24" class="fab-icon" />
    </button>
  </div>
</template>

<script setup>
import { actionIcons } from '../../utils/iconRegistry.js'

/**
 * MetadataFAB - Toggle metadata/information overlay
 *
 * Usage:
 *   <MetadataFAB v-model="metadataVisible" />
 *
 * Props:
 *   - modelValue (Boolean): Whether metadata is visible
 *
 * Emits:
 *   - update:modelValue: Toggles metadata visibility
 */

defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
});

defineEmits(['update:modelValue']);

// Icon component
const InfoIconComponent = actionIcons.info
</script>

<style scoped>
.metadata-fab {
  position: relative;
}

/* Main FAB Button */
.fab-main {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--vp-c-brand);
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fab-main:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.fab-main.active {
  background: var(--vp-c-brand-dark);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4), inset 0 2px 4px rgba(0, 0, 0, 0.2);
}

.fab-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Responsive */
@media (max-width: 768px) {
  .fab-main {
    width: 48px;
    height: 48px;
  }
}
</style>
