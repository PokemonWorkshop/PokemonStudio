import { InputFormContainer } from '@components/inputs/InputContainer';
import { useSelectOptions } from '@hooks/useSelectOptions';
import { POSITIVE_OR_ZERO_INT } from '@modelEntities/common';
import { DB_SYMBOL_VALIDATOR } from '@modelEntities/dbSymbol';
import type { StudioEventCommandData } from '@modelEntities/event/command';
import type { StudioEventCommandCallSceneBestiary } from '@modelEntities/event/gameInterfaceCommands/callSceneBestiary';
import { useGlobalState } from '@src/GlobalStateProvider';
import { useNodeInputAttrsWithLabel } from '@src/hooks/useInputAttrs';
import { useZodForm } from '@src/hooks/useZodForm';
import { useGetCreatureFormNameText } from '@utils/ReadingProjectText';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { useCommandNode } from '../../../hooks/useCommandNode';
import { CommandNodeProps } from '../../CommandNodeProps';

const CALL_SCENE_BESTIARY_EDITOR_SCHEMA = z.object({
  mode: z.enum(['browse_bestiary', 'show_bestiary_entry']),
  bestiaryVariantDbSymbol: DB_SYMBOL_VALIDATOR,
  dbSymbol: DB_SYMBOL_VALIDATOR,
  form: POSITIVE_OR_ZERO_INT.default(0),
});

export const CallSceneBestiaryCommand = ({ id, data: { dialogsRef, command, comments }, selected }: CommandNodeProps) => {
  const { CommandNode, updateCommand } = useCommandNode<StudioEventCommandCallSceneBestiary>(id);
  const { type: commandType, kind } = command as StudioEventCommandData<StudioEventCommandCallSceneBestiary>;
  const [state] = useGlobalState();
  const getCreatureFormName = useGetCreatureFormNameText();
  const dexOptions = useSelectOptions('dex');
  const creatureOptions = useSelectOptions('creatures');
  const { t } = useTranslation();

  const commandDataForForm = useMemo(
    () => ({
      mode: kind.mode,
      bestiaryVariantDbSymbol: kind.mode === 'browse_bestiary' ? kind.bestiaryVariantDbSymbol : DB_SYMBOL_VALIDATOR.parse('__undef__'),
      dbSymbol: kind.mode === 'show_bestiary_entry' ? kind.creature.dbSymbol : DB_SYMBOL_VALIDATOR.parse(creatureOptions[0]?.value ?? '__undef__'),
      form: kind.mode === 'show_bestiary_entry' ? kind.creature.form : 0,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kind],
  );
  const { canClose, getFormData, reload, defaults, formRef } = useZodForm(CALL_SCENE_BESTIARY_EDITOR_SCHEMA, commandDataForForm);
  const { Select } = useNodeInputAttrsWithLabel(CALL_SCENE_BESTIARY_EDITOR_SCHEMA, defaults);
  const [mode, setMode] = useState<string>(commandDataForForm.mode);
  const [dbSymbol, setDbSymbol] = useState<string>(commandDataForForm.dbSymbol);
  const [form, setForm] = useState(String(commandDataForForm.form));
  const [variant, setVariant] = useState<string>(commandDataForForm.bestiaryVariantDbSymbol);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dbSymbol],
  );

  const hasError =
    (mode === 'show_bestiary_entry' &&
      (state.projectData.pokemon[dbSymbol] === undefined ||
        state.projectData.pokemon[dbSymbol]?.forms.find((f) => f.form === Number(form)) === undefined)) ||
    (mode === 'browse_bestiary' && variant !== '__undef__' && state.projectData.dex[variant] === undefined);

  const onBlur = () => {
    const result = canClose() && getFormData();
    if (!result || !result.success) return;

    const { mode, bestiaryVariantDbSymbol, dbSymbol, form } = result.data;
    updateCommand({
      kind: mode === 'browse_bestiary' ? { mode, bestiaryVariantDbSymbol } : { mode, creature: { dbSymbol, form } },
    });
  };

  useEffect(() => {
    reload(commandDataForForm);
    setMode(commandDataForForm.mode);
    setDbSymbol(commandDataForForm.dbSymbol);
    setForm(String(commandDataForForm.form));
    setVariant(commandDataForForm.bestiaryVariantDbSymbol);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command]);

  return (
    <CommandNode commandType={commandType} commentCount={comments.length} dialogsRef={dialogsRef} nodeId={id} selected={selected} hasError={hasError}>
      <InputFormContainer ref={formRef} onBlur={onBlur} key={id}>
        <Select name="mode" label={t('event_command_bestiary_mode')} options={modeOptions} value={mode} onChange={setMode} defaultValue={undefined} />
        {mode === 'browse_bestiary' ? (
          <Select
            name="bestiaryVariantDbSymbol"
            label={t('event_command_bestiary_variant')}
            options={variantOptions}
            value={variant}
            notFoundLabel={t('bestiary_deleted')}
            defaultValue={undefined}
            onChange={setVariant}
          />
        ) : (
          <>
            <Select
              name="dbSymbol"
              label={t('creature')}
              options={creatureOptions}
              value={dbSymbol}
              notFoundLabel={t('creature_deleted')}
              defaultValue={undefined}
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
              defaultValue={undefined}
              data-input-type="number"
              onChange={setForm}
            />
          </>
        )}
      </InputFormContainer>
    </CommandNode>
  );
};
