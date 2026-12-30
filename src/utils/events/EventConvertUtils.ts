import { StudioEventCommandMemorizeBackgroundSounds } from '@modelEntities/event/audioCommands/memorizeBackgroundSounds';
import { StudioEventCommandPlaySound } from '@modelEntities/event/audioCommands/playSound';
import { StudioEventCommandRestoreBackgroundSounds } from '@modelEntities/event/audioCommands/restoreBackgroundSounds';
import { StudioEventCommandStopSounds } from '@modelEntities/event/audioCommands/stopSounds';
import { StudioEventCommand } from '@modelEntities/event/command';
import { Appearance, EventAppearance, LinkParameter, MapEventLink, StudioEvent } from '@modelEntities/event/event';
import type { StudioEventCommandStopEventExecution } from '@modelEntities/event/flowControlCommands/stopEventExecution';
import type { StudioEventCommandWait } from '@modelEntities/event/flowControlCommands/wait';
import { AudioChannel, CommandId } from '@modelEntities/event/globalCommand';
import { StudioEventCommandWaitMovementCompletion } from '@modelEntities/event/movementCommands/waitMovementCompletion';
import { StudioEventCommandInsertScript } from '@modelEntities/event/scriptCommands/insertScript';
import { StudioEventCommandStart, StudioEventTrigger } from '@modelEntities/event/startCommands/start';
import {
  EVENT_COMMAND_SHOW_SCREEN_ANIMATION_VALIDATOR,
  StudioEventCommandShowScreenAnimation,
} from '@modelEntities/event/visualEffectCommands/showScreenAnimation';
import { ProjectData } from '@src/GlobalStateProvider';
import {
  createInsertScriptCommand,
  createMemorizeBackgroundSoundsCommand,
  createPlaySoundCommand,
  createRestoreBackgroundSoundsCommand,
  createStopEventExecutionCommand,
  createStopSoundsCommand,
  createWaitMovementCompletionCommand,
} from '@utils/eventCommandCreation';
import { EVENT_GRID_SIZE, getCommandId } from './EventUtils';
import type { ConversionData, RMXPEvent, RMXPEventCommand, RMXPEventPage } from './types';

export const RMXP_TRIGGER_TO_STUDIO_TRIGGER: Record<number, StudioEventTrigger> = {
  0: 'key_press', // action button
  1: 'contact', // contact with player
  2: 'overlap', // contact with event
  3: 'cinematic', // autorun
  4: 'parallel', // parallel processing
};

// Based from Game_Event and Sprite_Characters PSDK scripts

/** Tag inside an event that put it in the surfing state */
const getSurfingTagFromEventName = (name: string) => name.includes('surf_');

/** Tag that sets the event in an invisible state (not triggerd unless in front of it) */
const getInvisibleEventTagFromEventName = (name: string) => name === 'OBJ_INVISIBLE' || name.includes('invisible_');

/** Tag that tells the event to always take the character_name of the first page when page change */
const getAutoCharsetFromEventName = (name: string) => name.includes('$');

/** Tag that tells the event not to push particles when it moves */
const getParticleOffFromEventName = (name: string) => name.includes('[particle=off]');

/** Tag that detect offset_screen */
const getOffsetFromEventName = (name: string, offset: 'x' | 'y') => {
  const match = offset === 'x' ? name.match(/\[offset_x=(\d+)\]/) : name.match(/\[offset_y=(\d+)\]/);
  if (match) return parseInt(match[1], 10);

  return 0;
};

/** Tag that forbid the creation of a Sprite_Character for this event */
const getNoSpriteTagFromEventName = (name: string) => name.includes('[sprite=off]');

/** Tag that give the event an symbol alias */
const getSymbolAliasTag = (name: string) => {
  const match = name.match(/\[alias=([a-z\-0-9\-_]+)\]/);
  if (match) return match[1];

  return '';
};

/** Tag that detect z= */
const getZTagFromEventName = (name: string) => {
  const match = name.match(/\[z=(\d+)\]/);
  if (match) return parseInt(match[1], 10);

  return 0;
};

/** Tag enabling no slide */
const getNoSlideTagFromEventName = (name: string) => name.includes('[noslide=on]');

/** Tag enabling reflection */
const getReflectionTagFromEventName = (name: string) => name.includes('[reflection=on]');

