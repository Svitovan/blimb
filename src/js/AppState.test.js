import assert from 'node:assert/strict';
import { test } from 'node:test';

const pendingFrames = new Map();
const preferences = new Map([
  ['eye_gym_sound', 'false'],
  ['eye_gym_lang', 'unsupported'],
  ['eye_gym_dotColor', 'purple']
]);
let nextFrameId = 1;

globalThis.localStorage = {
  getItem(key) {
    return preferences.get(key) ?? null;
  },
  setItem(key, value) {
    preferences.set(key, String(value));
  }
};

globalThis.requestAnimationFrame = (callback) => {
  const id = nextFrameId++;
  pendingFrames.set(id, callback);
  return id;
};

globalThis.cancelAnimationFrame = (id) => {
  pendingFrames.delete(id);
};

const { appState } = await import('./AppState.js');

test('invalid saved preferences use their defaults', () => {
  assert.equal(appState.lang, 'ru');
  assert.equal(appState.sound, false);
  assert.equal(appState.dotColor, 'green');
});

test('preference updates are validated and notify subscribers', () => {
  const changes = [];
  appState.onPreferenceChange = (key, value) => changes.push([key, value]);

  appState.setPreference('dotSize', 'large');
  assert.equal(appState.dotSize, 'large');
  assert.deepEqual(changes, [['dotSize', 'large']]);
  assert.throws(() => appState.setPreference('dotSize', 'huge'), TypeError);
  assert.throws(() => appState.setPreference('unknown', 'value'), TypeError);

  appState.onPreferenceChange = null;
});

test('workout transitions notify the audio callbacks', () => {
  let chimeCount = 0;
  let gongCount = 0;
  appState.onChime = () => chimeCount++;
  appState.onGong = () => gongCount++;

  appState.changeScreen('exercise');
  assert.equal(chimeCount, 1);

  appState.changeScreen('final');
  assert.equal(gongCount, 1);

  appState.changeScreen('welcome');
  appState.onChime = null;
  appState.onGong = null;
});

test('pause cancels the pending frame and resume schedules one frame', () => {
  appState.changeScreen('exercise');
  assert.equal(pendingFrames.size, 1);

  appState.togglePause();
  assert.equal(appState.isPaused, true);
  assert.equal(pendingFrames.size, 0);

  appState.togglePause();
  assert.equal(appState.isPaused, false);
  assert.equal(pendingFrames.size, 1);

  appState.changeScreen('welcome');
  assert.equal(pendingFrames.size, 0);
});

test('exercise timer updates progress and schedules the next frame', () => {
  appState.changeScreen('exercise');
  appState.lastTime = 0;

  const frameId = appState.animationFrameId;
  const tick = pendingFrames.get(frameId);
  pendingFrames.delete(frameId);
  tick(1000);

  assert.equal(appState.stepTimeElapsed, 1000);
  assert.equal(appState.stepTimeRemaining, 14);
  assert.ok(Math.abs(appState.getTotalProgress() - 1 / 205) < 1e-10);
  assert.equal(pendingFrames.size, 1);

  appState.skipStep();
  assert.equal(appState.currentStepIndex, 1);
  assert.ok(Math.abs(appState.getTotalProgress() - 15 / 205) < 1e-10);

  appState.changeScreen('welcome');
  assert.equal(pendingFrames.size, 0);
});
