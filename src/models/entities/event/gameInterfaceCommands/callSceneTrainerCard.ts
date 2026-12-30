import { z } from 'zod';
import { COMMAND_CONNECTION_ID_VALIDATOR, EVENT_COMMAND_CONNECTION_VALIDATOR, EVENT_COMMAND_STUDIO_DATA_VALIDATOR } from '../globalCommand';

export const EVENT_COMMAND_CALL_SCENE_TRAINER_CARD_VALIDATOR = z.object({
  type: z.literal('call_scene_trainer_card'),
  connections: z.record(COMMAND_CONNECTION_ID_VALIDATOR, EVENT_COMMAND_CONNECTION_VALIDATOR),
  studioData: EVENT_COMMAND_STUDIO_DATA_VALIDATOR,
});

export type StudioEventCommandCallSceneTrainerCard = z.infer<typeof EVENT_COMMAND_CALL_SCENE_TRAINER_CARD_VALIDATOR>;
