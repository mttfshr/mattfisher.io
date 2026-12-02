<template>
  <Transition name="fade">
    <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-content" ref="modalRef" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
        <div class="modal-header">
          <h2 id="modal-title">Merge Tags</h2>
          <button @click="$emit('close')" class="close-button">
            <X :size="20" />
          </button>
        </div>

        <div class="modal-body">
          <p class="description">
            Select which tag to keep. All other tags will be replaced with the target tag.
          </p>

          <div class="tags-to-merge">
            <h3>Tags to merge:</h3>
            <div class="tag-list">
              <span v-for="tag in tags" :key="tag" class="tag">#{{ tag }}</span>
            </div>
          </div>

          <div class="target-selection">
            <h3>Keep this tag:</h3>
            <div class="radio-group">
              <label
                v-for="tag in tags"
                :key="tag"
                class="radio-option"
              >
                <input
                  type="radio"
                  v-model="targetTag"
                  :value="tag"
                />
                <span class="tag-name">#{{ tag }}</span>
              </label>
            </div>
          </div>

          <div v-if="targetTag" class="preview">
            <h3>Preview:</h3>
            <div class="preview-content">
              <div class="preview-row">
                <span class="preview-label">Tags to remove:</span>
                <div class="tag-list">
                  <span
                    v-for="tag in tagsToRemove"
                    :key="tag"
                    class="tag tag-remove"
                  >#{{ tag }}</span>
                </div>
              </div>
              <div class="preview-row">
                <span class="preview-label">Target tag:</span>
                <span class="tag tag-keep">#{{ targetTag }}</span>
              </div>
              <p class="warning">
                <AlertTriangle :size="16" />
                <span>All items with {{ tagsToRemove.join(', ') }} will be updated to use #{{ targetTag }}</span>
              </p>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="$emit('close')" class="btn btn-secondary">Cancel</button>
          <button
            @click="handleMerge"
            :disabled="!targetTag"
            class="btn btn-primary"
          >
            Merge Tags
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { useModalA11y } from '../../composables/useModalA11y.js'
import { ref, computed, watch } from 'vue'
import { X, AlertTriangle } from 'lucide-vue-next'

const props = defineProps({
  visible: {
    type: Boolean,
    required: true
  },
  tags: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['close', 'merge'])

const modalRef = ref(null)
useModalA11y(() => props.visible, modalRef, () => emit('close'))

const targetTag = ref('')

const tagsToRemove = computed(() => {
  return props.tags.filter(tag => tag !== targetTag.value)
})

function handleMerge() {
  if (!targetTag.value) return
  emit('merge', targetTag.value)
}

// Reset when modal opens
watch(() => props.visible, (visible) => {
  if (visible) {
    // Default to first tag
    targetTag.value = props.tags[0] || ''
  }
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.close-button {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
}

.close-button:hover {
  background: #f0f0f0;
  color: #333;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.description {
  margin: 0 0 24px 0;
  color: #666;
  font-size: 14px;
}

.tags-to-merge,
.target-selection,
.preview {
  margin-bottom: 24px;
}

h3 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  background: #e0e0e0;
  color: #333;
}

.tag-remove {
  background: #ffebee;
  color: #c62828;
  border: 1px solid #ef9a9a;
}

.tag-keep {
  background: #e8f5e9;
  color: #2e7d32;
  border: 1px solid #81c784;
}

.radio-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.radio-option:hover {
  background: #f8f9fa;
  border-color: #4a90e2;
}

.radio-option input[type="radio"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.tag-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.preview {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid #4a90e2;
}

.preview-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.preview-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.preview-label {
  font-size: 13px;
  color: #666;
  font-weight: 600;
}

.warning {
  margin: 8px 0 0 0;
  padding: 12px;
  background: #fff9e6;
  border-left: 3px solid #f57c00;
  color: #e65100;
  font-size: 13px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.warning span {
  flex: 1;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e0e0e0;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: #4a90e2;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #357abd;
}

.btn-secondary {
  background: #e0e0e0;
  color: #333;
}

.btn-secondary:hover {
  background: #d0d0d0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
