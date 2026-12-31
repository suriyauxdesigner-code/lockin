// Starts the label reader in the background, so the screen keeps moving while it works.
let w = null, busy = Promise.resolve();
const worker = () => (w ||= new Worker(new URL('./reader.worker.js', import.meta.url), { type: 'module' }));
const ask = (msg, on = () => {}) => (busy = busy.catch(() => {}).then(() => new Promise((ok, no) => { const k = worker(), end = (f, x) => { k.onmessage = k.onerror = null; f(x); }; k.onmessage = ({ data }) => { if (data.done) end(ok, data.done); else if (data.warm) end(ok); else if (data.error) end(no, new Error(data.error)); else on(data); }; k.onerror = () => { w = null; end(no, new Error('failed')); }; k.postMessage(msg); })));
export const readLabel = (photo, on, debug) => ask({ photo, debug }, on);
export const warm = (on) => ask({ warm: true }, on); // gets the reader ready while the camera is being pointed
