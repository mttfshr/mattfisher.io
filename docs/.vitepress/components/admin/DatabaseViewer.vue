<template>
  <div class="database-viewer">
    <h2>Database Tables</h2>

    <!-- Table Selector -->
    <div class="table-selector">
      <button
        v-for="table in tables"
        :key="table"
        @click="selectedTable = table"
        :class="['table-btn', { active: selectedTable === table }]"
      >
        {{ table }}
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading">Loading data...</div>

    <!-- Error State -->
    <div v-if="error" class="error">{{ error }}</div>

    <!-- Data Display -->
    <div v-if="!loading && data.length > 0" class="data-container">
      <h3>{{ selectedTable }} ({{ data.length }} rows)</h3>
      
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th v-for="col in columns" :key="col">{{ col }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, idx) in data" :key="idx">
              <td v-for="col in columns" :key="col">
                <div class="cell-content">
                  {{ formatCell(row[col]) }}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="!loading && data.length === 0" class="empty">
      No data in {{ selectedTable }} table
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';

const tables = ['items', 'collections', 'collection_positions'];
const selectedTable = ref('items');
const data = ref([]);
const columns = ref([]);
const loading = ref(false);
const error = ref('');

async function loadTableData() {
  loading.value = true;
  error.value = '';
  
  try {
    const response = await fetch(`/api/db/table/${selectedTable.value}`);
    if (!response.ok) throw new Error('Failed to fetch data');
    
    const result = await response.json();
    data.value = result;
    
    // Extract columns from first row
    if (result.length > 0) {
      columns.value = Object.keys(result[0]);
    } else {
      columns.value = [];
    }
  } catch (err) {
    error.value = err.message;
    data.value = [];
    columns.value = [];
  } finally {
    loading.value = false;
  }
}

function formatCell(value) {
  if (value === null) return 'NULL';
  if (value === undefined) return '';
  if (typeof value === 'object') {
    return JSON.stringify(value, null, 2);
  }
  if (typeof value === 'string' && value.length > 100) {
    return value.substring(0, 100) + '...';
  }
  return value;
}

watch(selectedTable, loadTableData);
onMounted(loadTableData);
</script>

<style scoped>
.database-viewer {
  padding: 2rem;
  max-width: 100%;
}

.table-selector {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.table-btn {
  padding: 0.5rem 1rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.table-btn:hover {
  background: var(--vp-c-bg);
}

.table-btn.active {
  background: var(--vp-c-brand);
  color: white;
  border-color: var(--vp-c-brand);
}

.loading {
  padding: 2rem;
  text-align: center;
  color: var(--vp-c-text-2);
}

.error {
  padding: 1rem;
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 4px;
  color: #c33;
}

.data-container h3 {
  margin-bottom: 1rem;
  color: var(--vp-c-text-1);
}

.table-wrapper {
  overflow-x: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

thead {
  background: var(--vp-c-bg-soft);
  position: sticky;
  top: 0;
}

th {
  padding: 0.75rem;
  text-align: left;
  font-weight: 600;
  border-bottom: 2px solid var(--vp-c-divider);
  white-space: nowrap;
}

td {
  padding: 0.75rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.cell-content {
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: pre-wrap;
  font-family: monospace;
  font-size: 0.8125rem;
}

.empty {
  padding: 2rem;
  text-align: center;
  color: var(--vp-c-text-3);
  font-style: italic;
}
</style>
