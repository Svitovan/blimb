import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTranslation, translatePage, translations } from './i18n.js';

test('Russian and English dictionaries contain the same keys', () => {
  assert.deepEqual(
    Object.keys(translations.en).sort(),
    Object.keys(translations.ru).sort()
  );
});

test('missing translations fall back to Russian and unknown keys to their key', () => {
  assert.equal(getTranslation('unsupported', 'title'), translations.ru.title);
  assert.equal(getTranslation('en', 'missing_key'), 'missing_key');
});

test('translation updates text and input placeholders', () => {
  const textElement = {
    tagName: 'DIV',
    textContent: '',
    getAttribute: () => 'title',
    hasAttribute: () => false
  };
  const inputElement = {
    tagName: 'INPUT',
    placeholder: '',
    getAttribute: () => 'title',
    hasAttribute: (name) => name === 'placeholder'
  };
  const container = {
    querySelectorAll: () => [textElement, inputElement]
  };

  translatePage('en', container);

  assert.equal(textElement.textContent, translations.en.title);
  assert.equal(inputElement.placeholder, translations.en.title);
});
