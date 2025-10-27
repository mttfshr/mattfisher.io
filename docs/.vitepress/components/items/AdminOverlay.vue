<template>
  <div v-if="isCreateMode" class="admin-overlay">
    <div class="admin-overlay__actions">
      <button @click="handleEdit" class="admin-btn admin-btn--edit">
        ✏️ Edit
      </button>
      <button @click="handleDelete" class="admin-btn admin-btn--delete">
        🗑️ Delete
      </button>
      <button @click="togglePublic" class="admin-btn admin-btn--toggle">
        {{ item.public ? '👁️ Public' : '🔒 Private' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { useCreateMode } from '../../composables/useCreateMode.js';
import { itemsService } from '../../services/items.js';

const props = defineProps({
  item: { type: Object, required: true }
});

const emit = defineEmits(['updated', 'deleted']);

const { isCreateMode } = useCreateMode();

function handleEdit() {
  // TODO: Open edit modal/form
  console.log('Edit item:', props.item.id);
  // For now, just show an alert
  alert(`Edit feature coming soon!\nItem: ${props.item.title}`);
}

async function handleDelete() {
  if (!confirm(`Delete "${props.item.title}"?`)) return;
  
  try {
    const deleted = itemsService.delete(props.item.id);
    if (deleted) {
      alert('Item deleted successfully!');
      emit('deleted');
      // Redirect to items index
      window.location.href = '/items';
    }
  } catch (error) {
    alert(`Error deleting item: ${error.message}`);
  }
}

async function togglePublic() {
  try {
    const updated = itemsService.update(props.item.id, {
      public: !props.item.public
    });
    alert(`Item is now ${updated.public ? 'public' : 'private'}`);
    emit('updated', updated);
    // Reload page to reflect changes
    window.location.reload();
  } catch (error) {
    alert(`Error updating item: ${error.message}`);
  }
}
</script>

<style scoped>
.admin-overlay {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 1000;
  background: var(--vp-c-bg-soft);
  border: 2px solid var(--vp-c-brand-1);
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.admin-overlay__actions {
  display: flex;
  gap: 0.5rem;
}

.admin-btn {
  padding: 0.5rem 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s;
}

.admin-btn:hover {
  background: var(--vp-c-bg-mute);
  transform: translateY(-1px);
}

.admin-btn--delete:hover {
  background: #ef4444;
  color: white;
  border-color: #dc2626;
}

.admin-btn--edit:hover {
  background: var(--vp-c-brand-1);
  color: white;
  border-color: var(--vp-c-brand-2);
}

.admin-btn--toggle {
  min-width: 100px;
}
</style>
