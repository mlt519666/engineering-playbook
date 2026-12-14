// New-project mechanism examples, not extracted production networking.
// No transport, authorization, persistence or exactly-once event delivery here.
export class InputMailbox {
  #latest = null;
  #seq = -1;
  #edges = { actionA: false, actionB: false };
  constructor({ maxAgeMs = 480 } = {}) {
    if (!Number.isFinite(maxAgeMs) || maxAgeMs <= 0) throw new TypeError('Invalid max age');
    this.maxAgeMs = maxAgeMs; // Case-derived example, choose per product.
  }
  offer(input, receivedAt) {
    if (!Number.isFinite(receivedAt) || !Number.isSafeInteger(input?.seq) || input.seq < 0 ||
        input.seq <= this.#seq || !Number.isFinite(input.x) || !Number.isFinite(input.y)) return false;
    if (this.#latest && receivedAt - this.#latest.receivedAt >= this.maxAgeMs) {
      this.#edges = { actionA: false, actionB: false };
    }
    this.#seq = input.seq;
    this.#latest = { x: Math.max(-1, Math.min(1, input.x)), y: Math.max(-1, Math.min(1, input.y)), receivedAt };
    this.#edges.actionA ||= input.actionA === true;
    this.#edges.actionB ||= input.actionB === true;
    return true;
  }
  consume(now) {
    if (!Number.isFinite(now)) throw new TypeError('Invalid time');
    const fresh = this.#latest && now >= this.#latest.receivedAt && now - this.#latest.receivedAt < this.maxAgeMs;
    const result = fresh ? { x: this.#latest.x, y: this.#latest.y, ...this.#edges } :
      { x: 0, y: 0, actionA: false, actionB: false };
    this.#edges = { actionA: false, actionB: false };
    return result;
  }
}

export class RoundSequenceGate {
  #round = null;
  #seq = -1;
  // Call only after authenticated control-plane confirmation, never arbitrary packet arrival.
  begin(roundId) {
    if (typeof roundId !== 'string' || !roundId) throw new TypeError('Invalid round');
    if (roundId === this.#round) return;
    this.#round = roundId;
    this.#seq = -1;
  }
  accept({ roundId, seq }) {
    if (this.#round === null || roundId !== this.#round || !Number.isSafeInteger(seq) || seq < 0 || seq <= this.#seq) return false;
    this.#seq = seq;
    return true;
  }
}
