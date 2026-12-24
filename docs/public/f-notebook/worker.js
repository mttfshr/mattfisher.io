// Generic module worker for the f_ open notebook cells. Loads self-hosted Pyodide, mounts the cell's
// bundle (computed by f_/build/export_notebook.py: adapter, unmodified mirrors, tests/lib files,
// runtime) flat into /home/pyodide, and drives build/notebook/runtime/cellrun.py's Runner.
// No mirror or cell name appears here. Contract: f_/.specify/notebook/contract.md.
// Messages in: init, params, source, event, reset, run, pause, ack.
// Messages out: status, ready, frame {rgb, n, ms, info}, error.
import { loadPyodide } from '/f-pyodide/pyodide.mjs';

let py, runner, running = false, inflight = false, n = 256, msEma = 0, frameNo = 0;
let gap = 0, due = 0; // ms between frames for a cell with `fps`, and when the next one is due

async function init(msg) {
  const t0 = performance.now();
  n = msg.cell.size;
  gap = msg.cell.fps ? 1000 / msg.cell.fps : 0;
  postMessage({ type: 'status', text: 'loading Pyodide' });
  py = await loadPyodide({ indexURL: '/f-pyodide/' });
  postMessage({ type: 'status', text: 'loading NumPy' });
  await py.loadPackage('numpy');
  postMessage({ type: 'status', text: 'mounting bundle' });
  py.FS.mkdirTree('/home/pyodide');
  for (const f of msg.cell.bundle) {
    py.FS.writeFile('/home/pyodide/' + f, await (await fetch('/f-notebook/mirror/' + f)).text());
  }
  py.globals.set('cell_json', JSON.stringify(msg.cell));
  py.globals.set('params_json', JSON.stringify(msg.params));
  await py.runPythonAsync(`
import sys; sys.path.insert(0, '/home/pyodide')
import cellrun
runner = cellrun.Runner(cell_json)
runner.set_params_json(params_json)
runner.reset(1)
`);
  runner = py.globals.get('runner');
  postMessage({ type: 'ready', loadMs: Math.round(performance.now() - t0) });
}

function loop() {
  if (!running) return;
  const a = performance.now();
  let proxy;
  try { proxy = runner.frame(); } catch (err) {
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
    let info = '';
    if (frameNo++ % 15 === 0) info = runner.info();
    postMessage({ type: 'frame', rgb: buf.buffer, n, ms: msEma, info }, [buf.buffer]);
  }
  const now = performance.now();
  due = Math.max(due + gap, now - gap); // a late frame is caught up, a long pause is not
  setTimeout(loop, gap ? Math.max(0, due - now) : 0);
}

onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === 'init') await init(m);
    else if (m.type === 'params') runner.set_params_json(JSON.stringify(m.params));
    else if (m.type === 'source') runner.set_source(m.name);
    else if (m.type === 'event') runner.event(m.id);
    else if (m.type === 'reset') runner.reset(m.seed);
    else if (m.type === 'run') { if (!running) { running = true; loop(); } }
    else if (m.type === 'pause') running = false;
    else if (m.type === 'ack') inflight = false;
  } catch (err) {
    postMessage({ type: 'error', text: String(err) });
  }
};
