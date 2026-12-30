<!--
  AppMenu - Persistent context-aware menu for navigation

  A minimal, always-visible menu designed for right-hand thumb access.
  Provides hierarchical navigation through sections, collections, and controls.
-->

<template>
  <nav class="app-menu" :class="{ collapsed }">
    <div v-show="!collapsed" id="app-menu-content" class="menu-content">
      <!-- Menu Items -->
      <template v-for="item in menuItems" :key="item.id">
        <!-- Simple Action Item -->
        <button
          v-if="!item.children"
          class="menu-item"
          @click="handleItemClick(item)"
          :class="{ 'active': item.active }"
          :title="item.label"
        >
          <component :is="item.icon" class="item-icon" :size="18" :stroke-width="2" />
          <span class="item-label">{{ item.label }}</span>
        </button>

        <!-- Item with Submenu -->
        <div v-else class="menu-item-group">
          <button
            class="menu-item submenu-toggle"
            @click="toggleSubmenu(item.id)"
            :class="{ 'expanded': expandedSubmenu === item.id }"
            :title="item.label"
          >
            <component :is="item.icon" class="item-icon" :size="18" :stroke-width="2" />
            <span class="item-label">{{ item.label }}</span>
            <ChevronRight class="chevron" :size="16" :stroke-width="2" />
          </button>

          <!-- Submenu -->
          <transition name="submenu">
            <div v-if="expandedSubmenu === item.id" class="submenu">
              <button
                v-for="child in item.children"
                :key="child.id"
                class="submenu-item"
                @click="handleItemClick(child)"
                :class="{ 'active': child.active }"
                :title="child.label"
              >
                <component v-if="child.icon" :is="child.icon" class="item-icon" :size="16" :stroke-width="2" />
                <span class="item-label">{{ child.label }}</span>
              </button>
            </div>
          </transition>
        </div>
      </template>
    </div>

    <button
      type="button"
      class="menu-fab"
      :aria-expanded="!collapsed"
      aria-controls="app-menu-content"
      :aria-label="collapsed ? 'Open menu' : 'Collapse menu'"
      :title="collapsed ? 'Open menu' : 'Collapse menu'"
      @click="toggleCollapsed"
    >
      <Menu v-if="collapsed" :size="22" :stroke-width="2" />
      <ChevronDown v-else :size="18" :stroke-width="2" />
    </button>
  </nav>
</template>

<script setup>
import { ref, computed, inject, onMounted } from 'vue'
import { useRouter, useRoute, useData } from 'vitepress'
import { useSpatialControls } from '../../composables/useSpatialControls.js'
import { data as collectionsData } from '../../loaders/collections.data.js'
import {
  LayoutGrid,
  Folders,
  Settings,
  Grid3x3,
  List,
  Network,
  BookOpen,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  HelpCircle,
  ChevronRight,
  Eye,
  EyeOff,
  House,
  CirclePlay,
  Film,
  FlaskConical,
  AtSign,
  ListChecks,
  CodeXml,
  Menu,
  ChevronDown
} from 'lucide-vue-next'

const props = defineProps({
  isCollectionPage: {
    type: Boolean,
    default: false
  },
  currentCollectionSlug: {
    type: String,
    default: null
  },
  viewMode: {
    type: String,
    default: 'grid'
  },
  isSpatialView: {
    type: Boolean,
    default: false
  },
  isFolioView: {
    type: Boolean,
    default: false
  },
  metadataVisible: {
    type: Boolean,
    default: false
  },
  isCreateMode: {
    type: Boolean,
    default: true // Assuming we're in create mode by default for now
  }
})

const emit = defineEmits(['update:viewMode', 'update:metadataVisible'])

const router = useRouter()
const metadataAvailable = inject('globalMetadataAvailable', ref(true))
const route = useRoute()
const { theme } = useData()
const spatialControls = useSpatialControls()

const expandedSubmenu = ref(null)

