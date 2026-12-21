const preference = (defaultValue, values) => Object.freeze({
  defaultValue,
  values: Object.freeze(values)
});

export const PREFERENCE_DEFINITIONS = Object.freeze({
  lang: preference('ru', ['ru', 'en']),
  sound: preference(true, [true, false]),
  dotSize: preference('medium', ['small', 'medium', 'large']),
  dotSpeed: preference('normal', ['normal', 'slow']),
  dotColor: preference('green', ['green', 'yellow', 'cyan'])
});

export const DOT_RADIUS_BY_SIZE = Object.freeze({
  small: 8,
  medium: 14,
  large: 22
});

export const DOT_COLORS = Object.freeze({
  green: Object.freeze({ base: '#34d399', glow: 'rgba(52, 211, 153, 0.5)' }),
  yellow: Object.freeze({ base: '#fbbf24', glow: 'rgba(251, 191, 36, 0.5)' }),
  cyan: Object.freeze({ base: '#22d3ee', glow: 'rgba(34, 211, 238, 0.5)' })
});

export function isValidPreference(key, value) {
  return PREFERENCE_DEFINITIONS[key]?.values.includes(value) ?? false;
}

export function parsePreferenceValue(key, storedValue) {
  const definition = PREFERENCE_DEFINITIONS[key];
  if (!definition) return undefined;

  let value = storedValue;
  if (key === 'sound' && (storedValue === 'true' || storedValue === 'false')) {
    value = storedValue === 'true';
  }

  return definition.values.includes(value) ? value : definition.defaultValue;
}

export function loadPreference(key, storage) {
  const definition = PREFERENCE_DEFINITIONS[key];
  if (!definition) return undefined;

  try {
    const storageArea = storage ?? globalThis.localStorage;
    return parsePreferenceValue(key, storageArea.getItem(`eye_gym_${key}`));
  } catch {
    return definition.defaultValue;
  }
}
