// A rendering budget heuristic, not an automatic performance improvement.
export function choosePixelRatio(deviceRatio, coarsePointer, limits = {}) {
  const desktop = limits.desktop ?? 1.65;
  const touch = limits.touch ?? 1.25;
  for (const value of [deviceRatio, desktop, touch]) {
    if (!Number.isFinite(value) || value <= 0) throw new RangeError('Invalid pixel ratio');
  }
  return Math.min(deviceRatio, coarsePointer ? touch : desktop);
}

// The phase is a presentation hint, never a durable event/reward decision.
// nowMs must be calibrated if separate device clocks are compared.
export function recordingPhase(nowMs, startsAtMs, durationSeconds) {
  if (![nowMs, startsAtMs, durationSeconds].every(Number.isFinite)
      || durationSeconds <= 0) throw new RangeError('Invalid timeline');
  return Math.max(0, (nowMs - startsAtMs) / 1000) % durationSeconds;
}
