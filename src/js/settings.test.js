import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DOT_COLORS,
  DOT_RADIUS_BY_SIZE,
  PREFERENCE_DEFINITIONS,
  isValidPreference,
  loadPreference,
  parsePreferenceValue
} from './settings.js';

test('dot preference choices match renderer configuration', () => {
  assert.deepEqual(PREFERENCE_DEFINITIONS.dotSize.values, Object.keys(DOT_RADIUS_BY_SIZE));
  assert.deepEqual(PREFERENCE_DEFINITIONS.dotColor.values, Object.keys(DOT_COLORS));
});

test('preference values are validated and parsed from storage', () => {
  assert.equal(isValidPreference('dotSpeed', 'slow'), true);
  assert.equal(isValidPreference('dotSpeed', 'fast'), false);
  assert.equal(isValidPreference('sound', false), true);
  assert.equal(parsePreferenceValue('sound', 'false'), false);
  assert.equal(parsePreferenceValue('dotSize', 'invalid'), 'medium');
});

test('storage failures and invalid values fall back to defaults', () => {
  assert.equal(loadPreference('lang', { getItem: () => 'unsupported' }), 'ru');
  assert.equal(loadPreference('dotColor', { getItem: () => { throw new Error('storage unavailable'); } }), 'green');
});
