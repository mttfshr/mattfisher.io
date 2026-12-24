<script setup>
// <FCell id="cgl"/>: a live cell that runs a NumPy mirror from f_ in Pyodide, inside a module Web
// Worker. Pyodide loads only after the Run click. This is the NumPy mirror, not the Max patch.
import { ref, reactive, onBeforeUnmount } from 'vue'

const props = defineProps({ id: { type: String, required: true } })

const state = ref('idle') // idle | loading | ready | running | paused | error
const status = ref('')
const fps = ref(0)
const infoText = ref('')
const source = ref('')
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
    source.value = cell.value.inputs ? cell.value.inputs.default : ''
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
    fps.value = Math.min(cell.value.fps || Infinity, Math.round(1000 / m.ms))
    if (m.info !== undefined && m.info !== '') infoText.value = m.info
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

function toSlider(spec, v) {
  const lo = Math.log(spec.min), hi = Math.log(spec.max)
  return (Math.log(Math.max(v, spec.min)) - lo) / (hi - lo)
}
function fromSlider(key, spec, x) {
  const lo = Math.log(spec.min), hi = Math.log(spec.max)
  params[key] = Math.exp(lo + (hi - lo) * Number(x))
  sendParams()
}
function sendParams() {
  worker?.postMessage({ type: 'params', params: { ...params } })
}
function sendSource() {
  worker?.postMessage({ type: 'source', name: source.value })
}
function fire(id) {
  worker?.postMessage({ type: 'event', id })
}
const live = () => state.value === 'running' || state.value === 'paused'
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
    <figcaption class="fcell-cap">
      <span class="fcell-id">f_{{ id }} &middot; NumPy mirror (Pyodide) &middot; not the Max patch</span>
      <span class="fcell-readout" :class="{ err: state === 'error' }">
        <template v-if="state === 'error'">{{ status }}</template>
        <template v-else-if="state === 'loading'">{{ status }}&hellip;</template>
        <template v-else-if="state === 'running'"><span v-if="infoText">{{ infoText }} &middot; </span>{{ fps }} fps</template>
        <template v-else-if="state === 'paused'">paused</template>
      </span>
    </figcaption>
    <div class="fcell-body">
      <div class="fcell-stage">
        <canvas ref="canvas" :width="cell?.size || 256" :height="cell?.size || 256" class="fcell-canvas" />
        <div v-if="state === 'idle'" class="fcell-start">
          <button @click="start">Run</button>
          <span class="fcell-hint">Downloads about 15 MB the first time (Python and NumPy).</span>
        </div>
      </div>
      <div class="fcell-side" :class="{ off: !cell }">
        <template v-if="cell">
          <label v-if="cell.inputs" class="fcell-slider">
            <span class="fcell-row"><span>input</span></span>
            <select v-model="source" @change="sendSource" :disabled="state === 'loading' || state === 'error'">
              <option v-for="s in cell.inputs.sources" :key="s" :value="s">{{ s }}</option>
            </select>
          </label>
          <label v-for="(spec, key) in cell.params" :key="key" class="fcell-slider">
            <template v-if="spec.type === 'choice'">
              <span class="fcell-row"><span>{{ spec.label || key }}</span></span>
              <select v-model="params[key]" @change="sendParams" :disabled="state === 'loading' || state === 'error'">
                <option v-for="o in spec.options" :key="o" :value="o">{{ o }}</option>
              </select>
            </template>
            <template v-else>
              <span class="fcell-row"><span>{{ spec.label || key }}</span><b>{{ Number(params[key]).toFixed(2) }}</b></span>
              <input v-if="spec.scale === 'log'" type="range" min="0" max="1" step="0.001"
                     :value="toSlider(spec, params[key])" @input="fromSlider(key, spec, $event.target.value)"
                     :disabled="state === 'loading' || state === 'error'" />
              <input v-else type="range" :min="spec.min" :max="spec.max" :step="spec.step"
                     v-model.number="params[key]" @input="sendParams" :disabled="state === 'loading' || state === 'error'" />
            </template>
          </label>
        </template>
        <div class="fcell-buttons" v-if="cell">
          <button @click="toggle" :disabled="!live()">{{ state === 'paused' ? 'Resume' : 'Pause' }}</button>
          <button v-if="cell.reseed" @click="reseed" :disabled="!live()">Reseed</button>
          <button v-for="b in cell.buttons || []" :key="b.id" @click="fire(b.id)" :disabled="!live()">{{ b.label }}</button>
        </div>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.fcell { margin: 1.5rem 0; font-family: 'IBM Plex Sans', var(--font-body); }