/** Tag that disable shadow */
const getDisableShadowTagFromEventName = (name: string) => name.includes('§');

/** Tag that add 1 to the superiority of the Sprite_Character */
const getSupTagFromEventName = (name: string) => name.startsWith('¤');

const createEventAppearance = (rmxpEvent: RMXPEvent, pageIndex: number): EventAppearance => {
  const name = rmxpEvent.name;
  const graphic = rmxpEvent.pages[pageIndex].graphic;
  const tileId = graphic.tileId;

  const appearance: Appearance =
    tileId !== 0
      ? { isFromTileset: true, tileId }
      : {
          isFromTileset: false,
          characterName: graphic.characterName,
          pattern: graphic.pattern,
        };

  return {
    appearance,
    direction: graphic.direction,
    hue: graphic.characterHue,
    opacity: graphic.opacity,
    blendType: graphic.blendType,
    hasReflection: getReflectionTagFromEventName(name),
    hasShadow: !getDisableShadowTagFromEventName(name),
    isInvisible: getInvisibleEventTagFromEventName(name),
    isSurfing: getSurfingTagFromEventName(name),
    offsets: {
      x: getOffsetFromEventName(name, 'x'),
      y: getOffsetFromEventName(name, 'y'),
    },
  };
};

const createLinkParameters = (rmxpEvent: RMXPEvent, pageIndex: number): LinkParameter => {
  const name = rmxpEvent.name;
  const page = rmxpEvent.pages[pageIndex];

  return {
    moveType: page.moveType,
    moveSpeed: page.moveSpeed,
    moveFrequency: page.moveFrequency,
    isAlwaysOnTop: page.isAlwaysOnTop,
    isDirectionFix: page.isDirectionFix,
    isStepAnime: page.isStepAnime,
    isThrough: page.isThrough,
    isWalkAnime: page.isWalkAnime,
    hasParticuleOff: getParticleOffFromEventName(name),
    hasNoSlide: getNoSlideTagFromEventName(name),
    hasSubTag: getSupTagFromEventName(name),
    hasNoSpriteTag: getNoSpriteTagFromEventName(name),
    symbolAliasTag: getSymbolAliasTag(name),
  };
};

const createNewEventLink = (allEvents: ProjectData['events'], rmxpEvent: RMXPEvent, event: StudioEvent): MapEventLink => {
  return {
    conditions: [], // TODO:
    parameters: createLinkParameters(rmxpEvent, 0),
    eventDbSymbol: event.dbSymbol,
    defaultAppearance: createEventAppearance(rmxpEvent, 0),
    position: {
      x: rmxpEvent.x,
      y: rmxpEvent.y,
      z: getZTagFromEventName(rmxpEvent.name),
    },
  };
};

/*const getEventTriggers = (rmxpEvent: RMXPEvent): StudioEvent['triggers'] => {
  return rmxpEvent.pages.map(({ trigger, condition }) => ({
    type: RMXP_TRIGGER_TO_STUDIO_TRIGGER[trigger],
    conditions: [], // TODO: convert rmxp condition to studio condition
    commandId: '' as CommandId, // TODO: replace '' by ??
  }));
};

export const createCustomEvent = (allEvents: ProjectData['events'], rmxpEvent: RMXPEvent): CustomEvent => {
  const newEvent = createEvent(allEvents);
  return {
    ...newEvent,
    triggers: getEventTriggers(rmxpEvent),
    commands: {} as Record<CommandId, StudioEventCommand>, // TODO: implement command lists
  };
};*/

// Utility function to convert commands 241, 245, 249, and 250
const convertPlaySoundCommand = (_: StudioEvent, channel: AudioChannel, params: unknown[]): StudioEventCommandPlaySound => {
  const commandData = (params[0] as Array<string | number>) || [100, '', 100];
  const filename = (commandData[1] as string) || '';
  const volume = (commandData[0] as number) ?? 100;
  const pitch = (commandData[2] as number) || 100;
  return {
    type: 'play_sound',
    connections: {},
    studioData: { x: 0, y: 0, comments: [] },
    ...createPlaySoundCommand(_, channel, `${channel}/${filename}`, volume, pitch),
  };
};

// RMXP commands use 30 frames per second.
const rmxpFramesToSeconds = (frames: number) => Math.trunc((frames / 30) * 1000) / 1000;

