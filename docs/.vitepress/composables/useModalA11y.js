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

  // Capture the trigger before any component code (flush 'pre') moves focus into the dialog
  watch(isOpen, (open) => {
    if (open && typeof document !== 'undefined') previouslyFocused = document.activeElement
  }, { flush: 'pre', immediate: true })

  watch(isOpen, async (open) => {
    if (typeof document === 'undefined') return
    if (open) {
      document.addEventListener('keydown', onKeydown, true)
      await nextTick()
      const el = contentRef.value
      if (el && !el.contains(document.activeElement)) {
        // Prefer an explicit autofocus, then the first field/control in the body (not the header's close button)
        const target = el.querySelector('[autofocus]')
          || el.querySelector(`.modal-body :is(input, textarea, select), .modal-body ${FOCUSABLE.split(', ').join(', .modal-body ')}`)
          || el.querySelector(FOCUSABLE)
          || el
        target.focus?.()
      }
    } else {
      document.removeEventListener('keydown', onKeydown, true)
      previouslyFocused?.focus?.()
      previouslyFocused = null
    }
  }, { immediate: true, flush: 'post' })

  // The parent may unmount the modal instead of toggling `visible`: restore focus then too
  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKeydown, true)
    previouslyFocused?.focus?.()
    previouslyFocused = null
  })
}
