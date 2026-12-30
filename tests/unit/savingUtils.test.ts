import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ProjectData, ProjectText, PSDKConfigs } from '../../src/GlobalStateProvider';
import { ABILITY_VALIDATOR } from '../../src/models/entities/ability';
import { SAVE_CONFIG_VALIDATOR } from '../../src/models/entities/config';
import { SavingConfigMap, SavingMap, SavingTextMap } from '../../src/utils/SavingUtils';

const ability = ABILITY_VALIDATOR.parse({ klass: 'Ability', id: 1, dbSymbol: 'overgrow', textId: 1 });
const projectData: ProjectData = {
  items: {},
  moves: {},
  pokemon: {},
  quests: {},
  trainerClasses: {},
  trainers: {},
  types: {},
  zones: {},
  abilities: { overgrow: ability },
  groups: {},
  dex: {},
  mapLinks: {},
  maps: {},
  natures: {},
  events: {},
};

test('SavingMap only serializes tracked entities and preserves delete actions', () => {
  const saving = new SavingMap();
  saving.set({ key: 'abilities', id: 'overgrow' }, 'UPDATE');
  saving.set({ key: 'abilities', id: 'old_ability' }, 'DELETE');

  assert.deepEqual(saving.getSavingData(projectData), [
    { savingPath: 'abilities/overgrow', savingAction: 'UPDATE', data: JSON.stringify(ability, null, 2) },
    { savingPath: 'abilities/old_ability', savingAction: 'DELETE', data: undefined },
  ]);
});

test('SavingMap does not serialize unchanged entities', () => {
  assert.deepEqual(new SavingMap().getSavingData(projectData), []);
});

test('SavingMap copies its initial map and tracks the last action for a path', () => {
  const original = new Map<string, 'UPDATE' | 'DELETE'>([['abilities/overgrow', 'UPDATE']]);
  const saving = new SavingMap(original);
  saving.set({ key: 'abilities', id: 'overgrow' }, 'DELETE');

  assert.equal(original.get('abilities/overgrow'), 'UPDATE');
  assert.deepEqual(saving.getSavingData(projectData), [
    { savingPath: 'abilities/overgrow', savingAction: 'DELETE', data: undefined },
  ]);
});

test('SavingConfigMap serializes the selected configuration and preserves delete actions', () => {
  const saveConfig = SAVE_CONFIG_VALIDATOR.parse({
    klass: 'Configs::Project::Save',
    maximumSave: 3,
    saveKey: 0,
    saveHeader: 'PSDK!',
    baseFilename: 'save',
    isCanSaveOnAnySave: true,
  });
  // Only the tracked configuration is read by this unit.
  const configs = { save_config: saveConfig } satisfies Pick<PSDKConfigs, 'save_config'>;
  const saving = new SavingConfigMap();
  saving.set('save_config', 'UPDATE');
  saving.set('credits_config', 'DELETE');

  assert.deepEqual(saving.getSavingConfig(configs as PSDKConfigs), [
    { savingFilename: 'save_config', savingAction: 'UPDATE', data: JSON.stringify(saveConfig, null, 2) },
    { savingFilename: 'credits_config', savingAction: 'DELETE', data: undefined },
  ]);
});

test('SavingTextMap preserves multilingual strings and tracks multiple files', () => {
  const rows = [['en', 'fr'], ['Hello, world!', 'Bonjour, monde !'], ['Line\nTwo', 'Ligne\nDeux']];
  const texts: ProjectText = { 100004: rows, 100005: [['en'], ['Description']] };
  const saving = new SavingTextMap();
  saving.setMultiple([100004, 100005], 'UPDATE');
  saving.set(100006, 'DELETE');

  assert.deepEqual(saving.getSavingText(texts), [
    { savingFilename: '100004', savingAction: 'UPDATE', data: JSON.stringify(rows) },
    { savingFilename: '100005', savingAction: 'UPDATE', data: JSON.stringify(texts[100005]) },
    { savingFilename: '100006', savingAction: 'DELETE', data: undefined },
  ]);
});

test('SavingTextMap retains only the latest action for each file', () => {
  const saving = new SavingTextMap();
  saving.set(100004, 'UPDATE');
  saving.set(100004, 'DELETE');

  assert.deepEqual(saving.getSavingText({}), [{ savingFilename: '100004', savingAction: 'DELETE', data: undefined }]);
});
