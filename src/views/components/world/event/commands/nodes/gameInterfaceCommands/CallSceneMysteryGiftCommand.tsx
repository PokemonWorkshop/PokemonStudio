import { StudioEventCommandData } from '@modelEntities/event/command';
import type { StudioEventCommandCallSceneMysteryGift } from '@modelEntities/event/gameInterfaceCommands/callSceneMysteryGift';
import React from 'react';
import { useCommandNode } from '../../../hooks/useCommandNode';
import { CommandNodeProps } from '../../CommandNodeProps';

export const CallSceneMysteryGiftCommand = ({ id, data: { dialogsRef: commandDialogsRef, command, comments }, selected }: CommandNodeProps) => {
  const { CommandNode } = useCommandNode<StudioEventCommandCallSceneMysteryGift>(id);
  const { type: commandType } = command as StudioEventCommandData<StudioEventCommandCallSceneMysteryGift>;

  return (
    <>
      <CommandNode commandType={commandType} commentCount={comments.length} dialogsRef={commandDialogsRef} nodeId={id} selected={selected}>
        <></>
      </CommandNode>
    </>
  );
};
