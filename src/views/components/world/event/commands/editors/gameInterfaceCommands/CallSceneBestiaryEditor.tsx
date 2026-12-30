import { Editor } from '@components/editor';
import { EditorHandlingClose, useEditorHandlingClose } from '@components/editor/useHandleCloseEditor';
import { InputFormContainer } from '@components/inputs/InputContainer';
import { useSelectOptions } from '@hooks/useSelectOptions';
import { POSITIVE_OR_ZERO_INT } from '@modelEntities/common';
import { DB_SYMBOL_VALIDATOR } from '@modelEntities/dbSymbol';
import type { StudioEventCommandCallSceneBestiary } from '@modelEntities/event/gameInterfaceCommands/callSceneBestiary';
import { useGlobalState } from '@src/GlobalStateProvider';
import { useInputAttrsWithLabel } from '@src/hooks/useInputAttrs';
import { useZodForm } from '@src/hooks/useZodForm';
import { useGetCreatureFormNameText } from '@utils/ReadingProjectText';
import React, { forwardRef, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { useCommandEditor } from '../../../hooks/useCommandEditor';
import { EventEditorProps } from '../EventEditorProps';

const CALL_SCENE_BESTIARY_EDITOR_SCHEMA = z.object({
  mode: z.enum(['browse_bestiary', 'show_bestiary_entry']),
  bestiaryVariantDbSymbol: DB_SYMBOL_VALIDATOR,
  dbSymbol: DB_SYMBOL_VALIDATOR,
  form: POSITIVE_OR_ZERO_INT.default(0),
});

export const CallSceneBestiaryEditor = forwardRef<EditorHandlingClose, EventEditorProps>(({ commandId: defaultCommandId, event }, ref) => {
  const { command, updateCommand } = useCommandEditor<StudioEventCommandCallSceneBestiary>(event, defaultCommandId);
  const [state] = useGlobalState();
  const getCreatureFormName = useGetCreatureFormNameText();
  const dexOptions = useSelectOptions('dex');
  const creatureOptions = useSelectOptions('creatures');
  const { t } = useTranslation();

  const commandDataForForm = useMemo(() => {
    const { kind } = command;
    return {
      mode: kind.mode,
      bestiaryVariantDbSymbol: kind.mode === 'browse_bestiary' ? kind.bestiaryVariantDbSymbol : DB_SYMBOL_VALIDATOR.parse('__undef__'),
      dbSymbol: kind.mode === 'show_bestiary_entry' ? kind.creature.dbSymbol : DB_SYMBOL_VALIDATOR.parse(creatureOptions[0]?.value ?? '__undef__'),
      form: kind.mode === 'show_bestiary_entry' ? kind.creature.form : 0,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command.kind]);
  const { canClose, getFormData, defaults, formRef } = useZodForm(CALL_SCENE_BESTIARY_EDITOR_SCHEMA, commandDataForForm);
  const { Select } = useInputAttrsWithLabel(CALL_SCENE_BESTIARY_EDITOR_SCHEMA, defaults);
  const [mode, setMode] = useState<string>(commandDataForForm.mode);
  const [dbSymbol, setDbSymbol] = useState<string>(commandDataForForm.dbSymbol);
  const [form, setForm] = useState(String(commandDataForForm.form));

  const modeOptions = useMemo(
    () => [
      { value: 'browse_bestiary', label: t('event_command_bestiary_mode_browse') },
      { value: 'show_bestiary_entry', label: t('event_command_bestiary_mode_show_entry') },
    ],
    [t],
  );
  const variantOptions = useMemo(() => [{ value: '__undef__', label: t('event_command_bestiary_active') }, ...dexOptions], [t, dexOptions]);
  const formOptions = useMemo(
    () =>
      (state.projectData.pokemon[dbSymbol]?.forms ?? []).map((data) => ({
        value: String(data.form),
        label: `${getCreatureFormName(data)} (n°${data.form})`,
      })),
    [dbSymbol, state, getCreatureFormName],
  );

  const onClose = () => {
    const result = canClose() && getFormData();
    if (!result || !result.success) return;

    const { mode, bestiaryVariantDbSymbol, dbSymbol, form } = result.data;
    updateCommand({
      kind: mode === 'browse_bestiary' ? { mode, bestiaryVariantDbSymbol } : { mode, creature: { dbSymbol, form } },
    });
  };
  useEditorHandlingClose(ref, onClose, canClose);

  return (
    <Editor type="edit" title={t('event_command_call_scene_bestiary')}>
      <InputFormContainer ref={formRef}>
        <Select name="mode" label={t('event_command_bestiary_mode')} options={modeOptions} value={mode} onChange={setMode} />
        {mode === 'browse_bestiary' ? (
          <Select
            name="bestiaryVariantDbSymbol"
            label={t('event_command_bestiary_variant')}
            options={variantOptions}
            notFoundLabel={t('bestiary_deleted')}
          />
        ) : (
          <>
            <Select
              name="dbSymbol"
              label={t('creature')}
              options={creatureOptions}
              value={dbSymbol}
              notFoundLabel={t('creature_deleted')}
              onChange={(value) => {
                setDbSymbol(value);
                setForm('0');
              }}
            />
            <Select
              name="form"
              key={dbSymbol}
              label={t('form')}
              options={formOptions}
              value={form}
              notFoundLabel={t('form_deleted')}
              data-input-type="number"
              onChange={setForm}
            />
          </>
        )}
      </InputFormContainer>
    </Editor>
  );
});

CallSceneBestiaryEditor.displayName = 'CallSceneBestiaryEditor';
