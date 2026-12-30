import { Editor } from '@components/editor';
import { EditorHandlingClose, useEditorHandlingClose } from '@components/editor/useHandleCloseEditor';
import { Input } from '@components/inputs';
import { InputContainer, InputFormContainer } from '@components/inputs/InputContainer';
import { EVENT_COMMAND_WAIT_VALIDATOR, StudioEventCommandWait } from '@modelEntities/event/flowControlCommands/wait';
import { useInputAttrsWithLabel } from '@src/hooks/useInputAttrs';
import { useZodForm } from '@src/hooks/useZodForm';
import React, { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { useCommandEditor } from '../../../hooks/useCommandEditor';
import { EventEditorProps } from '../EventEditorProps';

const WaitInputContainer = styled(InputContainer)`
  div > ${Input} {
    width: 100px;
  }
`;

const WAIT_EDITOR_SCHEMA = EVENT_COMMAND_WAIT_VALIDATOR.pick({ waitDuration: true });

export const WaitEditor = forwardRef<EditorHandlingClose, EventEditorProps>(({ commandId: defaultCommandId, event }, ref) => {
  const { command, updateCommand } = useCommandEditor<StudioEventCommandWait>(event, defaultCommandId);
  const { canClose, getFormData, defaults, formRef } = useZodForm(WAIT_EDITOR_SCHEMA, command);
  const { EmbeddedUnitInput } = useInputAttrsWithLabel(WAIT_EDITOR_SCHEMA, defaults);
  const { t } = useTranslation();

  const onClose = () => {
    const result = canClose() && getFormData();
    if (!result || !result.success) return;

    updateCommand(result.data);
  };
  useEditorHandlingClose(ref, onClose, canClose);

  return (
    <Editor type="edit" title={t('event_command_wait_for_set_time')}>
      <InputFormContainer ref={formRef} onSubmit={(e) => e.preventDefault()}>
        <WaitInputContainer size="s">
          <EmbeddedUnitInput name="waitDuration" label={t('event_command_wait_for_set_time_duration')} labelLeft unit="s" required />
        </WaitInputContainer>
      </InputFormContainer>
    </Editor>
  );
});

WaitEditor.displayName = 'WaitEditor';
