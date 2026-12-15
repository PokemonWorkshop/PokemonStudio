import { POSITIVE_FLOAT, POSITIVE_INT, POSITIVE_OR_ZERO_INT } from '@modelEntities/common';
import { z } from 'zod';
import { COMMAND_CONNECTION_ID_VALIDATOR, EVENT_COMMAND_CONNECTION_VALIDATOR, EVENT_COMMAND_STUDIO_DATA_VALIDATOR } from '../globalCommand';

export const EVENT_COMMAND_SHOW_SCREEN_ANIMATION_VALIDATOR = z.object({
  type: z.literal('show_screen_animation'),
  kind: z.union([
    z.object({
      mode: z.literal('flash'),
      color: z.object({
        red: POSITIVE_OR_ZERO_INT.max(255),
        green: POSITIVE_OR_ZERO_INT.max(255),
        blue: POSITIVE_OR_ZERO_INT.max(255),
        alpha: POSITIVE_OR_ZERO_INT.max(255),
      }),
    }),
    z.object({
      mode: z.literal('shake'),
      power: POSITIVE_INT.min(1).max(9),
      speed: POSITIVE_INT.min(1).max(9),
    }),
  ]),
  duration: POSITIVE_FLOAT.step(0.001).max(99),
  waitForCompletion: z.boolean().default(false),
  connections: z.record(COMMAND_CONNECTION_ID_VALIDATOR, EVENT_COMMAND_CONNECTION_VALIDATOR),
  studioData: EVENT_COMMAND_STUDIO_DATA_VALIDATOR,
});

const [FLASH_FIELDS, SHAKE_FIELDS] = EVENT_COMMAND_SHOW_SCREEN_ANIMATION_VALIDATOR.shape.kind.options;

export const SHOW_SCREEN_ANIMATION_EDITOR_SCHEMA = z.object({
  mode: z.enum(['flash', 'shake']),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  alpha: FLASH_FIELDS.shape.color.shape.alpha,
  power: SHAKE_FIELDS.shape.power,
  speed: SHAKE_FIELDS.shape.speed,
  duration: POSITIVE_FLOAT.step(0.001).max(99),
  waitForCompletion: z.boolean(),
});

export type StudioEventCommandShowScreenAnimation = z.infer<typeof EVENT_COMMAND_SHOW_SCREEN_ANIMATION_VALIDATOR>;
