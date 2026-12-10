// One animation loop, stopped when hidden or the GPU context is lost.
// Decorative canvas must never prevent the page from being used.
export function constellationLifecycle({canvas, render, raf, cancel, document, warn = () => {}}) {
  let visible = false, lost = false, disabled = false, losses = 0, pending = null;
  function stop() {
    if (pending !== null) cancel(pending);
    pending = null;
  }
  function active() { return visible && !document.hidden && !lost && !disabled; }
  function schedule() { if (active() && pending === null) pending = raf(frame); }
  function frame() {
    pending = null;
    if (!active()) return;
    try { render(); } catch (error) {
      disabled = true;
      canvas.classList.remove('on');
      warn(error);
      return;
    }
    schedule();
  }
  function refresh() { if (active()) schedule(); else stop(); }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    if (++losses >= 3) disabled = true;
    canvas.classList.remove('on');
    stop();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (disabled) return;
    lost = false;
    canvas.classList.add('on');
    refresh();
  });
  document.addEventListener('visibilitychange', refresh);
  return {
    setVisible(value) { visible = Boolean(value); refresh(); },
    get status() { return disabled ? 'disabled' : lost ? 'lost' : active() ? 'running' : 'idle'; }
  };
}
