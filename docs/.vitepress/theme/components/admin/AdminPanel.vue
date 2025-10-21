<template>
  <div v-if="isDevMode" class="dev-admin-panel">
    <div class="admin-header">
      <h1 class="admin-title">
        <Icon name="Settings" />
        Development Content Manager
      </h1>
      <div class="admin-subtitle">
        Visual content organization for development only
      </div>
    </div>
    
    <nav class="admin-nav">
      <button 
        v-for="section in adminSections" 
        :key="section.id"
        :class="['admin-nav-btn', { active: activeSection === section.id }]"
        @click="activeSection = section.id"
      >
        <Icon :name="section.icon" />
        {{ section.label }}
        <span v-if="section.count" class="admin-nav-count">{{ section.count }}</span>
      </button>
    </nav>
    
    <div class="admin-content">
      <!-- Pins Manager -->
      <div v-if="activeSection === 'pins'" class="admin-section">
        <PinOrganizerEnhanced 
          v-if="pinsLoaded"
          :pins="pins" 
          :collections="collections"
          @update-pins="handlePinsUpdate"
        />
        <div v-else class="loading">
          <Icon name="Loader2" class="loading-spinner" />
          Loading pins data...
        </div>
      </div>
      
      <!-- Collections Manager -->
      <div v-if="activeSection === 'collections'" class="admin-section">
        <CollectionManager 
          v-if="collectionsLoaded"
          :collections="themeCollections"
          @update-collections="handleCollectionsUpdate"
        />
        <div v-else class="loading">
          <Icon name="Loader2" class="loading-spinner" />
          Loading collections data...
        </div>
      </div>
      
      <!-- Tag Manager -->
      <div v-if="activeSection === 'tags'" class="admin-section">
        <TagManager 
          v-if="pinsLoaded"
          :pins="pins"
          :all-tags="allTags"
          :user-tags="userTags"
          @update-tags="handleTagsUpdate"
        />
      </div>
      
      <!-- System Info -->
      <div v-if="activeSection === 'system'" class="admin-section">
        <SystemInfo />
      </div>
      
      <!-- PrimeVue Test -->
      <div v-if="activeSection === 'primevue-test'" class="admin-section">
        <PrimeVueTest />
      </div>
      
      <!-- Performance Test -->
      <div v-if="activeSection === 'performance'" class="admin-section">
        <PerformanceTest />
      </div>
    </div>
  </div>
  
  <!-- Production mode fallback -->
  <div v-else class="dev-mode-only">
    <h1>Development Tools</h1>
    <p>This page is only available in development mode.</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useData } from 'vitepress'
import { usePinsData } from '../../composables/usePinsData.js'
import Icon from '../common/Icon.vue'
import PinOrganizerEnhanced from './PinOrganizerEnhanced.vue'
import CollectionManager from './CollectionManager.vue'
import TagManager from './TagManager.vue'
import SystemInfo from './SystemInfo.vue'
import PrimeVueTest from './PrimeVueTest.vue'
import PerformanceTest from './PerformanceTest.vue'

const { theme } = useData()

// Use the pins data composable for real VitePress data
const { 
  pins, 
  contentTypes, 
  allTags, 
  userTags, 
  sections 
} = usePinsData()

// Development mode detection
const isDevMode = computed(() => import.meta.env.DEV || false)

// Admin interface state
const activeSection = ref('pins')

// Data loading states
const pinsLoaded = computed(() => pins.value && pins.value.length > 0)
const collectionsLoaded = computed(() => themeCollections.value && themeCollections.value.length > 0)

// Collections from theme data
const themeCollections = computed(() => theme.value.collections || [])

// Collections array for PinOrganizer (extracted from pins data)
const collections = computed(() => {
  const collectionsSet = new Set()
  pins.value.forEach(pin => {
    if (pin.collections && Array.isArray(pin.collections)) {
      pin.collections.forEach(collection => collectionsSet.add(collection))
    }
  })
  return Array.from(collectionsSet).sort()
})

