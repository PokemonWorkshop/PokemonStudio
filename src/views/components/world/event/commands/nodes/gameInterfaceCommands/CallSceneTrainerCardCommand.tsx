import { StudioEventCommandData } from '@modelEntities/event/command';
import type { StudioEventCommandCallSceneTrainerCard } from '@modelEntities/event/gameInterfaceCommands/callSceneTrainerCard';
import React from 'react';
import { useCommandNode } from '../../../hooks/useCommandNode';
import { CommandNodeProps } from '../../CommandNodeProps';

export const CallSceneTrainerCardCommand = ({ id, data: { dialogsRef: commandDialogsRef, command, comments }, selected }: CommandNodeProps) => {
  const { CommandNode } = useCommandNode<StudioEventCommandCallSceneTrainerCard>(id);
  const { type: commandType } = command as StudioEventCommandData<StudioEventCommandCallSceneTrainerCard>;

  return (
    <>
      <CommandNode commandType={commandType} commentCount={comments.length} dialogsRef={commandDialogsRef} nodeId={id} selected={selected}>
        <></>
      </CommandNode>
    </>
  );
};
