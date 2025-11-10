<!--
  QueryNode Component
  Spec: 007-collection-visibility-model
  Tasks: T048, T049
  
  Recursive component for building nested boolean queries.
  Supports AND/OR/NOT operators with arbitrary nesting depth.
  
  Props:
  - modelValue: Current query node (AST)
  - depth: Current nesting depth (for indentation)
  
  Emits:
  - update:modelValue: When query node changes
-->

<template>
  <div v-if="depth < 5" :class="['query-node', `depth-${depth}`]">
    <!-- Operator Selection -->
    <div class="node-header">
      <select v-model="operator" @change="handleOperatorChange" class="operator-select">
        <option value="AND">AND</option>
        <option value="OR">OR</option>
        <option value="NOT">NOT</option>
      </select>
      
      <button 
        v-if="depth > 0" 
        @click="$emit('remove')"
        class="btn-remove"
        type="button"
      >
        Remove
      </button>
    </div>

    <!-- NOT Operator (single operand) -->
    <div v-if="operator === 'NOT'" class="not-operand">
      <div class="operand-controls">
        <select v-model="notOperandType" @change="handleNotOperandTypeChange" class="operand-type-select">
          <option value="tag">Tag</option>
          <option value="group">Group</option>
        </select>
      </div>
      
      <TagInput
        v-if="notOperandType === 'tag'"
        v-model="notTagValue"
        @update:modelValue="updateNotTag"
        placeholder="Tag to exclude (without #)"
      />
      
      <QueryNode
        v-else
        v-model="notOperand"
        @update:modelValue="updateNotOperand"
        :depth="depth + 1"
      />
    </div>

    <!-- AND/OR Operators (multiple operands) -->
    <div v-else class="operands-list">
      <div 
        v-for="(operand, index) in operands"
        :key="index"
        class="operand-item"
      >
        <div class="operand-controls">
          <select 
            v-model="operandTypes[index]" 
            @change="handleOperandTypeChange(index)"
            class="operand-type-select"
          >
            <option value="tag">Tag</option>
            <option value="group">Group</option>
          </select>
          
          <button
            @click="removeOperand(index)"
            class="btn-remove-small"
            type="button"
            :disabled="operands.length <= 1"
          >
            <X :size="20" />
          </button>
        </div>

        <TagInput
          v-if="operandTypes[index] === 'tag'"
          :model-value="operand.value"
          @update:model-value="(val) => updateOperandTag(index, val)"
          placeholder="Tag name (without #)"
        />
        
        <QueryNode
          v-else
          :model-value="operand"
          @update:model-value="(val) => updateOperandGroup(index, val)"
          @remove="removeOperand(index)"
          :depth="depth + 1"
        />
      </div>

      <button @click="addOperand" class="btn-add" type="button">
        + Add {{ operator }} condition
      </button>
    </div>
  </div>
  <div v-else class="max-depth-warning">
    <p>Maximum nesting depth reached (5 levels)</p>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, defineOptions } from 'vue';
import { X } from 'lucide-vue-next';
import TagInput from './TagInput.vue';

// Define component name for recursive self-reference
defineOptions({
  name: 'QueryNode'
});

const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  },
  depth: {
    type: Number,
    default: 0
  }
});

const emit = defineEmits(['update:modelValue', 'remove']);

// Internal state
const operator = ref(props.modelValue.operator || 'AND');
const operands = ref(props.modelValue.operands || [{ type: 'tag', value: '' }]);
const operandTypes = ref([]);
const notOperand = ref(props.modelValue.operand || { type: 'tag', value: '' });
const notOperandType = ref('tag');
const notTagValue = ref('');

// Initialize
onMounted(() => {
  initializeState();
});

function initializeState() {
  if (operator.value === 'NOT') {
    if (notOperand.value.type === 'tag') {
      notOperandType.value = 'tag';
      notTagValue.value = notOperand.value.value;
    } else {
      notOperandType.value = 'group';
    }
  } else {
    // Initialize operand types
    operandTypes.value = operands.value.map(op => 
      op.type === 'tag' ? 'tag' : 'group'
    );
  }
}

/**
 * Handle operator change (AND/OR/NOT)
 */