// Admin sections configuration with real data counts
const adminSections = computed(() => [
  {
    id: 'pins',
    label: 'Pin Organizer',
    icon: 'Pin',
    count: pins.value?.length || null
  },
  {
    id: 'collections',
    label: 'Collections',
    icon: 'FolderOpen',
    count: themeCollections.value?.length || null
  },
  {
    id: 'tags',
    label: 'Tag Manager',
    icon: 'Tags',
    count: allTags.value?.length || null
  },
  {
    id: 'system',
    label: 'System Info',
    icon: 'Info',
    count: null
  },
  {
    id: 'primevue-test',
    label: 'PrimeVue Test',
    icon: 'TestTube',
    count: null
  },
  {
    id: 'performance',
    label: 'Performance',
    icon: 'Zap',
    count: null
  }
])

// Lifecycle
onMounted(() => {
  if (isDevMode.value) {
    console.log('🎯 AdminPanel initialized with real data:', {
      pins: pins.value.length,
      collections: collections.value.length,
      tags: allTags.value.length,
      contentTypes: contentTypes.value.length
    })
  }
})

// Event handlers
async function handlePinsUpdate(updatedPins) {
  try {
    console.log('⚙️ Pin update requested...', { count: updatedPins.length })
    
    // TODO: Implement file system write operations
    // For now, just log the update request
    console.log('⚠️ File system updates not yet implemented')
    console.log('📝 Would write updated pins to source files')
    
  } catch (error) {
    console.error('Error updating pins:', error)
  }
}

async function handleCollectionsUpdate(updatedCollections) {
  try {
    console.log('⚙️ Collection update requested...', { count: updatedCollections.length })
    
    // TODO: Implement file system write operations
    console.log('⚠️ File system updates not yet implemented')
    console.log('📝 Would write updated collections to source files')
    
  } catch (error) {
    console.error('Error updating collections:', error)
  }
}

async function handleTagsUpdate(updatedTags) {
  try {
    console.log('⚙️ Tag update requested...', updatedTags)
    
    // TODO: Implement file system write operations
    console.log('⚠️ File system updates not yet implemented')
    console.log('📝 Would write updated tags to source files')
    
  } catch (error) {
    console.error('Error updating tags:', error)
  }
}
</script>

<style scoped>
.dev-admin-panel {
  min-height: 100vh;
  background: var(--surface-primary);
  color: var(--text-primary);
}

.admin-header {
  padding: var(--space-6) var(--space-6) var(--space-4);
  border-bottom: 1px solid var(--border-primary);
  background: var(--surface-secondary);
}

.admin-title {
  font-size: var(--text-2xl);
  font-weight: 600;
  margin: 0;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--text-primary);
}

.admin-subtitle {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-top: var(--space-2);
}

.admin-nav {
  display: flex;
  padding: 0 var(--space-6);
  gap: var(--space-2);
  background: var(--surface-secondary);
  border-bottom: 1px solid var(--border-primary);
}

.admin-nav-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: var(--text-sm);
  font-weight: 500;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: var(--transition-fast);
}

.admin-nav-btn:hover {
  color: var(--text-primary);
  background: var(--surface-primary);
}

.admin-nav-btn.active {
  color: var(--accent-primary);
  border-bottom-color: var(--accent-primary);
}

.admin-nav-count {
  background: var(--surface-primary);
  color: var(--text-tertiary);
  font-size: var(--text-xs);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  min-width: 20px;
  text-align: center;
}

.admin-content {
  padding: var(--space-6);
}

.admin-section {
  max-width: 1200px;
  margin: 0 auto;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-8);
  color: var(--text-secondary);
}

.loading-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.dev-mode-only {
  padding: var(--space-8);
  text-align: center;
  color: var(--text-secondary);
}

.dev-mode-only h1 {
  color: var(--text-primary);
  margin-bottom: var(--space-4);
}
</style>
