import test from 'node:test';
import assert from 'node:assert/strict';
import { breathingPosition } from '../src/lib/breathing.ts';

test('box breathing includes the fourth hold and wraps to a new cycle', () => {
  const pattern = { inhaleTime: 4, holdTime: 4, exhaleTime: 4, restTime: 4 };
  assert.deepEqual([0,4,8,12,16].map(t => breathingPosition(pattern,t).phase),
    ['inhale','hold','exhale','rest','inhale']);
  assert.deepEqual(breathingPosition(pattern,31), {phase:'rest', remaining:1});
});

test('elapsed time skips absent phases, including after a suspended tab', () => {
  assert.deepEqual(breathingPosition({inhaleTime:4,exhaleTime:4}, 125), {phase:'exhale',remaining:3});
});
