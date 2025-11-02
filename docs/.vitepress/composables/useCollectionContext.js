/**
 * Collection Context Composable
 * Provides collection context for Workbook and Idea-Space views
 *
 * Usage:
 *   const { collectionSlug, collection, mediaItems, currentItem, previousItem, nextItem } = useCollectionContext()
 */

import { computed, ref } from 'vue'
import { useRoute } from 'vitepress'

export function useCollectionContext() {
  const route = useRoute()

  // Get collection slug from ?collection= query parameter
  const collectionSlug = computed(() => route.query?.collection || null)

  // Get current item ID from route params
  const currentItemId = computed(() => {
    // Handle both /items/[slug] and /items/[id] patterns
    const param = route.params?.slug || route.params?.id
    return param ? parseInt(param) || param : null
  })

  // Collection data (will be loaded from API in dev mode, or from build-time data in production)
  const collection = ref(null)
  const allItems = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Load collection data
  async function loadCollection() {
    if (!collectionSlug.value) {
      collection.value = null
      allItems.value = []
      return
    }

    loading.value = true
    error.value = null

    try {
      // In dev mode, fetch from API
      const response = await fetch(`/api/collections/${collectionSlug.value}`)
      if (!response.ok) {
        throw new Error(`Failed to load collection: ${response.statusText}`)
      }

      const data = await response.json()
      collection.value = data

      // Get items for this collection via tag query
      const itemsResponse = await fetch('/api/items/by-tag-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tagQuery: data.tag_query })
      })

      if (!itemsResponse.ok) {
        throw new Error(`Failed to load collection items: ${itemsResponse.statusText}`)
      }

      const itemsData = await itemsResponse.json()
      allItems.value = itemsData.items || []
    } catch (err) {
      console.error('Error loading collection:', err)
      error.value = err.message
      collection.value = null
      allItems.value = []
    } finally {
      loading.value = false
    }
  }

  // Watch for collection changes
  // Note: In Vue 3 with script setup, we use watchEffect or watch
  // For now, we'll load on access. In actual component, use watchEffect
  if (collectionSlug.value && !collection.value) {
    loadCollection()
  }

  // Filter media items only (exclude pins, include video/image/sound/interactive/post/note)
  const mediaItems = computed(() => {
    if (!allItems.value || allItems.value.length === 0) return []

    const mediaTypes = ['video', 'image', 'sound', 'interactive', 'post', 'note']

    return allItems.value
      .filter(item => mediaTypes.includes(item.type))
      .sort((a, b) => {
        // Reverse chronological order
        const dateA = new Date(a.created_at || a.date || 0)
        const dateB = new Date(b.created_at || b.date || 0)
        return dateB - dateA
      })
  })

  // Current item index in media items
  const currentIndex = computed(() => {
    if (!currentItemId.value || mediaItems.value.length === 0) return -1

    return mediaItems.value.findIndex(item => {
      // Match by ID or slug
      return item.id === currentItemId.value ||
             item.slug === currentItemId.value ||
             String(item.id) === String(currentItemId.value)
    })
  })

  // Current item
  const currentItem = computed(() => {
    if (currentIndex.value === -1) return null
    return mediaItems.value[currentIndex.value]
  })

  // Previous item
  const previousItem = computed(() => {
    if (currentIndex.value <= 0) return null
    return mediaItems.value[currentIndex.value - 1]
  })

  // Next item
  const nextItem = computed(() => {
    if (currentIndex.value === -1 || currentIndex.value >= mediaItems.value.length - 1) {
      return null
    }
    return mediaItems.value[currentIndex.value + 1]
  })

  // Progress info
  const progress = computed(() => {
    if (currentIndex.value === -1 || mediaItems.value.length === 0) {
      return { current: 0, total: 0, percentage: 0 }
    }

    return {
      current: currentIndex.value + 1,
      total: mediaItems.value.length,
      percentage: Math.round(((currentIndex.value + 1) / mediaItems.value.length) * 100)
    }
  })

  return {
    // Collection info
    collectionSlug,
    collection,

    // Items
    allItems,
    mediaItems,

    // Current item
    currentItemId,
    currentIndex,
    currentItem,

    // Navigation
    previousItem,
    nextItem,

    // Progress
    progress,

    // State
    loading,
    error,

    // Methods
    loadCollection
  }
}
