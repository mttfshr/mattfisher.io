// Module worker for the f_ open notebook cells. Loads self-hosted Pyodide, mounts the NumPy
// mirror bundle (written by f_/build/export_notebook.py, copied by scripts/sync-f-notebook.mjs)
// and steps the cgl mirror in a loop. Messages in: init, params, reset, run, pause, ack.
// Messages out: status, ready, frame {rgb, n, ms}, error.
import { loadPyodide } from '/f-pyodide/pyodide.mjs';

let py, step, setParams, reset, running = false, inflight = false, n = 256, msEma = 0;

async function init(msg) {
  const t0 = performance.now();
  n = msg.cell.size;
  postMessage({ type: 'status', text: 'loading Pyodide' });
  py = await loadPyodide({ indexURL: '/f-pyodide/' });
  postMessage({ type: 'status', text: 'loading NumPy' });
  await py.loadPackage('numpy');
  postMessage({ type: 'status', text: 'mounting mirror' });
  py.FS.mkdirTree('/home/pyodide');
  for (const f of ['paths.py', 'gpu_sim.py', 'dft_mirror.py', msg.cell.module + '.py']) {
    py.FS.writeFile('/home/pyodide/' + f, await (await fetch('/f-notebook/mirror/' + f)).text());
  }
  const L = msg.cell.fixed.L;
  await py.runPythonAsync(`
import sys; sys.path.insert(0, '/home/pyodide')
import numpy as np, cgl_mirror as m
from gpu_sim import texture
n = ${n}; L = ${L}
p = m.Params(L=L)
st = None
def reset(seed):
    global st
    st = m.pass_stage(texture(n, n), m.seed_noise(n, n, int(seed)), np.float32(1.0), 0)
def set_params(c1, eps, rate):
    global p
    c1 = float(c1)
    # derive_c3 divides by c1 (it raises ZeroDivisionError at exactly 0). Near zero c3 is clamped
    # anyway, so keep the slider off the singularity instead of changing the mirror.
    if abs(c1) < 1e-3:
        c1 = 1e-3 if c1 >= 0 else -1e-3
    p = m.Params(c1=c1, eps=float(eps), rate=float(rate), L=L)
def frame():
    global st
    st = m.cgl_frame(st, p)
    t = m.look_encode(st, p.L, dt=p.rate)
    return (np.clip(t[..., :3], 0, 1) * 255).astype(np.uint8).tobytes()
reset(1)
`);
  step = py.globals.get('frame');
  setParams = py.globals.get('set_params');
  reset = py.globals.get('reset');
  const d = msg.params;
  setParams(d.c1, d.eps, d.rate);
  postMessage({ type: 'ready', loadMs: Math.round(performance.now() - t0) });
}

function loop() {
  if (!running) return;
  const a = performance.now();
  let proxy;
  try { proxy = step(); } catch (err) {
    running = false;
    postMessage({ type: 'error', text: String(err).split('\n').slice(-2).join(' ') });
    return;
  }
  const buf = proxy.toJs();
  proxy.destroy();
  const ms = performance.now() - a;
  msEma = msEma ? msEma * 0.9 + ms * 0.1 : ms;
  if (!inflight) {
    inflight = true;
    postMessage({ type: 'frame', rgb: buf.buffer, n, ms: msEma }, [buf.buffer]);
  }
  setTimeout(loop, 0);
}

onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === 'init') await init(m);
    else if (m.type === 'params') setParams(m.params.c1, m.params.eps, m.params.rate);
    else if (m.type === 'reset') reset(m.seed);
    else if (m.type === 'run') { if (!running) { running = true; loop(); } }
    else if (m.type === 'pause') running = false;
    else if (m.type === 'ack') inflight = false;
  } catch (err) {
    postMessage({ type: 'error', text: String(err) });
  }
};
