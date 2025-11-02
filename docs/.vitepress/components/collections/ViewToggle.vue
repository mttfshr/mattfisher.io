<!--
  ViewToggle Component
  Spec: 007-collection-visibility-model
  Task: T041
  
  Toggle buttons for switching between list and grid view modes.
  
  Props:
  - modelValue: Current view mode ('grid' | 'list')
  
  Emits:
  - update:modelValue: When view mode changes
-->

<template>
  <div class="view-toggle">
    <button
      :class="['toggle-btn', { active: modelValue === 'grid' }]"
      @click="$emit('update:modelValue', 'grid')"
      :aria-label="'Switch to grid view'"
      :aria-pressed="modelValue === 'grid'"
    >
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
      </svg>
      <span class="label">Grid</span>
    </button>
    
    <button
      :class="['toggle-btn', { active: modelValue === 'list' }]"
      @click="$emit('update:modelValue', 'list')"
      :aria-label="'Switch to list view'"
      :aria-pressed="modelValue === 'list'"
    >
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <line x1="4" y1="6" x2="20" y2="6" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <line x1="4" y1="18" x2="20" y2="18" />
      </svg>
      <span class="label">List</span>
    </button>

    <button
      :class="['toggle-btn', { active: modelValue === 'spatial' }]"
      @click="$emit('update:modelValue', 'spatial')"
      :aria-label="'Switch to spatial view'"
      :aria-pressed="modelValue === 'spatial'"
    >
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="5" cy="5" r="2" />
        <circle cx="12" cy="8" r="2" />
        <circle cx="19" cy="5" r="2" />
        <circle cx="8" cy="14" r="2" />
        <circle cx="16" cy="16" r="2" />
        <circle cx="5" cy="19" r="2" />
      </svg>
      <span class="label">Spatial</span>
    </button>

    <button
      :class="['toggle-btn', { active: modelValue === 'workbook' }]"
      @click="$emit('update:modelValue', 'workbook')"
      :aria-label="'Switch to workbook view'"
      :aria-pressed="modelValue === 'workbook'"
    >
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
      </svg>
      <span class="label">Workbook</span>
    </button>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

defineProps({
  modelValue: {
    type: String,
    required: true,
    validator: (value) => ['grid', 'list', 'spatial', 'workbook'].includes(value)
  }
});

defineEmits(['update:modelValue']);
</script>

<style scoped>
.view-toggle {
  display: inline-flex;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 0.25rem;
  gap: 0.25rem;
}

.toggle-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
  font-weight: 500;
}

.toggle-btn:hover {
  background: var(--vp-c-bg-mute);
  color: var(--vp-c-text-1);
}

.toggle-btn.active {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
}

.icon {
  width: 16px;
  height: 16px;
  stroke-width: 2;
}

.label {
  white-space: nowrap;
}

/* Mobile: Hide labels, show only icons */
@media (max-width: 640px) {
  .label {
    display: none;
  }
  
  .toggle-btn {
    padding: 0.5rem;
  }
}
</style>
