import { watch, nextTick, onBeforeUnmount } from 'vue'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Dialog behaviour for hand-built modals: Escape closes, Tab stays inside,
 * focus moves in on open and returns to the trigger on close.
 * @param {() => boolean} isOpen  getter for the open state
 * @param {import('vue').Ref<HTMLElement|null>} contentRef  the dialog element
 * @param {() => void} close
 */
export function useModalA11y(isOpen, contentRef, close) {
  let previouslyFocused = null

  function onKeydown(e) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      close()
      return
    }
    if (e.key !== 'Tab' || !contentRef.value) return
    const items = [...contentRef.value.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  watch(isOpen, async (open) => {
    if (typeof document === 'undefined') return
    if (open) {
      previouslyFocused = document.activeElement
      document.addEventListener('keydown', onKeydown, true)
      await nextTick()
      const el = contentRef.value
      if (el && !el.contains(document.activeElement)) {
        (el.querySelector('[autofocus]') || el.querySelector(FOCUSABLE) || el).focus?.()
      }
    } else {
      document.removeEventListener('keydown', onKeydown, true)
      previouslyFocused?.focus?.()
      previouslyFocused = null
    }
  }, { immediate: true, flush: 'post' })

  onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown, true))
}
