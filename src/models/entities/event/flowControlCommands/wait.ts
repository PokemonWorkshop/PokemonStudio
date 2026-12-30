import { POSITIVE_FLOAT } from '@modelEntities/common';
import { z } from 'zod';
import { COMMAND_CONNECTION_ID_VALIDATOR, EVENT_COMMAND_CONNECTION_VALIDATOR, EVENT_COMMAND_STUDIO_DATA_VALIDATOR } from '../globalCommand';

export const EVENT_COMMAND_WAIT_VALIDATOR = z.object({
  type: z.literal('wait_for_set_time'),
  waitDuration: POSITIVE_FLOAT.step(0.001).max(99),
  connections: z.record(COMMAND_CONNECTION_ID_VALIDATOR, EVENT_COMMAND_CONNECTION_VALIDATOR),
  studioData: EVENT_COMMAND_STUDIO_DATA_VALIDATOR,
});

export type StudioEventCommandWait = z.infer<typeof EVENT_COMMAND_WAIT_VALIDATOR>;
