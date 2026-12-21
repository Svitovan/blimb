import assert from 'node:assert/strict';
import { test } from 'node:test';
import CanvasRenderer from './CanvasRenderer.js';

const transforms = [];
globalThis.window = {
  devicePixelRatio: 2,
  addEventListener() {}
};

const canvas = {
  width: 0,
  height: 0,
  getContext() {
    return {
      setTransform(...args) {
        transforms.push(args);
      }
    };
  },
  getBoundingClientRect() {
    return { width: 320.5, height: 240.25 };
  }
};

test('resize resets the canvas transform instead of accumulating scale', () => {
  const renderer = new CanvasRenderer(canvas);
  renderer.resize();

  assert.equal(canvas.width, 641);
  assert.equal(canvas.height, 481);
  assert.deepEqual(transforms, [
    [2, 0, 0, 2, 0, 0],
    [2, 0, 0, 2, 0, 0]
  ]);
});
