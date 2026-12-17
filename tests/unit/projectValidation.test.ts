import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import { ABILITY_VALIDATOR } from '../../src/models/entities/ability';
import { PROJECT_VALIDATOR, PROJECT_VERSION_VALIDATOR, createProjectStudio } from '../../src/models/entities/project';
import { InvalidJSONError, parseJSON, safeParseJSON } from '../../src/utils/json/parse';
import { deserializeZodConfig, deserializeZodData, deserializeZodDiscriminatedData, zodDataToEntries } from '../../src/utils/SerializationUtils';

const metadata = { title: 'Test Project', studioVersion: '2.12.0', languagesTranslation: [{ code: 'fr', name: 'Français' }] };
const ability = { klass: 'Ability', id: 1, dbSymbol: 'overgrow', textId: 1 };

test('parseJSON preserves valid project metadata', () => {
  assert.deepEqual(parseJSON(JSON.stringify(metadata), 'project.studio'), metadata);
});

test('parseJSON reports malformed JSON with the original filename and cause', () => {
  assert.throws(() => parseJSON('{', 'project.studio'), (error: unknown) => {
    assert.ok(error instanceof InvalidJSONError);
    assert.equal(error.filename, 'project.studio');
    assert.ok(error.cause instanceof SyntaxError);
    return true;
  });
});

test('safeParseJSON distinguishes malformed JSON from invalid schema data', () => {
  const malformed = safeParseJSON(PROJECT_VALIDATOR, '{', 'project.studio');
  assert.equal(malformed.success, false);
  if (!malformed.success) assert.ok(malformed.error instanceof InvalidJSONError);

  const invalid = safeParseJSON(PROJECT_VALIDATOR, '{"title":42}', 'project.studio');
  assert.equal(invalid.success, false);
  if (!invalid.success) assert.ok(invalid.error instanceof z.ZodError);
});

test('project metadata defaults the icon path and preserves translations', () => {
  const project = PROJECT_VALIDATOR.parse(metadata);
  assert.deepEqual(project, { ...metadata, iconPath: 'graphics/icons/game.png' });
  assert.deepEqual(createProjectStudio(project.title, project.studioVersion, project.iconPath, project.languagesTranslation), project);
});

test('the version validator accepts metadata containing only a version', () => {
  assert.deepEqual(PROJECT_VERSION_VALIDATOR.parse({ studioVersion: '2.9.0' }), { studioVersion: '2.9.0' });
  assert.equal(PROJECT_VERSION_VALIDATOR.safeParse({ studioVersion: 2 }).success, false);
});

test('deserializeZodConfig applies schema defaults and rejects invalid configurations', () => {
  const schema = z.object({ enabled: z.boolean().default(true) });
  assert.deepEqual(deserializeZodConfig({ filename: 'config.json', data: '{}' }, schema), { enabled: true });
  assert.throws(() => deserializeZodConfig({ filename: 'config.json', data: '{"enabled":1}' }, schema), /Failed to parse config/);
});

test('deserializeZodData validates actual entity data and indexes it by dbSymbol', () => {
  const result = deserializeZodData([{ filename: 'overgrow.json', data: JSON.stringify(ability) }], ABILITY_VALIDATOR);
  assert.equal(result.integrityFailureCount.count, 0);
  assert.deepEqual(zodDataToEntries(result.input), { overgrow: ability });
});

test('deserializeZodData reports invalid entries without discarding valid entries', (t) => {
  const logError = t.mock.fn();
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { api: { log: { error: logError } } } });
  t.after(() => {
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow);
    else Reflect.deleteProperty(globalThis, 'window');
  });

  const result = deserializeZodData(
    [
      { filename: 'overgrow.json', data: JSON.stringify(ability) },
      { filename: 'invalid.json', data: JSON.stringify({ ...ability, id: -1 }) },
    ],
    ABILITY_VALIDATOR,
  );

  assert.deepEqual(result.input, [ability]);
  assert.equal(result.integrityFailureCount.count, 1);
  assert.equal(logError.mock.callCount(), 1);
});

test('deserializeZodDiscriminatedData preserves the selected variant', () => {
  const schema = z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('a'), value: z.string() }),
    z.object({ kind: z.literal('b'), value: z.number() }),
  ]);
  const result = deserializeZodDiscriminatedData([{ filename: 'variant.json', data: '{"kind":"b","value":2}' }], schema);
  assert.deepEqual(result.input, [{ kind: 'b', value: 2 }]);
  assert.equal(result.integrityFailureCount.count, 0);
});
