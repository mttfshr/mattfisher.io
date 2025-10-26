<!-- Test component to verify PrimeVue integration -->
<template>
  <div v-if="isDevMode" class="primevue-test">
    <h2>PrimeVue Integration Test</h2>
    
    <!-- Test basic DataTable -->
    <div class="test-section">
      <h3>DataTable Test</h3>
      <PrimeDataTable :value="testData" paginator :rows="5">
        <PrimeColumn field="name" header="Name" sortable />
        <PrimeColumn field="type" header="Type" sortable />
        <PrimeColumn field="count" header="Count" sortable />
      </PrimeDataTable>
    </div>
    
    <!-- Test basic input -->
    <div class="test-section">
      <h3>Input Test</h3>
      <PrimeInputText v-model="testInput" placeholder="Test PrimeVue input" />
      <p>Input value: {{ testInput }}</p>
    </div>
    
    <!-- Test button -->
    <div class="test-section">
      <h3>Button Test</h3>
      <PrimeButton 
        label="Test Button" 
        icon="pi pi-check" 
        @click="testButtonClick"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const isDevMode = computed(() => import.meta.env.DEV || false);

const testInput = ref('');

const testData = ref([
  { name: 'Pins', type: 'Content', count: 4575 },
  { name: 'Collections', type: 'Organization', count: 50 },
  { name: 'Tags', type: 'Metadata', count: 120 },
  { name: 'Workbook', type: 'Content', count: 49 },
  { name: 'Notes', type: 'Content', count: 25 }
]);

const testButtonClick = () => {
  alert('PrimeVue button working!');
};
</script>

<style scoped>
.primevue-test {
  padding: var(--space-6);
  max-width: 800px;
}

.test-section {
  margin-bottom: var(--space-8);
  padding: var(--space-4);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-md);
}

.test-section h3 {
  margin-top: 0;
  margin-bottom: var(--space-4);
  color: var(--text-primary);
}
</style>
