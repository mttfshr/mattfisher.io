<!-- Performance Test Component for PrimeVue DataTable -->
<template>
  <div v-if="isDevMode" class="performance-test">
    <h2>PrimeVue DataTable Performance Test</h2>
    
    <div class="test-controls">
      <PrimeButton 
        label="Load Test Data" 
        @click="loadTestData"
        :loading="loading"
        :disabled="testData.length > 0"
      />
      <PrimeButton 
        label="Clear Test Data" 
        @click="clearTestData"
        severity="secondary"
        :disabled="testData.length === 0"
      />
      <span class="test-status">{{ testData.length }} test records loaded</span>
    </div>
    
    <!-- Performance metrics -->
    <div v-if="performanceMetrics.length > 0" class="performance-metrics">
      <h3>Performance Metrics</h3>
      <div class="metrics-grid">
        <div v-for="metric in performanceMetrics" :key="metric.test" class="metric-card">
          <div class="metric-label">{{ metric.test }}</div>
          <div class="metric-value">{{ metric.duration }}ms</div>
          <div class="metric-description">{{ metric.description }}</div>
        </div>
      </div>
    </div>
    
    <!-- DataTable Test -->
    <div v-if="testData.length > 0" class="datatable-test">
      <h3>Virtual Scrolling Test - {{ testData.length }} Records</h3>
      
      <PrimeDataTable 
        :value="testData"
        scrollable
        scrollHeight="400px"
        :virtualScrollerOptions="{ itemSize: 50 }"
        :globalFilterFields="['title', 'url', 'type']"
        v-model:globalFilter="globalFilter"
        class="performance-datatable"
        :loading="loading"
        showGridlines
      >
        <template #header>
          <div class="test-header">
            <PrimeIconField iconPosition="left">
              <PrimeInputIcon class="pi pi-search" />
              <PrimeInputText 
                v-model="globalFilter"
                placeholder="Search test data..."
              />
            </PrimeIconField>
            <PrimeButton 
              icon="pi pi-refresh" 
              @click="measureScrollPerformance"
              label="Test Scroll Performance"
              size="small"
            />
          </div>
        </template>
        
        <PrimeColumn field="id" header="ID" headerStyle="width: 80px" />
        <PrimeColumn field="title" header="Title" sortable />
        <PrimeColumn field="type" header="Type" headerStyle="width: 100px" />
        <PrimeColumn field="url" header="URL" />
        <PrimeColumn field="timestamp" header="Created" headerStyle="width: 180px" />
      </PrimeDataTable>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const isDevMode = computed(() => import.meta.env.DEV || false)

// State
const testData = ref([])
const loading = ref(false)
const globalFilter = ref('')
const performanceMetrics = ref([])

// Generate test data that simulates your pins structure
const generateTestData = (count) => {
  const types = ['spotify', 'youtube', 'vimeo', 'pinterest', 'general']
  const data = []
  
  const start = performance.now()
  
  for (let i = 1; i <= count; i++) {
    data.push({
      id: i,
      title: `Test Pin ${i} - ${Math.random().toString(36).substring(7)}`,
      url: `https://example.com/pin/${i}`,
      type: types[Math.floor(Math.random() * types.length)],
      timestamp: new Date(Date.now() - Math.random() * 31536000000).toISOString().split('T')[0],
      collections: Math.random() > 0.5 ? [`Collection ${Math.floor(Math.random() * 10) + 1}`] : [],
      description: `Test description for pin ${i}. This simulates the typical content structure.`
    })
  }
  
  const end = performance.now()
  
  performanceMetrics.value.push({
    test: 'Data Generation',
    duration: Math.round(end - start),
    description: `Generated ${count} test records`
  })
  
  return data
}

// Load test data matching your pin count
const loadTestData = async () => {
  loading.value = true
  
  try {
    const start = performance.now()
    
    // Generate 4,575 test records to match your actual pin count
    testData.value = generateTestData(4575)
    
    const end = performance.now()
    
    performanceMetrics.value.push({
      test: 'DataTable Rendering',
      duration: Math.round(end - start),
      description: 'Time to render 4,575 records with virtual scrolling'
    })
    
    // Test filter performance
    setTimeout(() => {
      measureFilterPerformance()
    }, 100)
    
  } finally {
    loading.value = false
  }
}

// Test filter performance
const measureFilterPerformance = () => {
  const start = performance.now()
  globalFilter.value = 'Test Pin 1000'
  
  setTimeout(() => {
    const end = performance.now()
    performanceMetrics.value.push({
      test: 'Global Filter',
      duration: Math.round(end - start),
      description: 'Filter response time for specific search'
    })
    
    // Reset filter
    setTimeout(() => {
      globalFilter.value = ''
    }, 1000)
  }, 50)
}

// Test scroll performance
const measureScrollPerformance = () => {
  const start = performance.now()
  
  // Simulate rapid scrolling
  const tableElement = document.querySelector('.performance-datatable .p-datatable-scrollable-body')
  if (tableElement) {
    tableElement.scrollTop = 5000
    
    setTimeout(() => {
      tableElement.scrollTop = 10000
      
      setTimeout(() => {
        const end = performance.now()
        performanceMetrics.value.push({
          test: 'Virtual Scroll',
          duration: Math.round(end - start),
          description: 'Scroll performance through large dataset'
        })
        
        // Scroll back to top
        tableElement.scrollTop = 0
      }, 100)
    }, 100)
  }
}

// Clear test data
const clearTestData = () => {
  testData.value = []
  globalFilter.value = ''
  performanceMetrics.value = []
}
</script>

<style scoped>
.performance-test {
  padding: var(--space-6);
  max-width: 1200px;
}

.test-controls {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
  padding: var(--space-4);
  background: var(--surface-secondary);
  border-radius: var(--radius-lg);
}

.test-status {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-left: auto;
}

.performance-metrics {
  margin-bottom: var(--space-6);
}

.performance-metrics h3 {
  margin: 0 0 var(--space-4);
  color: var(--text-primary);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-4);
}

.metric-card {
  padding: var(--space-4);
  background: var(--surface-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-md);
}

.metric-label {
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: var(--space-1);
}

.metric-value {
  font-family: var(--font-mono);
  font-size: var(--text-xl);
  color: var(--vp-c-brand);
  margin-bottom: var(--space-2);
}

.metric-description {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.datatable-test h3 {
  margin: 0 0 var(--space-4);
  color: var(--text-primary);
}

.test-header {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
}

.performance-datatable {
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

/* Ensure virtual scrolling container has proper styling */
.performance-datatable :deep(.p-datatable-scrollable-body) {
  background: var(--surface-primary);
}

.performance-datatable :deep(.p-datatable-tbody > tr) {
  border-bottom: 1px solid var(--border-secondary);
}

.performance-datatable :deep(.p-datatable-tbody > tr:hover) {
  background: var(--surface-secondary);
}
</style>