// Collapsed to a button. The choice is remembered; without one, narrow screens start collapsed.
const COLLAPSED_KEY = 'app-menu-collapsed'
const collapsed = ref(false)

onMounted(() => {
  const saved = localStorage.getItem(COLLAPSED_KEY)
  collapsed.value = saved === null
    ? window.matchMedia('(max-width: 768px)').matches
    : saved === 'true'
})

function toggleCollapsed() {
  collapsed.value = !collapsed.value
  localStorage.setItem(COLLAPSED_KEY, String(collapsed.value))
}

// Collections data
const collections = computed(() => collectionsData?.collections || [])

// Detect current section from route
const currentSection = computed(() => {
  const path = route.path
  if (path.startsWith('/workbook')) return 'workbook'
  if (path.startsWith('/log')) return 'log'
  if (path.startsWith('/notes')) return 'notes'
  if (path.startsWith('/pins')) return 'pins'
  return null
})

// View modes based on section and create/show mode
const getAvailableViewsForContext = (section) => {
  // Collections
  if (props.isCollectionPage) {
    if (props.isCreateMode) {
      return [
        { value: 'grid', label: 'Grid', icon: Grid3x3 },
        { value: 'list', label: 'List', icon: List },
        { value: 'spatial', label: 'Spatial', icon: Network },
        { value: 'folio', label: 'Folio', icon: BookOpen }
      ]
    } else {
      return [
        { value: 'spatial', label: 'Spatial', icon: Network },
        { value: 'folio', label: 'Folio', icon: BookOpen }
      ]
    }
  }

  // Sections
  if (section === 'workbook') {
    if (props.isCreateMode) {
      return [
        { value: 'grid', label: 'Grid', icon: Grid3x3 },
        { value: 'list', label: 'List', icon: List },
        { value: 'spatial', label: 'Spatial', icon: Network },
        { value: 'folio', label: 'Folio', icon: BookOpen }
      ]
    } else {
      return [
        { value: 'folio', label: 'Folio', icon: BookOpen }
      ]
    }
  }

  if (section === 'pins') {
    // Pins: Grid, List, Folio (NO Spatial) - Create mode only
    return [
      { value: 'grid', label: 'Grid', icon: Grid3x3 },
      { value: 'list', label: 'List', icon: List },
      { value: 'folio', label: 'Folio', icon: BookOpen }
    ]
  }

  if (section === 'log') {
    // Log: Chronological (custom feed view) and List (grid)
    if (props.isCreateMode) {
      return [
        { value: 'chronological', label: 'Chronological', icon: List },
        { value: 'list', label: 'List', icon: Grid3x3 }
      ]
    } else {
      return [
        { value: 'chronological', label: 'Chronological', icon: List }
      ]
    }
  }

  if (section === 'notes') {
    // Notes: Filesystem (custom finder-style list) and List (grid)
    if (props.isCreateMode) {
      return [
        { value: 'filesystem', label: 'Filesystem', icon: List },
        { value: 'list', label: 'List', icon: Grid3x3 }
      ]
    } else {
      return [
        { value: 'filesystem', label: 'Filesystem', icon: List }
      ]
    }
  }

  return []
}