.fcell-cap {
  display: flex; justify-content: space-between; gap: 1rem; margin-bottom: 0.5rem;
  font-family: var(--font-mono); font-size: 0.72rem; line-height: 1.4; color: var(--fnb-muted, inherit);
}
.fcell-readout { white-space: nowrap; font-variant-numeric: tabular-nums; }
.fcell-readout.err { color: #e08a8a; white-space: normal; text-align: right; }

.fcell-body { display: flex; flex-wrap: wrap; gap: 1.25rem; align-items: flex-start; }
.fcell-stage {
  position: relative; width: 384px; max-width: 100%; aspect-ratio: 1; flex: none;
  background: #000; border: 1px solid var(--fnb-line, #8883); border-radius: 3px; overflow: hidden;
}
.fcell-canvas { display: block; width: 100%; height: 100%; image-rendering: pixelated; }
.fcell-start {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: 0.75rem; text-align: center; padding: 1rem;
}
.fcell-hint { font-size: 0.78rem; color: var(--fnb-muted, inherit); }

.fcell-side { display: flex; flex-direction: column; gap: 1rem; flex: 1; min-width: 200px; max-width: 280px; padding-top: 0.25rem; }
.fcell-slider { display: flex; flex-direction: column; gap: 0.35rem; font-family: var(--font-mono); font-size: 0.75rem; color: var(--fnb-muted, inherit); }
.fcell-row { display: flex; justify-content: space-between; }
.fcell-row b { font-weight: 400; color: var(--fnb-strong, inherit); font-variant-numeric: tabular-nums; }

/* thin tracks, small round thumbs, color only on hover/focus */
.fcell input[type='range'] { -webkit-appearance: none; appearance: none; width: 100%; height: 14px; background: transparent; margin: 0; cursor: pointer; }
.fcell input[type='range']::-webkit-slider-runnable-track { height: 2px; background: var(--fnb-line, #8885); border-radius: 1px; }
.fcell input[type='range']::-moz-range-track { height: 2px; background: var(--fnb-line, #8885); border-radius: 1px; }
.fcell input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none; width: 10px; height: 10px; margin-top: -4px; border-radius: 50%;
  background: var(--fnb-muted, #999); border: 0; transition: background 0.1s;
}
.fcell input[type='range']::-moz-range-thumb { width: 10px; height: 10px; border-radius: 50%; background: var(--fnb-muted, #999); border: 0; }
.fcell input[type='range']:hover::-webkit-slider-thumb, .fcell input[type='range']:focus-visible::-webkit-slider-thumb { background: var(--fnb-link, #8db3e2); }
.fcell input[type='range']:hover::-moz-range-thumb, .fcell input[type='range']:focus-visible::-moz-range-thumb { background: var(--fnb-link, #8db3e2); }
.fcell input[type='range']:focus { outline: none; }
.fcell input[type='range']:disabled { opacity: 0.4; cursor: default; }

.fcell-buttons { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.fcell select { font: inherit; font-size: 0.8rem; color: var(--fnb-strong, inherit); background: transparent; border: 1px solid var(--fnb-line, #8885); border-radius: 3px; padding: 0.2rem 0.4rem; }
.fcell button {
  padding: 0.3rem 0.85rem; font: inherit; font-size: 0.8rem; font-weight: 400; color: var(--fnb-strong, inherit);
  background: transparent; border: 1px solid var(--fnb-line, #8885); border-radius: 3px; cursor: pointer;
}
.fcell button:hover:not(:disabled) { background: var(--fnb-tint, #8883); }
.fcell button:disabled { opacity: 0.4; cursor: default; }
.fcell-start button { padding: 0.45rem 1.4rem; font-size: 0.9rem; }
</style>
