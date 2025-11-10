<template>
  <div
    class="workbook-controls"
    :class="{ 'visible': controlsVisible }"
    @mousemove="showControls"
  >
    <!-- Top Bar -->
    <div class="top-bar">
      <h2 class="collection-name">{{ collectionName }}</h2>
    </div>

    <!-- Bottom Bar -->
    <div class="bottom-bar">
      <!-- Navigation -->
      <div class="navigation">
        <button
          class="nav-btn prev"
          @click="$emit('navigate-previous')"
          :disabled="!hasPrevious"
          aria-label="Previous item"
          title="Previous item (←)"
        >
          <ArrowLeft :size="20" />
        </button>

        <span class="item-counter">
          {{ current }} / {{ total }}
        </span>

        <button
          class="nav-btn next"
          @click="$emit('navigate-next')"
          :disabled="!hasNext"
          aria-label="Next item"
          title="Next item (→)"
        >
          <ArrowRight :size="20" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vitepress'
import { ArrowLeft, ArrowRight } from 'lucide-vue-next'

const props = defineProps({
  current: {
    type: Number,
    required: true
  },
  total: {
    type: Number,
    required: true
  },
  hasPrevious: {
    type: Boolean,
    default: false
  },
  hasNext: {
    type: Boolean,
    default: false
  },
  collectionName: {
    type: String,
    default: ''
  }
})

defineEmits(['navigate-previous', 'navigate-next'])

const route = useRoute()
const currentView = computed(() => route.query?.view || 'folio')

// Auto-hide controls after inactivity
const controlsVisible = ref(true)
let hideTimeout

function showControls() {
  controlsVisible.value = true
  clearTimeout(hideTimeout)

  // Hide after 3 seconds of no mouse movement
  hideTimeout = setTimeout(() => {
    controlsVisible.value = false
  }, 3000)
}

onMounted(() => {
  // Show controls initially
  showControls()
})
</script>

<style scoped>
.workbook-controls {
  position: fixed;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 1000;
}

.workbook-controls.visible {
  opacity: 1;
}

.top-bar,
.bottom-bar {
  pointer-events: auto;
}

/* Top Bar */
.top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 1rem 2rem;
  background: linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.collection-name {
  color: white;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0,0,0,0.5);
}

.exit-btn {
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
  font-size: 1.5rem;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.exit-btn:hover {
  background: rgba(255,255,255,0.25);
  transform: scale(1.05);
}

/* Bottom Bar */
.bottom-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 1rem 2rem;
  background: linear-gradient(0deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

/* Navigation */
.navigation {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-btn {
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-btn:hover:not(:disabled) {
  background: rgba(255,255,255,0.25);
  transform: scale(1.05);
}

.nav-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.item-counter {
  color: white;
  font-size: 1rem;
  font-weight: 500;
  min-width: 4rem;
  text-align: center;
  text-shadow: 0 2px 4px rgba(0,0,0,0.5);
}

/* View Switcher */
.view-switcher {
  display: flex;
  gap: 0.5rem;
  background: rgba(0,0,0,0.3);
  border-radius: 6px;
  padding: 0.25rem;
}

.view-btn {
  padding: 0.5rem 1rem;
  background: transparent;
  border: none;
  color: rgba(255,255,255,0.7);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
  font-weight: 500;
}

.view-btn:hover {
  background: rgba(255,255,255,0.1);
  color: white;
}

.view-btn.active {
  background: rgba(255,255,255,0.2);
  color: white;
}

/* Metadata Button */
.metadata-btn {
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
  font-size: 1.2rem;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.metadata-btn:hover {
  background: rgba(255,255,255,0.25);
}

.metadata-btn.active {
  background: rgba(255,255,255,0.3);
}

/* Responsive */
@media (max-width: 768px) {
  .top-bar,
  .bottom-bar {
    padding: 0.75rem 1rem;
  }

  .collection-name {
    font-size: 1rem;
  }

  .exit-btn,
  .nav-btn {
    width: 2.5rem;
    height: 2.5rem;
  }

  .item-counter {
    font-size: 0.9rem;
    min-width: 3rem;
  }

  .view-btn {
    padding: 0.4rem 0.8rem;
    font-size: 0.8rem;
  }

  .bottom-bar {
    gap: 1rem;
  }
}
</style>