// RMXP command 106
const convertWaitCommand = (_: StudioEvent, params: unknown[]): StudioEventCommandWait => {
  const waitDurationFrames = (params[0] as number) ?? 1;
  const waitDuration = rmxpFramesToSeconds(waitDurationFrames);
  return {
    type: 'wait_for_set_time',
    connections: {},
    studioData: { x: 0, y: 0, comments: [] },
    waitDuration,
  };
};

// RMXP command 115
const convertStopEventExecutionCommand = (): StudioEventCommandStopEventExecution => ({
  type: 'stop_event_execution',
  connections: {},
  studioData: { x: 0, y: 0, comments: [] },
  ...createStopEventExecutionCommand(),
});

// RMXP command 210
const convertWaitMovementCompletionCommand = (): StudioEventCommandWaitMovementCompletion => ({
  type: 'wait_move_completion',
  connections: {},
  studioData: { x: 0, y: 0, comments: [] },
  ...createWaitMovementCompletionCommand(),
});

const buildScreenAnimationCommand = (kind: unknown, frames: number): StudioEventCommandShowScreenAnimation | undefined => {
  const result = EVENT_COMMAND_SHOW_SCREEN_ANIMATION_VALIDATOR.safeParse({
    type: 'show_screen_animation',
    kind,
    duration: rmxpFramesToSeconds(frames),
    waitForCompletion: false,
    connections: {},
    studioData: { x: 0, y: 0, comments: [] },
  });
  return result.success ? result.data : undefined;
};

// RMXP command 224
const convertScreenFlashCommand = (_: StudioEvent, [color, frames]: unknown[]) => {
  if (!Array.isArray(color) || color.length !== 1 || typeof frames !== 'number') return;
  const [bytes] = color;
  if (!Array.isArray(bytes) || bytes.length !== 32) return;
  if (!bytes.every((byte) => Number.isInteger(byte) && byte >= 0 && byte <= 255)) return;

  const channels = new DataView(Uint8Array.from(bytes).buffer);
  return buildScreenAnimationCommand(
    {
      mode: 'flash',
      color: {
        red: Math.round(channels.getFloat64(0, true)),
        green: Math.round(channels.getFloat64(8, true)),
        blue: Math.round(channels.getFloat64(16, true)),
        alpha: Math.round(channels.getFloat64(24, true)),
      },
    },
    frames,
  );
};

// RMXP command 225
const convertScreenShakeCommand = (_: StudioEvent, [power, speed, frames]: unknown[]) => {
  if (typeof frames !== 'number') return;
  return buildScreenAnimationCommand({ mode: 'shake', power, speed }, frames);
};

// RMXP commands 241
const convertPlaySoundCommandBGM = (_: StudioEvent, params: unknown[]): StudioEventCommandPlaySound => {
  return convertPlaySoundCommand(_, 'bgm', params);
};

// RMXP commands 242
const convertStopSoundsCommandBGM = (_: StudioEvent, params: unknown[]): StudioEventCommandStopSounds => {
  const fadeTime = (params[0] as number) || 1;
  return {
    type: 'stop_sounds',
    connections: {},
    studioData: { x: 0, y: 0, comments: [] },
    ...createStopSoundsCommand(_, ['bgm'], fadeTime),
  };
};

// RMXP command 245
const convertPlaySoundCommandBGS = (_: StudioEvent, params: unknown[]): StudioEventCommandPlaySound => {
  return convertPlaySoundCommand(_, 'bgs', params);
};

// RMXP command 246
const convertStopSoundsCommandBGS = (_: StudioEvent, params: unknown[]): StudioEventCommandStopSounds => {
  const fadeTime = (params[0] as number) || 1;
  return {
    type: 'stop_sounds',
    connections: {},
    studioData: { x: 0, y: 0, comments: [] },
    ...createStopSoundsCommand(_, ['bgs'], fadeTime),
  };
};

// RMXP command 247
const convertMemorizeBackgroundSoundsCommand = (): StudioEventCommandMemorizeBackgroundSounds => ({
  type: 'memorize_background_sounds',
  connections: {},
  studioData: { x: 0, y: 0, comments: [] },
  ...createMemorizeBackgroundSoundsCommand(),
});

