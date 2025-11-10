<template>
  <div v-if="visible" class="keyboard-shortcuts-overlay" @click="close">
    <div class="shortcuts-panel" @click.stop>
      <div class="shortcuts-header">
        <h3>Keyboard Shortcuts</h3>
        <button class="close-btn" @click="close" aria-label="Close">
          <X :size="20" />
        </button>
      </div>
      <div class="shortcuts-list">
        <div class="shortcut-item">
          <kbd>Space</kbd> + <span class="action">Drag</span>
          <span class="description">Pan canvas</span>
        </div>
        <div class="shortcut-item">
          <kbd>Ctrl/Cmd</kbd> + <kbd>Z</kbd>
          <span class="description">Undo position change</span>
        </div>
        <div class="shortcut-item">
          <kbd>Ctrl/Cmd</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd>
          <span class="description">Redo</span>
        </div>
        <div class="shortcut-item">
          <kbd>Ctrl/Cmd</kbd> + <kbd>S</kbd>
          <span class="description">Save all changes</span>
        </div>
        <div class="shortcut-item">
          <kbd>ESC</kbd>
          <span class="description">Close overlays</span>
        </div>
        <div class="shortcut-item">
          <kbd>?</kbd>
          <span class="description">Show/hide this help</span>
        </div>
      </div>
      <div class="shortcuts-footer">
        <p class="hint">Click anywhere or press ESC to close</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

function close() {
  emit('close')
}

function handleKeyDown(e) {
  if (e.key === 'Escape' && props.visible) {
    close()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<style scoped>
.keyboard-shortcuts-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  backdrop-filter: blur(4px);
}

.shortcuts-panel {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  animation: slideIn 0.2s ease-out;
}

@keyframes slideIn {
  from {
    transform: translateY(-20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.shortcuts-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.shortcuts-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
}

.close-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background 0.2s, color 0.2s;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #111827;
}

.shortcuts-list {
  padding: 16px 24px;
}

.shortcut-item {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 16px;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
}

.shortcut-item:last-child {
  border-bottom: none;
}

kbd {
  display: inline-block;
  padding: 4px 8px;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Fira Mono', monospace;
  font-size: 12px;
  font-weight: 600;
  color: #374151;
  background: #f9fafb;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  white-space: nowrap;
}

.action {
  font-weight: 500;
  color: #6b7280;
}

.description {
  color: #4b5563;
  font-size: 14px;
}

.shortcuts-footer {
  padding: 16px 24px;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
  border-bottom-left-radius: 12px;
  border-bottom-right-radius: 12px;
}

.shortcuts-footer .hint {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
  text-align: center;
}

@media (max-width: 640px) {
  .shortcuts-panel {
    width: 95%;
    max-height: 90vh;
  }

  .shortcut-item {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .shortcuts-header h3 {
    font-size: 18px;
  }
}
</style>
