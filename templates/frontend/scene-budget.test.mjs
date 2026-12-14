import test from 'node:test';
import assert from 'node:assert/strict';
import {choosePixelRatio, recordingPhase} from './scene-budget.mjs';

test('touch cap preserves low-DPR screens and bounds high-DPR rendering', () => {
  assert.equal(choosePixelRatio(3, true), 1.25);
  assert.equal(choosePixelRatio(1, true), 1);
  assert.equal(choosePixelRatio(3, false), 1.65);
  assert.throws(() => choosePixelRatio(NaN, true), RangeError);
});

test('late listener follows the same looping phase without negative pre-roll', () => {
  assert.equal(recordingPhase(34_000, 1_000, 30), 3);
  assert.equal(recordingPhase(0, 1_000, 30), 0);
  assert.throws(() => recordingPhase(0, 0, 0), RangeError);
});
