import assert from 'node:assert/strict';
import { test } from 'node:test';
import { selectMigrations } from '../../src/migrations/selectMigrations';

const migrations = [
  { version: '2.2.2', name: 'legacy' },
  { version: '2.9.1', name: 'first' },
  { version: '2.9.1', name: 'second' },
  { version: '2.11.0', name: 'last' },
];

test('selectMigrations includes migrations matching the source version and preserves registry order', () => {
  assert.deepEqual(selectMigrations(migrations, '2.9.1'), migrations.slice(1));
});

test('selectMigrations compares version components numerically', () => {
  assert.deepEqual(selectMigrations(migrations, '2.10.0'), migrations.slice(3));
});

test('selectMigrations includes all later migrations for an older project', () => {
  assert.deepEqual(selectMigrations(migrations, '1.0.0'), migrations);
});

test('selectMigrations returns an empty list when there are no applicable migrations', () => {
  assert.deepEqual(selectMigrations(migrations, '2.12.0'), []);
  assert.deepEqual(selectMigrations([], '2.0.0'), []);
});
