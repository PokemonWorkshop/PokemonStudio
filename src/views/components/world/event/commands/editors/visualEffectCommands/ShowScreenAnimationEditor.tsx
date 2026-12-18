import { Editor } from '@components/editor';
import { EditorHandlingClose, useEditorHandlingClose } from '@components/editor/useHandleCloseEditor';
import { Input as StyledInput } from '@components/inputs';
import { InputFormContainer as BaseInputFormContainer } from '@components/inputs/InputContainer';
import {
  SHOW_SCREEN_ANIMATION_EDITOR_SCHEMA,
  StudioEventCommandShowScreenAnimation,
} from '@modelEntities/event/visualEffectCommands/showScreenAnimation';
import { useInputAttrsWithLabel } from '@src/hooks/useInputAttrs';
import { useZodForm } from '@src/hooks/useZodForm';
import { colorToHex, hexToColor } from '@utils/ColorUtils';
import { DEFAULT_SCREEN_FLASH, DEFAULT_SCREEN_SHAKE } from '@utils/eventCommandCreation';
import React, { forwardRef, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { useCommandEditor } from '../../../hooks/useCommandEditor';
import type { EventEditorProps } from '../EventEditorProps';

const InputFormContainer = styled(BaseInputFormContainer)`
  div > ${StyledInput} {
    width: 100px;
  }
`;

const ParameterGroup = styled.fieldset`
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;

  &[hidden] {
    display: none;
  }
`;

export const ShowScreenAnimationEditor = forwardRef<EditorHandlingClose, EventEditorProps>(({ commandId, event }, ref) => {
  const { command, updateCommand } = useCommandEditor<StudioEventCommandShowScreenAnimation>(event, commandId);
  const { kind, duration: savedDuration, waitForCompletion: savedWaitForCompletion } = command;
  const { t } = useTranslation();

  const commandDataForForm = useMemo(
    () => ({
      mode: kind.mode,
      color: colorToHex(kind.mode === 'flash' ? kind.color : DEFAULT_SCREEN_FLASH),
      alpha: kind.mode === 'flash' ? kind.color.alpha : DEFAULT_SCREEN_FLASH.alpha,
      power: kind.mode === 'shake' ? kind.power : DEFAULT_SCREEN_SHAKE.power,
      speed: kind.mode === 'shake' ? kind.speed : DEFAULT_SCREEN_SHAKE.speed,
      duration: savedDuration,
      waitForCompletion: savedWaitForCompletion,
    }),
    [kind, savedDuration, savedWaitForCompletion],
  );
  const { canClose, getFormData, defaults, formRef } = useZodForm(SHOW_SCREEN_ANIMATION_EDITOR_SCHEMA, commandDataForForm, (data) =>
    data.mode === 'flash'
      ? { ...data, ...DEFAULT_SCREEN_SHAKE }
      : { ...data, color: colorToHex(DEFAULT_SCREEN_FLASH), alpha: DEFAULT_SCREEN_FLASH.alpha },
  );
  const { Input, Select, EmbeddedUnitInput, Toggle } = useInputAttrsWithLabel(SHOW_SCREEN_ANIMATION_EDITOR_SCHEMA, defaults);
  const [mode, setMode] = useState<string>(commandDataForForm.mode);
  const [color, setColor] = useState(commandDataForForm.color);

  const modeOptions = useMemo(
    () => [
      { value: 'flash', label: t('event_command_screen_animation_flash') },
      { value: 'shake', label: t('event_command_screen_animation_shake') },
    ],
    [t],
  );

  const onClose = () => {
    const result = canClose() && getFormData();
    if (!result || !result.success) return;

    const { mode, color, alpha, power, speed, duration, waitForCompletion } = result.data;
    const updatedKind = mode === 'flash' ? { mode, color: { ...hexToColor(color), alpha } } : { mode, power, speed };
    if (duration !== savedDuration || waitForCompletion !== savedWaitForCompletion || JSON.stringify(updatedKind) !== JSON.stringify(kind)) {
      updateCommand({ kind: updatedKind, duration, waitForCompletion });
    }
  };
  useEditorHandlingClose(ref, onClose, canClose);

  return (
    <Editor type="edit" title={t('event_command_show_screen_animation')}>
      <InputFormContainer ref={formRef} size="s" onSubmit={(event) => event.preventDefault()}>
        <Select
          name="mode"
          label={t('event_command_screen_animation_mode')}
          aria-label={t('event_command_screen_animation_mode')}
          options={modeOptions}
          value={mode}
          onChange={setMode}
          defaultValue={undefined}
        />
        <ParameterGroup hidden={mode !== 'flash'} disabled={mode !== 'flash'}>
          <Input
            name="color"
            type="color"
            label={t('color')}
            aria-label={t('color')}
            labelLeft
            value={color}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => setColor(event.currentTarget.value)}
          />
          <Input name="alpha" label={t('event_command_screen_animation_alpha')} aria-label={t('event_command_screen_animation_alpha')} labelLeft />
        </ParameterGroup>
        <ParameterGroup hidden={mode !== 'shake'} disabled={mode !== 'shake'}>
          <Input name="power" label={t('event_command_screen_animation_power')} aria-label={t('event_command_screen_animation_power')} labelLeft />
          <Input name="speed" label={t('event_command_screen_animation_speed')} aria-label={t('event_command_screen_animation_speed')} labelLeft />
        </ParameterGroup>
        <EmbeddedUnitInput
          name="duration"
          label={t('event_command_screen_animation_duration')}
          aria-label={t('event_command_screen_animation_duration')}
          labelLeft
          unit="s"
        />
        <Toggle
          name="waitForCompletion"
          label={t('event_command_screen_animation_wait_for_completion')}
          aria-label={t('event_command_screen_animation_wait_for_completion')}
        />
      </InputFormContainer>
    </Editor>
  );
});

ShowScreenAnimationEditor.displayName = 'ShowScreenAnimationEditor';
