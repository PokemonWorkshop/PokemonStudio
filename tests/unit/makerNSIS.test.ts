import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getWindowsIcon } from '../../src/MakerNSIS';

test('NSIS keeps the configured icon path unchanged', () => {
  assert.equal(getWindowsIcon('./assets/icon'), './assets/icon');
});

test('NSIS allows the default icon when no path is configured', () => {
  assert.equal(getWindowsIcon(undefined), undefined);
});

test('NSIS rejects macOS icon arrays', () => {
  assert.throws(() => getWindowsIcon(['app.icns', 'app.icon']), /single icon path/);
});
