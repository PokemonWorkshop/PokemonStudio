import { Input } from '@components/inputs';
import { InputFormContainer } from '@components/inputs/InputContainer';
import type { StudioEventCommandData } from '@modelEntities/event/command';
import { EVENT_COMMAND_WAIT_VALIDATOR, StudioEventCommandWait } from '@modelEntities/event/flowControlCommands/wait';
import { useNodeInputAttrsWithLabel } from '@src/hooks/useInputAttrs';
import { useZodForm } from '@src/hooks/useZodForm';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { useCommandNode } from '../../../hooks/useCommandNode';
import { CommandNodeProps } from '../../CommandNodeProps';

const WaitInputFormContainer = styled(InputFormContainer)`
  div > ${Input} {
    width: 100px;
  }
`;

const WAIT_EDITOR_SCHEMA = EVENT_COMMAND_WAIT_VALIDATOR.pick({ waitDuration: true });

export const WaitCommand = ({ id, data: { dialogsRef, command, comments }, selected }: CommandNodeProps) => {
  const { CommandNode, updateCommand } = useCommandNode<StudioEventCommandWait>(id);
  const { type: commandType, ...commandData } = command as StudioEventCommandData<StudioEventCommandWait>;
  const { canClose, getFormData, reload, defaults, formRef } = useZodForm(WAIT_EDITOR_SCHEMA, commandData);
  const { EmbeddedUnitInput } = useNodeInputAttrsWithLabel(WAIT_EDITOR_SCHEMA, defaults);
  const { t } = useTranslation();

  const onBlur = () => {
    const result = canClose() && getFormData();
    if (!result || !result.success) return;

    updateCommand(result.data);
  };

  useEffect(() => {
    reload(commandData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commandData]);

  return (
    <CommandNode commandType={commandType} commentCount={comments.length} dialogsRef={dialogsRef} nodeId={id} selected={selected}>
      <WaitInputFormContainer ref={formRef} onBlur={onBlur} key={id}>
        <EmbeddedUnitInput name="waitDuration" label={t('event_command_wait_for_set_time_duration')} labelLeft unit="s" className="nodrag nowheel" />
      </WaitInputFormContainer>
    </CommandNode>
  );
};
