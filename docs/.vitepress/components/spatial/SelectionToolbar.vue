<template>
  <Transition name="slide-up">
    <div v-if="selectedCount > 0" class="selection-toolbar">
      <div class="toolbar-content">
        <div class="selection-info">
          <span class="count">{{ selectedCount }} item{{ selectedCount === 1 ? '' : 's' }} selected</span>
        </div>

        <div class="toolbar-actions">
          <button
            @click="$emit('add-tags')"
            class="btn btn-primary"
            title="Add tags to selected items"
          >
            <component :is="PlusIconComponent" :size="18" class="icon" />
            Add Tags
          </button>

          <button
            @click="$emit('remove-tags')"
            class="btn btn-danger"
            title="Remove tags from selected items"
          >
            <component :is="MinusIconComponent" :size="18" class="icon" />
            Remove Tags
          </button>

          <button
            @click="$emit('make-public')"
            class="btn btn-success"
            title="Make selected items public"
          >
            <component :is="PublicIconComponent" :size="18" class="icon" />
            Make Public
          </button>

          <button
            @click="$emit('make-private')"
            class="btn btn-warning"
            title="Make selected items private"
          >
            <component :is="PrivateIconComponent" :size="18" class="icon" />
            Make Private
          </button>

          <button
            @click="$emit('clear')"
            class="btn btn-secondary"
            title="Clear selection"
          >
            <component :is="CloseIconComponent" :size="18" class="icon" />
            Clear
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { computed } from 'vue'
import { statusIcons, actionIcons } from '../../utils/iconRegistry.js'
import { Plus, Minus } from 'lucide-vue-next'

const props = defineProps({
  selectedItems: {
    type: Set,
    required: true
  }
})

const emit = defineEmits(['add-tags', 'remove-tags', 'make-public', 'make-private', 'clear'])

const selectedCount = computed(() => props.selectedItems.size)

// Icon components
const PlusIconComponent = Plus
const MinusIconComponent = Minus
const PublicIconComponent = statusIcons.public
const PrivateIconComponent = statusIcons.private
const CloseIconComponent = actionIcons.close
</script>

<style scoped>
.selection-toolbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(255, 255, 255, 0.98);
  border-top: 2px solid #4a90e2;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  backdrop-filter: blur(8px);
}

.toolbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px;
  gap: 24px;
}

.selection-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.count {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.toolbar-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn .icon {
  display: flex;
  align-items: center;
}

.btn-primary {
  background: #4a90e2;
  color: white;
}

.btn-primary:hover {
  background: #357abd;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(74, 144, 226, 0.3);
}

.btn-danger {
  background: #e74c3c;
  color: white;
}

.btn-danger:hover {
  background: #c0392b;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(231, 76, 60, 0.3);
}

.btn-success {
  background: #27ae60;
  color: white;
}

.btn-success:hover {
  background: #229954;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(39, 174, 96, 0.3);
}

.btn-warning {
  background: #f39c12;
  color: white;
}

.btn-warning:hover {
  background: #e67e22;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(243, 156, 18, 0.3);
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-secondary:hover {
  background: #7f8c8d;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(149, 165, 166, 0.3);
}

.btn:active {
  transform: translateY(0);
}

/* Slide up animation */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .toolbar-content {
    flex-direction: column;
    gap: 12px;
    padding: 12px 16px;
  }

  .toolbar-actions {
    width: 100%;
    justify-content: space-between;
  }

  .btn {
    flex: 1;
    justify-content: center;
    padding: 8px 12px;
    font-size: 13px;
  }
}
</style>
