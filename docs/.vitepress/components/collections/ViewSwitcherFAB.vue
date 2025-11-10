<!--
  ViewSwitcherFAB - Floating Action Button for Collection View Switching
  Spec: 012-workbook-view / 013-collection-based-navigation

  Always-visible view switcher that works in both standard and full-screen modes.
  Provides quick access to Grid, List, Spatial, and Folio views.
-->

<template>
  <div class="view-switcher-fab">
    <!-- Main FAB Button -->
    <button
      class="fab-main"
      :class="{ 'expanded': isExpanded }"
      @click="toggleExpanded"
      :title="isExpanded ? 'Close' : 'Switch View'"
    >
      <component v-if="!isExpanded" :is="currentViewIcon" class="fab-icon" />
      <component v-else :is="closeIcon" class="fab-icon fab-icon-close" />
    </button>

    <!-- View Options (shown when expanded) -->
    <transition name="fab-menu">
      <div v-if="isExpanded" class="fab-menu">
        <button
          v-for="view in views"
          :key="view.value"
          class="fab-option"
          :class="{ 'active': modelValue === view.value }"
          @click="selectView(view.value)"
          :title="view.label"
        >
          <component :is="view.icon" class="fab-option-icon" />
          <span class="fab-option-label">{{ view.label }}</span>
        </button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { viewModeIcons } from '../../utils/iconRegistry';
import { X } from 'lucide-vue-next';

const props = defineProps({
  modelValue: {
    type: String,
    required: true,
    validator: (value) => ['grid', 'list', 'spatial', 'folio'].includes(value)
  }
});

const emit = defineEmits(['update:modelValue']);

const isExpanded = ref(false);

const views = [
  { value: 'grid', label: 'Grid', icon: viewModeIcons.grid },
  { value: 'list', label: 'List', icon: viewModeIcons.list },
  { value: 'spatial', label: 'Spatial', icon: viewModeIcons.spatial },
  { value: 'folio', label: 'Folio', icon: viewModeIcons.folio }
];

const currentViewIcon = computed(() => {
  const currentView = views.find(v => v.value === props.modelValue);
  return currentView ? currentView.icon : viewModeIcons.grid;
});

const closeIcon = X;

function toggleExpanded() {
  isExpanded.value = !isExpanded.value;
}

function selectView(view) {
  emit('update:modelValue', view);
  isExpanded.value = false;
}
</script>

<style scoped>
.view-switcher-fab {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 2000;
}

/* Main FAB Button */
.fab-main {
  width: 56px;
  height: 56px;
  border: none;
  border-radius: 50%;
  background: var(--vp-c-brand);
  color: white;
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fab-main:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.fab-main:active {
  transform: scale(0.95);
}

.fab-main.expanded {
  background: var(--vp-c-text-1);
  transform: rotate(90deg);
}

.fab-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.fab-icon-close {
  transform: rotate(-90deg);
}

/* FAB Menu */
.fab-menu {
  position: absolute;
  bottom: 70px;
  right: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 140px;
}

.fab-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 28px;
  background: white;
  color: var(--vp-c-text-1);
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.2s;
  white-space: nowrap;
}

.fab-option:hover {
  background: var(--vp-c-bg-soft);
  transform: translateX(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
}

.fab-option.active {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
  font-weight: 600;
}

.fab-option-icon {
  font-size: 20px;
  width: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fab-option-label {
  font-size: 14px;
  font-weight: 500;
}

/* Animations */
.fab-menu-enter-active,
.fab-menu-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fab-menu-enter-from,
.fab-menu-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.8);
}

.fab-menu-enter-to,
.fab-menu-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .fab-option {
    background: var(--vp-c-bg-soft);
    color: var(--vp-c-text-1);
  }

  .fab-option:hover {
    background: var(--vp-c-bg);
  }
}

/* Mobile adjustments */
@media (max-width: 768px) {
  .view-switcher-fab {
    bottom: 1rem;
    right: 1rem;
  }

  .fab-main {
    width: 48px;
    height: 48px;
    font-size: 20px;
  }

  .fab-menu {
    bottom: 60px;
    min-width: 120px;
  }

  .fab-option {
    padding: 0.5rem 0.75rem;
  }

  .fab-option-label {
    font-size: 13px;
  }
}
</style>
