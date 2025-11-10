/**
 * Composable for getting type-specific icons
 * Provides easy access to Lucide icon components based on item type
 */

import { computed } from 'vue'
import { getTypeIcon } from '@utils/iconRegistry.js'

export function useTypeIcon(type) {
  const icon = computed(() => {
    return getTypeIcon(type.value || type)
  })

  return {
    icon
  }
}
