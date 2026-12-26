// A clock that advances only while the journey is running and visible.
export function createJourney({ duration, update, complete, request = requestAnimationFrame, cancel = cancelAnimationFrame }) {
  let frame, previous, elapsed = 0, running = false;
  const pauses = new Set();
  function tick(now) {
    if (!running) return;
    if (previous !== undefined && pauses.size === 0) elapsed += Math.max(0, Math.min(now - previous, 100));
    previous = now;
    const progress = Math.min(1, elapsed / duration);
    if (pauses.size === 0) update(progress);
    if (progress === 1) { running = false; complete(); return; }
    frame = request(tick);
  }
  return {
    start() { this.stop(); running = true; elapsed = 0; previous = undefined; frame = request(tick); },
    stop() { running = false; cancel(frame); previous = undefined; },
    pause(reason, paused) { if (paused) pauses.add(reason); else pauses.delete(reason); previous = undefined; },
  };
}