// Build menu structure based on context
const menuItems = computed(() => {
  const items = []

  // 1. Public destinations: always visible, never tucked in a submenu
  const onPath = (prefix) => route.path === prefix || route.path.startsWith(prefix + '/')
  items.push(
    {
      id: 'home',
      icon: House,
      label: 'Matt Fisher',
      active: route.path === '/' || route.path === '/index.html',
      action: () => jumpTo(null)
    },
    {
      id: 'demos',
      icon: CirclePlay,
      label: 'Lessons',
      active: onPath('/f/demos'),
      action: () => router.go('/f/demos.html')
    },
    {
      id: 'mirrors',
      icon: LayoutGrid,
      label: 'Mirrors',
      active: onPath('/f/mirrors') || onPath('/f/cells'),
      action: () => router.go('/f/mirrors.html')
    },
    {
      id: 'status',
      icon: ListChecks,
      label: 'Status and notes',
      action: () => jumpTo('status-and-notes')
    },
    {
      id: 'repo',
      icon: CodeXml,
      label: 'f_ on GitHub',
      action: () => window.open('https://github.com/mttfshr/f_', '_blank', 'noopener')
    }
  )

  if (theme.value.bluesky) {
    items.push({
      id: 'bluesky',
      icon: AtSign,
      label: 'Bluesky',
      action: () => window.open(theme.value.bluesky, '_blank', 'noopener')
    })
  }

  // 3. Admin (only in create mode)
  if (props.isCreateMode) {
    items.push({
      id: 'admin',
      icon: Settings,
      label: 'Admin',
      children: [
        {
          id: 'admin-collections',
          label: 'Collections',
          action: () => router.go('/admin/collections')
        },
        {
          id: 'admin-sync',
          label: 'Sync',
          action: () => router.go('/admin/sync')
        },
        {
          id: 'admin-tags',
          label: 'Tag Manager',
          action: () => router.go('/admin/tag-manager')
        },
        {
          id: 'admin-quick-pins',
          label: 'Quick Pins',
          action: () => router.go('/admin/quick-pins')
        }
      ]
    })
  }

  // 4. View mode switcher (on collection pages and applicable section pages)
  const availableViews = getAvailableViewsForContext(currentSection.value)
  if (availableViews.length > 0) {
    items.push({
      id: 'view',
      icon: availableViews.find(v => v.value === props.viewMode)?.icon || Grid3x3,
      label: 'View',
      children: availableViews.map(view => ({
        id: `view-${view.value}`,
        icon: view.icon,
        label: view.label,
        active: view.value === props.viewMode,
        action: () => selectView(view.value)
      }))
    })
  }

  // Spatial controls (only in spatial view)
  if (props.isSpatialView) {
    items.push(
      {
        id: 'zoom-in',
        icon: ZoomIn,
        label: 'Zoom In',
        action: () => spatialControls.zoomIn()
      },
      {
        id: 'zoom-out',
        icon: ZoomOut,
        label: 'Zoom Out',
        action: () => spatialControls.zoomOut()
      },
      {
        id: 'reset',
        icon: RotateCcw,
        label: 'Reset View',
        action: () => spatialControls.resetView()
      },
      {
        id: 'help',
        icon: HelpCircle,
        label: 'Keyboard Shortcuts',
        action: () => spatialControls.toggleHelp()
      }
    )
  }

  // Metadata toggle for folio view and item detail pages
  const isItemDetailPage = route.path.startsWith('/items/') && route.path !== '/items/' && route.path !== '/items/index'

  // Item pages with no metadata panel (pins show their facts on the page) turn the toggle off
  const hasMetadataPanel = isItemDetailPage && metadataAvailable.value

  if (props.isFolioView || hasMetadataPanel) {
    items.push({
      id: 'metadata',
      icon: props.metadataVisible ? Eye : EyeOff,
      label: props.metadataVisible ? 'Hide Metadata' : 'Show Metadata',
      active: props.metadataVisible,
      action: () => emit('update:metadataVisible', !props.metadataVisible)
    })
  }

  return items
})

// Home page sections: scroll when already there, else navigate to /#id
function jumpTo(id) {
  const onHome = route.path === '/' || route.path === '/index.html'
  if (onHome) {
    const el = id ? document.getElementById(id) : null
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  } else {
    router.go(id ? `/#${id}` : '/')
  }
}

function toggleSubmenu(itemId) {
  if (expandedSubmenu.value === itemId) {
    expandedSubmenu.value = null
  } else {
    expandedSubmenu.value = itemId
  }
}

function handleItemClick(item) {
  if (item.action) {
    item.action()
  }
}

function navigateToCollection(slug, defaultView = 'spatial') {
  router.go(`/collections/${slug}`)
  // Set the view mode when navigating
  emit('update:viewMode', defaultView)
}

