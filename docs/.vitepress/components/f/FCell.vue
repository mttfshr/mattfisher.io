<script setup>
// <FCell id="cgl"/>: a live cell that runs a NumPy mirror from f_ in Pyodide, inside a module Web
// Worker. Pyodide loads only after the Run click. This is the NumPy mirror, not the Max patch.
import { ref, reactive, onBeforeUnmount } from 'vue'

const props = defineProps({ id: { type: String, required: true } })

const state = ref('idle') // idle | loading | ready | running | paused | error
const status = ref('')
const fps = ref(0)
const cell = ref(null)
const params = reactive({})
const canvas = ref(null)
let worker = null

async function start() {
  state.value = 'loading'
  status.value = 'fetching cell definition'
  try {
    const cells = await (await fetch('/f-notebook/cells.json')).json()
    cell.value = cells[props.id]
    if (!cell.value) throw new Error('unknown cell: ' + props.id)
    for (const [k, v] of Object.entries(cell.value.params)) params[k] = v.default
    worker = new Worker('/f-notebook/worker.js', { type: 'module' })
    worker.onmessage = onMessage
    worker.onerror = (e) => fail(e.message || 'worker failed to start')
    worker.postMessage({ type: 'init', cell: JSON.parse(JSON.stringify(cell.value)), params: { ...params } })
  } catch (e) {
    fail(String(e))
  }
}

function fail(text) {
  state.value = 'error'
  status.value = text
}

function onMessage(e) {
  const m = e.data
  if (m.type === 'status') status.value = m.text
  else if (m.type === 'error') fail(m.text)
  else if (m.type === 'ready') {
    status.value = `loaded in ${(m.loadMs / 1000).toFixed(1)} s`
    state.value = 'running'
    worker.postMessage({ type: 'run' })
  } else if (m.type === 'frame') {
    draw(new Uint8Array(m.rgb), m.n)
    fps.value = Math.round(1000 / m.ms)
    worker.postMessage({ type: 'ack' })
  }
}

function draw(rgb, n) {
  const c = canvas.value
  if (!c) return
  const px = new Uint8ClampedArray(n * n * 4)
  for (let i = 0; i < n * n; i++) {
    px[i * 4] = rgb[i * 3]
    px[i * 4 + 1] = rgb[i * 3 + 1]
    px[i * 4 + 2] = rgb[i * 3 + 2]
    px[i * 4 + 3] = 255
  }
  c.getContext('2d').putImageData(new ImageData(px, n, n), 0, 0)
}

function sendParams() {
  worker?.postMessage({ type: 'params', params: { ...params } })
}
function toggle() {
  if (state.value === 'running') { worker.postMessage({ type: 'pause' }); state.value = 'paused' }
  else if (state.value === 'paused') { worker.postMessage({ type: 'run' }); state.value = 'running' }
}
function reseed() {
  worker?.postMessage({ type: 'reset', seed: Math.floor(Math.random() * 1e6) })
}

onBeforeUnmount(() => worker?.terminate())
</script>

<template>
  <figure class="fcell">
    <figcaption class="fcell-label">
      NumPy mirror of <code>f_{{ id }}</code>, running in your browser (Pyodide). Not the Max patch;
      it is the offline math the patch is checked against, so look and speed differ.
    </figcaption>
    <div v-if="state === 'idle'" class="fcell-start">
      <button @click="start">Run</button>
      <span class="fcell-hint">Downloads about 15 MB the first time (Python and NumPy).</span>
    </div>
    <div v-else class="fcell-body">
      <canvas ref="canvas" :width="cell?.size || 256" :height="cell?.size || 256" class="fcell-canvas" />
      <div class="fcell-side">
        <template v-if="cell">
          <label v-for="(spec, key) in cell.params" :key="key" class="fcell-slider">
            <span>{{ key }} <b>{{ Number(params[key]).toFixed(2) }}</b></span>
            <input type="range" :min="spec.min" :max="spec.max" :step="spec.step"
                   v-model.number="params[key]" @input="sendParams" :disabled="state === 'loading'" />
          </label>
        </template>
        <div class="fcell-buttons">
          <button @click="toggle" :disabled="state !== 'running' && state !== 'paused'">
            {{ state === 'paused' ? 'Resume' : 'Pause' }}
          </button>
          <button @click="reseed" :disabled="state !== 'running' && state !== 'paused'">Reseed</button>
        </div>
        <div class="fcell-status" :class="{ err: state === 'error' }">
          {{ status }}<span v-if="state === 'running'"> &middot; {{ fps }} fps</span>
        </div>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.fcell { margin: 1.5rem 0; padding: 1rem; border: 1px solid var(--fnb-line, #8883); border-radius: 6px; background: var(--fnb-tint, transparent); }
.fcell-label { font-size: 0.8rem; line-height: 1.5; color: var(--fnb-muted, inherit); margin-bottom: 0.9rem; }
.fcell-body { display: flex; flex-wrap: wrap; gap: 1rem; }
.fcell-canvas { width: 384px; max-width: 100%; aspect-ratio: 1; background: #000; image-rendering: pixelated; border-radius: 3px; }
.fcell-side { display: flex; flex-direction: column; gap: 0.7rem; min-width: 200px; flex: 1; }
.fcell-slider { display: flex; flex-direction: column; gap: 0.15rem; font-size: 0.78rem; font-family: var(--font-mono); color: var(--fnb-muted, inherit); }
.fcell-slider b { color: var(--fnb-strong, inherit); font-weight: 500; }
.fcell-buttons { display: flex; gap: 0.5rem; }
.fcell button { padding: 0.3rem 0.9rem; font: inherit; font-size: 0.85rem; border: 1px solid var(--fnb-line, #888); border-radius: 4px; background: transparent; color: var(--fnb-strong, inherit); cursor: pointer; }
.fcell button:hover:not(:disabled) { background: var(--fnb-tint, #8883); }
.fcell button:disabled { opacity: 0.4; cursor: default; }
.fcell-hint { margin-left: 0.75rem; font-size: 0.8rem; color: var(--fnb-muted, inherit); }
.fcell-status { font-size: 0.75rem; font-family: var(--font-mono); color: var(--fnb-muted, inherit); }
.fcell-status.err { color: #e08a8a; }
</style>
