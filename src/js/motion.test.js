import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getMotionPosition } from './motion.js';

const bounds = { xMin: 10, xMax: 90, yMin: 20, yMax: 80 };
const getPosition = (type, elapsedSeconds, animatedSeconds = elapsedSeconds, duration = 35) =>
  getMotionPosition(type, { elapsedSeconds, animatedSeconds, duration, bounds });

test('vertical and horizontal paths start at their expected boundaries', () => {
  assert.deepEqual(getPosition('vertical', 0), { x: 50, y: 20 });
  assert.deepEqual(getPosition('horizontal', 0), { x: 10, y: 50 });
});

test('linear paths pause at their boundaries and return smoothly', () => {
  assert.deepEqual(getPosition('vertical', 3), { x: 50, y: 80 });
  assert.deepEqual(getPosition('horizontal', 3), { x: 90, y: 50 });
  const returning = getPosition('horizontal', 5.5);
  assert.ok(Math.abs(returning.x - 50) < 1e-10);
  assert.equal(returning.y, 50);
});

test('diagonal path reports when it changes direction', () => {
  assert.deepEqual(getPosition('diagonal', 0), {
    x: 10,
    y: 20,
    afterMidpoint: false
  });
  assert.deepEqual(getPosition('diagonal', 18), {
    x: 90,
    y: 20,
    afterMidpoint: true
  });
});

test('circular path starts at the top and moves clockwise', () => {
  const start = getPosition('circle', 0, 0, 45);
  assert.ok(Math.abs(start.x - 50) < 1e-10);
  assert.equal(start.y, 20);
  assert.equal(start.afterMidpoint, false);

  const quarterTurn = getPosition('circle', 2, 2, 45);
  assert.equal(quarterTurn.x, 90);
  assert.equal(quarterTurn.y, 50);
});