// RMXP command 248
const convertRestoreBackgroundSoundsCommand = (): StudioEventCommandRestoreBackgroundSounds => ({
  type: 'restore_background_sounds',
  connections: {},
  studioData: { x: 0, y: 0, comments: [] },
  ...createRestoreBackgroundSoundsCommand(),
});

// RMXP command 249
const convertPlaySoundCommandME = (_: StudioEvent, params: unknown[]): StudioEventCommandPlaySound => {
  return convertPlaySoundCommand(_, 'me', params);
};

// RMXP command 250
const convertPlaySoundCommandSE = (_: StudioEvent, params: unknown[]): StudioEventCommandPlaySound => {
  return convertPlaySoundCommand(_, 'se', params);
};

// RMXP command 251
const convertStopSoundsCommandSE = (_: StudioEvent): StudioEventCommandStopSounds => ({
  type: 'stop_sounds',
  connections: {},
  studioData: { x: 0, y: 0, comments: [] },
  ...createStopSoundsCommand(_, ['se'], 1),
});

// RMXP command 355
const convertInsertScriptCommand = (_: StudioEvent, params: unknown[]): StudioEventCommandInsertScript => {
  const script = (params[0] as string) || '# unable to convert the script command';
  return {
    type: 'insert_script',
    connections: {},
    studioData: { x: 0, y: 0, comments: [] },
    ...createInsertScriptCommand(_, script),
  };
};

// RMXP command 655
const convertInsertScriptMultilineCommand = (_: StudioEvent, params: unknown[], command: StudioEventCommand): StudioEventCommandInsertScript => {
  const insertScriptCommand = command as StudioEventCommandInsertScript;
  const newScript = (params[0] as string) || '# unable to convert the script command';
  return {
    ...insertScriptCommand,
    script: `${insertScriptCommand.script}\n${newScript}`,
  };
};

const RMXPCommandToStudioCommand: Record<number, (event: StudioEvent, params: unknown[]) => StudioEventCommand | undefined> = {
  106: convertWaitCommand,
  115: convertStopEventExecutionCommand,
  210: convertWaitMovementCompletionCommand,
  224: convertScreenFlashCommand,
  225: convertScreenShakeCommand,
  241: convertPlaySoundCommandBGM,
  242: convertStopSoundsCommandBGM,
  245: convertPlaySoundCommandBGS,
  246: convertStopSoundsCommandBGS,
  247: convertMemorizeBackgroundSoundsCommand,
  248: convertRestoreBackgroundSoundsCommand,
  249: convertPlaySoundCommandME,
  250: convertPlaySoundCommandSE,
  251: convertStopSoundsCommandSE,
  355: convertInsertScriptCommand,
};

const RMXPCommandMultilineToStudioCommand: Record<
  number,
  (event: StudioEvent, params: unknown[], command: StudioEventCommand) => StudioEventCommand
> = {
  655: convertInsertScriptMultilineCommand,
};

export const convertCommand = (
  rmxpCommand: RMXPEventCommand,
  commands: StudioEvent['commands'],
  event: StudioEvent,
  conversionData: ConversionData,
): { command: StudioEventCommand; isNewCommand: boolean } | undefined => {
  const convertCommand = RMXPCommandToStudioCommand[rmxpCommand.code];
  if (convertCommand) {
    const command = convertCommand(event, rmxpCommand.parameters);
    return command && { command, isNewCommand: true };
  }

  const convertCommandMultiline = RMXPCommandMultilineToStudioCommand[rmxpCommand.code];
  if (!convertCommandMultiline || !conversionData.lastCommandId) return undefined;

  const lastCommand = commands[conversionData.lastCommandId];
  if (!lastCommand) return undefined;

  const commandMultiline = convertCommandMultiline(event, rmxpCommand.parameters, lastCommand);
  return { command: commandMultiline, isNewCommand: false };
};

export const convertTrigger = (event: StudioEvent, rmxpEvent: RMXPEvent, page: RMXPEventPage, pageIndex: number) => {
  const commandId = getCommandId(event) as CommandId;
  const command: StudioEventCommandStart = {
    type: 'start',
    connections: {},
    priority: rmxpEvent.pages.length - pageIndex,
    studioData: { comments: [], x: 0, y: (rmxpEvent.pages.length - pageIndex) * EVENT_GRID_SIZE * 8 },
    trigger: RMXP_TRIGGER_TO_STUDIO_TRIGGER[page.trigger],
  };
  return { command, commandId };
};
