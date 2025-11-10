<template>
  <div
    class="floating-toolbar"
    :class="{ 'expanded': isExpanded }"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <div class="toolbar-buttons">
      <button
        v-for="action in actions"
        :key="action.id"
        @click="handleAction(action)"
        :title="action.label"
        :class="['toolbar-btn', { 'active': action.active }]"
      >
        <span class="icon">{{ action.icon }}</span>
        <span v-if="isExpanded" class="label">{{ action.label }}</span>
      </button>
    </div>

    <!-- Expandable sections (like sliders, search, etc.) -->
    <div v-if="isExpanded && $slots.expanded" class="toolbar-expanded">
      <slot name="expanded"></slot>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  actions: {
    type: Array,
    required: true,
    // Each action: { id, icon, label, action, active? }
  },
  expandOnHover: {
    type: Boolean,
    default: true
  },
  alwaysExpanded: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['action'])

const isExpanded = ref(props.alwaysExpanded)

function handleMouseEnter() {
  if (props.expandOnHover) {
    isExpanded.value = true
  }
}

function handleMouseLeave() {
  if (props.expandOnHover && !props.alwaysExpanded) {
    isExpanded.value = false
  }
}

function handleAction(action) {
  emit('action', action.id)
  if (action.action) {
    action.action()
  }
}
</script>

<style scoped>
.floating-toolbar {
  position: fixed;
  bottom: 24px;
  right: 24px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  z-index: 1000;
  transition: all 0.2s ease;
  width: 48px;
}

.floating-toolbar.expanded {
  width: auto;
  min-width: 48px;
}

.toolbar-buttons {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 10px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #333;
  white-space: nowrap;
}

.toolbar-btn:hover {
  background: rgba(74, 144, 226, 0.1);
  color: #4a90e2;
}

.toolbar-btn:active {
  transform: scale(0.95);
}

.toolbar-btn.active {
  background: rgba(74, 144, 226, 0.15);
  color: #4a90e2;
}

.toolbar-btn .icon {
  font-size: 20px;
  line-height: 1;
  min-width: 20px;
  text-align: center;
}

.toolbar-btn .label {
  font-size: 14px;
  font-weight: 500;
}

.toolbar-expanded {
  border-top: 1px solid rgba(0, 0, 0, 0.08);
  padding-top: 8px;
  margin-top: 4px;
  min-width: 200px;
}

/* Responsive */
@media (max-width: 768px) {
  .floating-toolbar {
    bottom: 16px;
    right: 16px;
  }
}
</style>
