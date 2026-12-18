import { Input as StyledInput, InputWithLeftLabelContainer, Label, Toggle } from '@components/inputs';
import { InputFormContainer as BaseInputFormContainer } from '@components/inputs/InputContainer';
import type { StudioEventCommandData } from '@modelEntities/event/command';
import {
  SHOW_SCREEN_ANIMATION_EDITOR_SCHEMA,
  StudioEventCommandShowScreenAnimation,
} from '@modelEntities/event/visualEffectCommands/showScreenAnimation';
import { useNodeInputAttrsWithLabel } from '@src/hooks/useInputAttrs';
import { useZodForm } from '@src/hooks/useZodForm';
import { colorToHex, hexToColor } from '@utils/ColorUtils';
import { DEFAULT_SCREEN_FLASH, DEFAULT_SCREEN_SHAKE } from '@utils/eventCommandCreation';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { useCommandNode } from '../../../hooks/useCommandNode';
import type { CommandNodeProps } from '../../CommandNodeProps';

const InputFormContainer = styled(BaseInputFormContainer)`
  div > ${StyledInput} {
    width: 100px;
  }
`;

const ParameterGroup = styled.fieldset`
  display: flex;
  flex-direction: column;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;

  &[hidden] {
    display: none;
  }
`;

export const ShowScreenAnimationCommand = ({ id, data: { dialogsRef, command, comments }, selected }: CommandNodeProps) => {
  const { CommandNode, updateCommand } = useCommandNode<StudioEventCommandShowScreenAnimation>(id);
  const { type: commandType, kind, duration: savedDuration, waitForCompletion: savedWaitForCompletion } =
    command as StudioEventCommandData<StudioEventCommandShowScreenAnimation>;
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
  const { canClose, getFormData, reload, defaults, formRef } = useZodForm(SHOW_SCREEN_ANIMATION_EDITOR_SCHEMA, commandDataForForm, (data) =>
    data.mode === 'flash'
      ? { ...data, ...DEFAULT_SCREEN_SHAKE }
      : { ...data, color: colorToHex(DEFAULT_SCREEN_FLASH), alpha: DEFAULT_SCREEN_FLASH.alpha },
  );
  const { Input, Select, EmbeddedUnitInput } = useNodeInputAttrsWithLabel(SHOW_SCREEN_ANIMATION_EDITOR_SCHEMA, defaults);
  const [mode, setMode] = useState<string>(commandDataForForm.mode);
  const [color, setColor] = useState(commandDataForForm.color);
  const [waitForCompletion, setWaitForCompletion] = useState(commandDataForForm.waitForCompletion);

  const modeOptions = useMemo(
    () => [
      { value: 'flash', label: t('event_command_screen_animation_flash') },
      { value: 'shake', label: t('event_command_screen_animation_shake') },
    ],
    [t],
  );

  const onBlur = (event: React.FocusEvent<HTMLFormElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    const result = canClose() && getFormData();
    if (!result || !result.success) return;

    const { mode, color, alpha, power, speed, duration, waitForCompletion } = result.data;
    const updatedKind = mode === 'flash' ? { mode, color: { ...hexToColor(color), alpha } } : { mode, power, speed };
    if (duration !== savedDuration || waitForCompletion !== savedWaitForCompletion || JSON.stringify(updatedKind) !== JSON.stringify(kind)) {
      updateCommand({ kind: updatedKind, duration, waitForCompletion });
    }
  };

  useEffect(() => {
    reload(commandDataForForm);
    setMode(commandDataForForm.mode);
    setColor(commandDataForForm.color);
    setWaitForCompletion(commandDataForForm.waitForCompletion);
  }, [commandDataForForm, reload]);

  return (
    <CommandNode commandType={commandType} commentCount={comments.length} dialogsRef={dialogsRef} nodeId={id} selected={selected}>
      <InputFormContainer ref={formRef} onBlur={onBlur} key={id} onSubmit={(event) => event.preventDefault()}>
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
        <InputWithLeftLabelContainer className="nodrag" onDoubleClick={(event) => event.stopPropagation()}>
          <Label htmlFor={`${id}-wait-for-completion`}>{t('event_command_screen_animation_wait_for_completion')}</Label>
          <Toggle
            id={`${id}-wait-for-completion`}
            name="waitForCompletion"
            checked={waitForCompletion}
            onChange={(event) => setWaitForCompletion(event.currentTarget.checked)}
          />
        </InputWithLeftLabelContainer>
      </InputFormContainer>
    </CommandNode>
  );
};