function selectView(view) {
  emit('update:viewMode', view)
}
</script>

<style scoped>
.app-menu {
  color-scheme: light dark;
  position: fixed;
  bottom: 1rem;
  right: 1rem;
  z-index: 2000;
  min-width: 200px;
  max-width: 240px;
  background: light-dark(rgba(255, 255, 255, 0.95), rgba(26, 26, 26, 0.95));
  backdrop-filter: blur(12px);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.app-menu.collapsed {
  min-width: 0;
  border-radius: 50%;
}

.menu-fab {
  width: 100%;
  height: 2.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 0 0 12px 12px;
  cursor: pointer;
  color: var(--vp-c-text-2);
  -webkit-tap-highlight-color: transparent;
}

.menu-fab:hover {
  background: rgba(74, 144, 226, 0.08);
  color: var(--vp-c-text-1);
}

.app-menu.collapsed .menu-fab {
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  color: var(--vp-c-text-1);
}

.menu-content {
  padding: 0.5rem;
  max-height: calc(100vh - 2rem - 2.25rem - 2rem);
  max-height: calc(100dvh - 2rem - 2.25rem - 2rem);
  overflow-y: auto;
}

/* Menu Items */
.menu-item-group {
  margin-bottom: 0.125rem;
}

.menu-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
  color: var(--vp-c-text-1);
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  -webkit-tap-highlight-color: transparent;
  position: relative;
}

.menu-item:hover {
  background: rgba(74, 144, 226, 0.08);
}

.menu-item:active {
  transform: scale(0.98);
  background: rgba(74, 144, 226, 0.12);
}

.menu-item.active {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
  font-weight: 600;
}

.item-icon {
  font-size: 18px;
  width: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  opacity: 0.85;
}

.menu-item.active .item-icon {
  opacity: 1;
}

.item-label {
  flex: 1;
  font-size: 13px;
}

.chevron {
  font-size: 16px;
  color: var(--vp-c-text-3);
  transition: transform 0.2s;
  margin-left: auto;
  opacity: 0.6;
}

.menu-item.expanded .chevron {
  transform: rotate(90deg);
}

/* Submenu */
.submenu {
  padding-left: 0.5rem;
  margin-top: 0.25rem;
  margin-bottom: 0.25rem;
  overflow: hidden;
}

.submenu-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 0.75rem;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  -webkit-tap-highlight-color: transparent;
}

.submenu-item:hover {
  background: rgba(74, 144, 226, 0.06);
  color: var(--vp-c-text-1);
}

.submenu-item:active {
  transform: scale(0.98);
  background: rgba(74, 144, 226, 0.1);
}

.submenu-item.active {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
  font-weight: 600;
}

/* Submenu Animation */
.submenu-enter-active,
.submenu-leave-active {
  transition: all 0.2s ease;
}

.submenu-enter-from,
.submenu-leave-to {
  max-height: 0;
  opacity: 0;
  margin-top: 0;
  margin-bottom: 0;
}

.submenu-enter-to,
.submenu-leave-from {
  max-height: 500px;
  opacity: 1;
}

/* Scrollbar styling */
.menu-content {
  color-scheme: light dark;
  scrollbar-width: thin;
  scrollbar-color: light-dark(rgba(0, 0, 0, 0.1), rgba(255, 255, 255, 0.15)) transparent;
}

/* Mobile optimizations */
@media (max-width: 768px) {
  .app-menu:not(.collapsed) {
    min-width: 180px;
    max-width: 200px;
  }

  .menu-item {
    padding: 0.5rem 0.625rem;
  }

  .submenu-item {
    padding: 0.4rem 0.625rem;
  }

  .item-label {
    font-size: 12px;
  }

  .submenu-item {
    font-size: 12px;
  }
}

/* Touch device optimizations */
@media (hover: none) {
  .menu-item:hover,
  .submenu-item:hover {
    background: transparent;
  }
}
</style>
