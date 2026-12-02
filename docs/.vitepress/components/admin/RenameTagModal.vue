<template>
  <Transition name="fade">
    <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-content" ref="modalRef" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
        <div class="modal-header">
          <h2 id="modal-title">Rename Tag</h2>
          <button @click="$emit('close')" class="close-button">
            <X :size="20" />
          </button>
        </div>

        <div class="modal-body">
          <div class="current-tag">
            <label>Current tag:</label>
            <span class="tag">#{{ tag }}</span>
          </div>

          <div class="new-tag-input">
            <label for="new-tag">New tag name:</label>
            <input
              id="new-tag"
              v-model="newTagName"
              type="text"
              placeholder="Enter new tag name..."
              @keyup.enter="handleRename"
              ref="inputRef"
              class="input"
            />
            <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
            <p v-if="normalizedTag && normalizedTag !== newTagName" class="hint">
              Will be saved as: #{{ normalizedTag }}
            </p>
          </div>

          <div v-if="normalizedTag" class="preview">
            <h3>Preview:</h3>
            <div class="preview-content">
              <div class="rename-flow">
                <span class="tag tag-old">#{{ tag }}</span>
                <ArrowRight :size="18" class="arrow" />
                <span class="tag tag-new">#{{ normalizedTag }}</span>
              </div>
              <p class="info">
                All items with #{{ tag }} will be updated to #{{ normalizedTag }}
              </p>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="$emit('close')" class="btn btn-secondary">Cancel</button>
          <button
            @click="handleRename"
            :disabled="!canRename"
            class="btn btn-primary"
          >
            Rename Tag
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { useModalA11y } from '../../composables/useModalA11y.js'
import { ref, computed, watch, nextTick } from 'vue'
import { X, ArrowRight } from 'lucide-vue-next'
import { normalizeTag, validateTag } from '../../utils/tagUtils.js'

const props = defineProps({
  visible: {
    type: Boolean,
    required: true
  },
  tag: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['close', 'rename'])

const modalRef = ref(null)
useModalA11y(() => props.visible, modalRef, () => emit('close'))

const newTagName = ref('')
const inputRef = ref(null)
const errorMessage = ref('')

const normalizedTag = computed(() => {
  if (!newTagName.value) return ''
  return normalizeTag(newTagName.value)
})

const canRename = computed(() => {
  if (!normalizedTag.value) return false
  if (normalizedTag.value === props.tag) {
    errorMessage.value = 'New tag name is the same as current'
    return false
  }

  const validationError = validateTag(normalizedTag.value)
  if (validationError) {
    errorMessage.value = validationError
    return false
  }

  errorMessage.value = ''
  return true
})

function handleRename() {
  if (!canRename.value) return

  emit('rename', props.tag, normalizedTag.value)
}

// Focus input when modal opens
watch(() => props.visible, (visible) => {
  if (visible) {
    newTagName.value = props.tag
    errorMessage.value = ''
    nextTick(() => {
      inputRef.value?.focus()
      inputRef.value?.select()
    })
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
  max-width: 500px;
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

.current-tag,
.new-tag-input {
  margin-bottom: 24px;
}

.current-tag label,
.new-tag-input label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.tag {
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  background: #e0e0e0;
  color: #333;
}

.tag-old {
  background: #ffebee;
  color: #c62828;
}

.tag-new {
  background: #e8f5e9;
  color: #2e7d32;
}

.input {
  width: 100%;
  padding: 10px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 16px;
  transition: border-color 0.2s;
}

.input:focus {
  outline: none;
  border-color: #4a90e2;
}

.error-message {
  margin: 8px 0 0 0;
  color: #c62828;
  font-size: 13px;
}

.hint {
  margin: 8px 0 0 0;
  color: #666;
  font-size: 13px;
  font-style: italic;
}

.preview {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  margin-top: 24px;
}

h3 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.preview-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rename-flow {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: white;
  border-radius: 6px;
}

.arrow {
  flex-shrink: 0;
  color: #999;
}

.info {
  margin: 0;
  font-size: 13px;
  color: #666;
  padding: 8px 12px;
  background: #e3f2fd;
  border-left: 3px solid #4a90e2;
  border-radius: 4px;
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
