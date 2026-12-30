import { POSITIVE_OR_ZERO_INT } from '@modelEntities/common';
import { DB_SYMBOL_VALIDATOR } from '@modelEntities/dbSymbol';
import { z } from 'zod';
import { COMMAND_CONNECTION_ID_VALIDATOR, EVENT_COMMAND_CONNECTION_VALIDATOR, EVENT_COMMAND_STUDIO_DATA_VALIDATOR } from '../globalCommand';

export const EVENT_COMMAND_CALL_SCENE_BESTIARY_VALIDATOR = z.object({
  type: z.literal('call_scene_bestiary'),
  kind: z.union([
    z.object({ mode: z.literal('browse_bestiary'), bestiaryVariantDbSymbol: DB_SYMBOL_VALIDATOR }),
    z.object({
      mode: z.literal('show_bestiary_entry'),
      creature: z.object({
        dbSymbol: DB_SYMBOL_VALIDATOR,
        form: POSITIVE_OR_ZERO_INT,
      }),
    }),
  ]),
  connections: z.record(COMMAND_CONNECTION_ID_VALIDATOR, EVENT_COMMAND_CONNECTION_VALIDATOR),
  studioData: EVENT_COMMAND_STUDIO_DATA_VALIDATOR,
});

export type StudioEventCommandCallSceneBestiary = z.infer<typeof EVENT_COMMAND_CALL_SCENE_BESTIARY_VALIDATOR>;
