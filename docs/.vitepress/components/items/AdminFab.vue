<template>
  <div v-if="isCreateMode" class="admin-fab">
    <button @click="openCreateModal" class="fab-button">
      <component :is="PlusIconComponent" :size="20" class="fab-icon" />
      New Item
    </button>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useCreateMode } from '../../composables/useCreateMode.js';
import { actionIcons } from '../../utils/iconRegistry.js';

const { isCreateMode } = useCreateMode();

// Icon component
const PlusIconComponent = actionIcons.create

function openCreateModal() {
  // TODO: Open create item modal
  alert('Create item form coming soon!\n\nFor now, use the database seed script or itemsService directly.');
}
</script>

<style scoped>
.admin-fab {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 1000;
}

.fab-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 1rem 1.5rem;
  background: var(--vp-c-brand-1);
  color: white;
  border: none;
  border-radius: 50px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  transition: all 0.2s;
}

.fab-icon {
  display: flex;
  align-items: center;
}

.fab-button:hover {
  background: var(--vp-c-brand-2);
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
}

.fab-button:active {
  transform: translateY(0) scale(1);
}
</style>
