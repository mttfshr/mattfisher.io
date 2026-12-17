<script setup>
// The f_ status view: the generated dashboard fragment (docs/.vitepress/f-notebook/status.html), with its tabs,
// row filter and tag filter ported from the dashboard's own script. Links into /f/ go through the router.
import { ref, onMounted } from 'vue'
import { useRouter } from 'vitepress'

const props = defineProps({ html: { type: String, default: '' } })
const root = ref(null)
const router = useRouter()

onMounted(() => {
  const el = root.value
  if (!el) return
  const tabs = [...el.querySelectorAll('.fs-tabs button')]
  const panes = [...el.querySelectorAll('.pane')]
  const q = el.querySelector('#q')
  const clear = el.querySelector('#tagclear')
  const rows = [...el.querySelectorAll('tbody tr')]
  const active = new Set()

  function show(id) {
    if (!panes.some(p => p.id === id)) id = 'reference'
    tabs.forEach(b => b.classList.toggle('on', b.dataset.t === id))
    panes.forEach(p => p.classList.toggle('on', p.id === id))
  }
  function apply() {
    const text = q.value.toLowerCase()
    rows.forEach(r => {
      const t = (r.dataset.tags || '').split(' ').filter(Boolean)
      const ok = [...active].every(a => t.includes(a)) && (!text || r.textContent.toLowerCase().includes(text))
      r.classList.toggle('hide', !ok)
    })
    el.querySelectorAll('.tag').forEach(c => c.classList.toggle('on', active.has(c.dataset.tag)))
    if (clear) clear.style.display = active.size ? 'inline' : 'none'
  }

  tabs.forEach(b => { b.onclick = () => { show(b.dataset.t); history.replaceState(history.state, '', '#' + b.dataset.t) } })
  q.oninput = apply
  el.addEventListener('click', e => {
    const c = e.target.closest('.tag')
    if (c) { const t = c.dataset.tag; active.has(t) ? active.delete(t) : active.add(t); apply(); return }
    if (e.target.id === 'tagclear') { active.clear(); apply(); return }
    const a = e.target.closest('a[href^="/"]')
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && a.target !== '_blank') { e.preventDefault(); router.go(a.getAttribute('href')) }
  })
  show((location.hash || '#reference').slice(1))
  apply()
})
</script>

<template>
  <div ref="root" class="fnb fstatus" v-html="props.html"></div>
</template>
