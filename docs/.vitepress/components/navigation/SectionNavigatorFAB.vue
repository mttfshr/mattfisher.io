<template>
  <div class="section-navigator-fab">
    <button
      class="fab-main"
      :class="{ 'expanded': isExpanded }"
      @click="toggleExpanded"
      aria-label="Site navigation"
    >
      <Home v-if="!isExpanded" :size="24" class="fab-icon" />
      <X v-else :size="20" class="fab-icon fab-icon-close" />
    </button>

    <transition name="fab-menu">
      <div v-if="isExpanded" class="fab-menu">
        <a
          v-for="section in sections"
          :key="section.value"
          :href="section.href"
          class="fab-option"
          :class="{ 'active': isActiveSection(section.value) }"
        >
          <component :is="section.icon" :size="18" class="fab-option-icon" />
          <span class="fab-option-label">{{ section.label }}</span>
        </a>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vitepress';
import { useDevMode } from '@composables/useDevMode.js';
import { Home, X, Package, Folder, ClipboardList, Notebook, Settings } from 'lucide-vue-next';

const route = useRoute();
const { isDev } = useDevMode();

const isExpanded = ref(false);

function toggleExpanded() {
  isExpanded.value = !isExpanded.value;
}

// Define site sections
const baseSections = [
  { value: 'home', label: 'Home', icon: Home, href: '/' },
  { value: 'items', label: 'Items', icon: Package, href: '/items/' },
  { value: 'collections', label: 'Collections', icon: Folder, href: '/collections/' },
  { value: 'log', label: 'Log', icon: ClipboardList, href: '/log/' },
  { value: 'notes', label: 'Notes', icon: Notebook, href: '/notes/' }
];

// Add admin section in dev mode
const sections = computed(() => {
  if (isDev.value) {
    return [
      ...baseSections,
      { value: 'admin', label: 'Admin', icon: Settings, href: '/admin/' }
    ];
  }
  return baseSections;
});

// Check if section is active based on current route
function isActiveSection(sectionValue) {
  const path = route.path;

  if (sectionValue === 'home') {
    return path === '/' || path === '/index.html';
  }

  return path.startsWith(`/${sectionValue}/`);
}
</script>

<style scoped>
.section-navigator-fab {
  position: relative;
}

/* Main FAB Button */
.fab-main {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--vp-c-brand);
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fab-main:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.fab-main.expanded {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}

.fab-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.fab-icon-close {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Expanded Menu */
.fab-menu {
  position: absolute;
  bottom: calc(100% + 0.75rem);
  right: 0;
  min-width: 180px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  backdrop-filter: blur(8px);
}

.fab-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: background 0.2s ease;
  border-bottom: 1px solid var(--vp-c-divider);
}

.fab-option:last-child {
  border-bottom: none;
}

.fab-option:hover {
  background: var(--vp-c-bg);
}

.fab-option.active {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
}

.fab-option-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
}

.fab-option-label {
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

/* Menu transition */
.fab-menu-enter-active,
.fab-menu-leave-active {
  transition: all 0.2s ease;
}

.fab-menu-enter-from,
.fab-menu-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.95);
}

/* Responsive */
@media (max-width: 768px) {
  .fab-main {
    width: 48px;
    height: 48px;
  }

  .fab-menu {
    min-width: 160px;
  }

  .fab-option {
    padding: 0.625rem 0.875rem;
  }

  .fab-option-label {
    font-size: 13px;
  }
}
</style>
