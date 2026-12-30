import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addColumnCSV, addLineCSV, getTextPath, languageAvailable } from '../../src/utils/textManagement';

test('getTextPath separates reserved Studio text IDs from dialog IDs', () => {
  assert.equal(getTextPath(199999), 'Data/Text/Dialogs');
  assert.equal(getTextPath(200000), 'Data/Text/Studio');
  assert.equal(getTextPath(299999), 'Data/Text/Studio');
  assert.equal(getTextPath(300000), 'Data/Text/Dialogs');
});

test('languageAvailable handles empty text data and existing languages', () => {
  assert.equal(languageAvailable('fr', []), false);
  assert.equal(languageAvailable('fr', [['en']]), false);
  assert.equal(languageAvailable('fr', [['en', 'fr']]), true);
});

test('addColumnCSV copies English text when adding a language', () => {
  const rows = [['en', 'fr'], ['Hello', 'Bonjour']];
  addColumnCSV('de', rows);
  assert.deepEqual(rows, [['en', 'fr', 'de'], ['Hello', 'Bonjour', 'Hello']]);
});

test('addColumnCSV uses the existing placeholder convention without an English column', () => {
  const rows = [['fr'], ['Bonjour'], ['Au revoir']];
  addColumnCSV('de', rows);
  assert.deepEqual(rows, [['fr', 'de'], ['Bonjour', '[~0]'], ['Au revoir', '[~1]']]);
});

test('addLineCSV replaces an existing row', () => {
  const rows = [['en', 'fr'], ['Hello', 'Bonjour']];
  addLineCSV(['Hi', 'Salut'], 1, 0, rows);
  assert.deepEqual(rows, [['en', 'fr'], ['Hi', 'Salut']]);
});

test('addLineCSV fills missing rows with the existing placeholder convention', () => {
  const rows = [['en', 'fr'], ['Hello', 'Bonjour']];
  addLineCSV(['Bye', 'Au revoir'], 3, 10, rows);
  assert.deepEqual(rows, [['en', 'fr'], ['Hello', 'Bonjour'], ['[~11]', '[~11]'], ['Bye', 'Au revoir']]);
});