function handleOperatorChange() {
  if (operator.value === 'NOT') {
    // Switch to NOT: single operand
    const firstOperand = operands.value[0] || { type: 'tag', value: '' };
    notOperand.value = firstOperand;
    notOperandType.value = firstOperand.type === 'tag' ? 'tag' : 'group';
    if (firstOperand.type === 'tag') {
      notTagValue.value = firstOperand.value;
    }
    emitUpdate();
  } else {
    // Switch to AND/OR: multiple operands
    if (!operands.value || operands.value.length === 0) {
      operands.value = [{ type: 'tag', value: '' }];
      operandTypes.value = ['tag'];
    }
    emitUpdate();
  }
}

/**
 * Handle NOT operand type change
 */
function handleNotOperandTypeChange() {
  if (notOperandType.value === 'tag') {
    notOperand.value = { type: 'tag', value: notTagValue.value || '' };
  } else {
    notOperand.value = { operator: 'AND', operands: [{ type: 'tag', value: '' }] };
  }
  emitUpdate();
}

/**
 * Update NOT tag value
 */
function updateNotTag(value) {
  notTagValue.value = value;
  notOperand.value = { type: 'tag', value };
  emitUpdate();
}

/**
 * Update NOT operand (group)
 */
function updateNotOperand(value) {
  notOperand.value = value;
  emitUpdate();
}

/**
 * Handle operand type change (tag <-> group)
 */
function handleOperandTypeChange(index) {
  if (operandTypes.value[index] === 'tag') {
    operands.value[index] = { type: 'tag', value: '' };
  } else {
    operands.value[index] = { 
      operator: 'AND', 
      operands: [{ type: 'tag', value: '' }] 
    };
  }
  emitUpdate();
}

/**
 * Update tag operand value
 */
function updateOperandTag(index, value) {
  operands.value[index] = { type: 'tag', value };
  emitUpdate();
}

/**
 * Update group operand
 */
function updateOperandGroup(index, value) {
  operands.value[index] = value;
  emitUpdate();
}

/**
 * Add new operand
 */
function addOperand() {
  operands.value.push({ type: 'tag', value: '' });
  operandTypes.value.push('tag');
  emitUpdate();
}

/**
 * Remove operand
 */
function removeOperand(index) {
  if (operands.value.length > 1) {
    operands.value.splice(index, 1);
    operandTypes.value.splice(index, 1);
    emitUpdate();
  }
}

/**
 * Emit updated AST
 */
function emitUpdate() {
  let newValue;
  
  if (operator.value === 'NOT') {
    newValue = {
      operator: 'NOT',
      operand: notOperand.value
    };
  } else {
    newValue = {
      operator: operator.value,
      operands: [...operands.value]
    };
  }
  
  emit('update:modelValue', newValue);
}

// Watch for external changes
watch(() => props.modelValue, (newVal) => {
  operator.value = newVal.operator || 'AND';
  if (newVal.operator === 'NOT') {
    notOperand.value = newVal.operand;
  } else {
    operands.value = newVal.operands || [];
  }
  initializeState();
}, { deep: true });

</script>

<style scoped>
.query-node {
  padding: 1rem;
  background: var(--vp-c-bg);
  border: 2px solid var(--vp-c-divider);
  border-radius: 8px;
  margin-bottom: 0.75rem;
}

/* Depth-based indentation */
.query-node.depth-1 {
  margin-left: 1.5rem;
  border-color: var(--vp-c-brand-soft);
}

.query-node.depth-2 {
  margin-left: 3rem;
  border-color: var(--vp-c-text-3);
}

.query-node.depth-3 {
  margin-left: 4.5rem;
}

.node-header {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1rem;
  align-items: center;
}

.operator-select {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
}

.operator-select:focus {
  outline: none;
  border-color: var(--vp-c-brand);
}

.btn-remove {
  padding: 0.5rem 0.875rem;
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  border-radius: 6px;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-remove:hover {
  background: #f5c6cb;
}

.not-operand,
.operands-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.operand-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.operand-controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.operand-type-select {
  padding: 0.375rem 0.625rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 0.875rem;
  cursor: pointer;
}

.btn-remove-small {
  padding: 0.25rem 0.5rem;
  background: transparent;
  color: var(--vp-c-text-3);
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-remove-small:hover:not(:disabled) {
  background: #f8d7da;
  color: #721c24;
  border-color: #f5c6cb;
}

.btn-remove-small:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-add {
  padding: 0.625rem 1rem;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
  border: 1px solid var(--vp-c-brand);
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-add:hover {
  background: var(--vp-c-brand);
  color: white;
}
</style>
