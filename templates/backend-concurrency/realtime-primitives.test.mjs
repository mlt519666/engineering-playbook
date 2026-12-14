import test from 'node:test';
import assert from 'node:assert/strict';
import { InputMailbox, RoundSequenceGate } from './realtime-primitives.mjs';

test('burst keeps newest direction and taps, consumes taps once', () => {
  const box = new InputMailbox();
  box.offer({ seq: 0, x: 1, y: 0, actionA: true }, 100);
  box.offer({ seq: 1, x: -1, y: 1, actionB: true }, 101);
  for (let seq = 2; seq < 10000; seq++) box.offer({ seq, x: .5, y: 0 }, 102);
  assert.deepEqual(box.consume(103), { x: .5, y: 0, actionA: true, actionB: true });
  assert.deepEqual(box.consume(104), { x: .5, y: 0, actionA: false, actionB: false });
});
test('old and malformed packets cannot undo input; stale motion stops', () => {
  const box = new InputMailbox({ maxAgeMs: 50 });
  assert.equal(box.offer({ seq: 5, x: 9, y: -8 }, 100), true);
  assert.equal(box.offer({ seq: 4, x: 0, y: 0, actionA: true }, 101), false);
  assert.equal(box.offer({ seq: 6, x: NaN, y: 0 }, 102), false);
  assert.deepEqual(box.consume(110), { x: 1, y: -1, actionA: false, actionB: false });
  assert.deepEqual(box.consume(150), { x: 0, y: 0, actionA: false, actionB: false });
});
test('a new round resets sequence but old-round frames never revive', () => {
  const gate = new RoundSequenceGate();
  assert.equal(gate.accept({ roundId: 'a', seq: 0 }), false);
  gate.begin('a');
  assert.equal(gate.accept({ roundId: 'a', seq: 100 }), true);
  assert.equal(gate.accept({ roundId: 'a', seq: 100 }), false);
  gate.begin('a');
  assert.equal(gate.accept({ roundId: 'a', seq: 99 }), false);
  gate.begin('b');
  assert.equal(gate.accept({ roundId: 'b', seq: 0 }), true);
  assert.equal(gate.accept({ roundId: 'a', seq: 101 }), false);
  assert.equal(gate.accept({ roundId: 'b', seq: -1 }), false);
});
test('a long gap cannot revive an unconsumed skill edge', () => {
  const box = new InputMailbox({ maxAgeMs: 50 });
  box.offer({ seq: 0, x: 1, y: 0, actionA: true }, 100);
  box.offer({ seq: 1, x: 0, y: 1 }, 151);
  assert.deepEqual(box.consume(152), { x: 0, y: 1, actionA: false, actionB: false });
});
