import { z } from 'zod';
import { EVENT_COMMAND_MEMORIZE_BACKGROUND_SOUNDS_VALIDATOR } from './audioCommands/memorizeBackgroundSounds';
import { EVENT_COMMAND_PLAY_SOUND_VALIDATOR } from './audioCommands/playSound';
import { EVENT_COMMAND_RESTORE_BACKGROUND_SOUNDS_VALIDATOR } from './audioCommands/restoreBackgroundSounds';
import { EVENT_COMMAND_STOP_SOUNDS_VALIDATOR } from './audioCommands/stopSounds';
import type { StudioEventCommandCategory } from './category';
import { EVENT_COMMAND_STOP_EVENT_EXECUTION_VALIDATOR } from './flowControlCommands/stopEventExecution';
import { EVENT_COMMAND_WAIT_VALIDATOR } from './flowControlCommands/wait';
import { EVENT_COMMAND_CALL_SCENE_BESTIARY_VALIDATOR } from './gameInterfaceCommands/callSceneBestiary';
import { EVENT_COMMAND_CALL_SCENE_MYSTERY_GIFT_VALIDATOR } from './gameInterfaceCommands/callSceneMysteryGift';
import { EVENT_COMMAND_CALL_SCENE_TRAINER_CARD_VALIDATOR } from './gameInterfaceCommands/callSceneTrainerCard';
import { EVENT_COMMAND_MANAGE_ACCESS_MAIN_MENU_VALIDATOR } from './gameInterfaceCommands/manageAccessMainMenu';
import { EVENT_COMMAND_RETURN_TO_TITLE_SCREEN_VALIDATOR } from './gameInterfaceCommands/returnToTitleScreen';
import { COMMAND_CONNECTION_ID_VALIDATOR, EVENT_COMMAND_CONNECTION_VALIDATOR, EVENT_COMMAND_STUDIO_DATA_VALIDATOR } from './globalCommand';
import { EVENT_COMMAND_SHOW_CHOICE_VALIDATOR } from './messageCommands/showChoice';
import { EVENT_COMMAND_SHOW_MESSAGE_VALIDATOR } from './messageCommands/showMessage';
import { EVENT_COMMAND_WAIT_MOVEMENT_COMPLETION_VALIDATOR } from './movementCommands/waitMovementCompletion';
import { EVENT_COMMAND_COMPLETE_QUEST_VALIDATOR } from './questCommands/completeQuest';
import { EVENT_COMMAND_FAIL_QUEST_VALIDATOR } from './questCommands/failQuest';
import { EVENT_COMMAND_START_QUEST_VALIDATOR } from './questCommands/startQuest';
import { EVENT_COMMAND_MANAGE_ACCESS_SAVE_MENU_VALIDATOR } from './saveCommands/manageAccessSaveMenu';
import { EVENT_COMMAND_OPEN_SAVE_MENU_VALIDATOR } from './saveCommands/openSaveMenu';
import { EVENT_COMMAND_INSERT_SCRIPT_VALIDATOR } from './scriptCommands/insertScript';
import { EVENT_COMMAND_START_VALIDATOR } from './startCommands/start';
import { EVENT_COMMAND_SHOW_SCREEN_ANIMATION_VALIDATOR } from './visualEffectCommands/showScreenAnimation';

export type StudioEventCommandConnection = z.infer<typeof EVENT_COMMAND_CONNECTION_VALIDATOR>;

const GENERIC_COMMAND = <T extends string>(type: T) =>
  z.object({
    type: z.literal(type),
    connections: z.record(COMMAND_CONNECTION_ID_VALIDATOR, EVENT_COMMAND_CONNECTION_VALIDATOR),
    studioData: EVENT_COMMAND_STUDIO_DATA_VALIDATOR,
  });

export const EVENT_COMMAND_VALIDATOR = z.discriminatedUnion('type', [
  EVENT_COMMAND_SHOW_MESSAGE_VALIDATOR,
  EVENT_COMMAND_SHOW_CHOICE_VALIDATOR,
  GENERIC_COMMAND('wait_key_press'),
  GENERIC_COMMAND('record_key_press'),
  GENERIC_COMMAND('input_creature_name'),
  GENERIC_COMMAND('input_character_name'),
  GENERIC_COMMAND('ask_player_for_number'),
  GENERIC_COMMAND('create_loop'),
  GENERIC_COMMAND('exit_loop'),
  GENERIC_COMMAND('manage_conditions'),
  GENERIC_COMMAND('go_to'),
  EVENT_COMMAND_STOP_EVENT_EXECUTION_VALIDATOR,
  EVENT_COMMAND_WAIT_VALIDATOR,
  GENERIC_COMMAND('call_event'),
  GENERIC_COMMAND('trigger_event'),
  GENERIC_COMMAND('change_event_parameters'),
  GENERIC_COMMAND('move_event'),
  GENERIC_COMMAND('teleport_event'),
  GENERIC_COMMAND('teleport_player'),
  EVENT_COMMAND_WAIT_MOVEMENT_COMPLETION_VALIDATOR,
  GENERIC_COMMAND('manage_event_reappearance'),
  GENERIC_COMMAND('manage_path_finding'),
  GENERIC_COMMAND('manage_follow_me'),
  GENERIC_COMMAND('manage_variables'),
  GENERIC_COMMAND('manage_event_variables'),
  GENERIC_COMMAND('manage_timer'),
  GENERIC_COMMAND('change_character_name'),
  GENERIC_COMMAND('start_trainer_battle'),
  GENERIC_COMMAND('start_wild_encounter'),
  GENERIC_COMMAND('start_scripted_battle'),
  GENERIC_COMMAND('manage_random_encounters'),
  GENERIC_COMMAND('manage_player_items'),
  GENERIC_COMMAND('manage_player_money'),
  GENERIC_COMMAND('manage_dex'),
  GENERIC_COMMAND('set_active_dex'),
  GENERIC_COMMAND('give_badge'),
  EVENT_COMMAND_MANAGE_ACCESS_SAVE_MENU_VALIDATOR,
  EVENT_COMMAND_OPEN_SAVE_MENU_VALIDATOR,
  GENERIC_COMMAND('manage_autosave'),
  GENERIC_COMMAND('force_autosave'),
  GENERIC_COMMAND('force_save'),
  GENERIC_COMMAND('open_scene'),
  GENERIC_COMMAND('open_shop'),
  GENERIC_COMMAND('open_custom_scene'),
  EVENT_COMMAND_CALL_SCENE_BESTIARY_VALIDATOR,
  EVENT_COMMAND_CALL_SCENE_MYSTERY_GIFT_VALIDATOR,
  EVENT_COMMAND_CALL_SCENE_TRAINER_CARD_VALIDATOR,
  EVENT_COMMAND_MANAGE_ACCESS_MAIN_MENU_VALIDATOR,
  GENERIC_COMMAND('trigger_game_over'),
  EVENT_COMMAND_RETURN_TO_TITLE_SCREEN_VALIDATOR,
  GENERIC_COMMAND('open_creature_shop'),
  EVENT_COMMAND_START_QUEST_VALIDATOR,
  GENERIC_COMMAND('display_hidden_objective'),
  GENERIC_COMMAND('validate_quest_objectives'),
  GENERIC_COMMAND('display_quest_progress'),
  EVENT_COMMAND_COMPLETE_QUEST_VALIDATOR,
  EVENT_COMMAND_FAIL_QUEST_VALIDATOR,
  EVENT_COMMAND_PLAY_SOUND_VALIDATOR,
  EVENT_COMMAND_STOP_SOUNDS_VALIDATOR,
  GENERIC_COMMAND('change_default_sound'),
  EVENT_COMMAND_MEMORIZE_BACKGROUND_SOUNDS_VALIDATOR,
  EVENT_COMMAND_RESTORE_BACKGROUND_SOUNDS_VALIDATOR,
  GENERIC_COMMAND('play_creature_cry'),
  GENERIC_COMMAND('change_screen_tone'),
  GENERIC_COMMAND('display_animation'),
  EVENT_COMMAND_SHOW_SCREEN_ANIMATION_VALIDATOR,
  GENERIC_COMMAND('display_emotion'),
  GENERIC_COMMAND('manage_image'),
  GENERIC_COMMAND('manage_camera'),
  GENERIC_COMMAND('manage_dynamic_light'),
  GENERIC_COMMAND('change_weather'),
  GENERIC_COMMAND('manage_map_fog'),
  GENERIC_COMMAND('manage_map_panorama'),
  GENERIC_COMMAND('change_battle_background'),
  EVENT_COMMAND_INSERT_SCRIPT_VALIDATOR,
  EVENT_COMMAND_START_VALIDATOR,
]);

export type StudioEventCommand = z.infer<typeof EVENT_COMMAND_VALIDATOR>;
export type StudioEventCommandType = z.infer<typeof EVENT_COMMAND_VALIDATOR>['type'];
export type StudioEventCommandData<T> = Omit<T, 'connections' | 'studioData'>;

export type EventCommandForCategory = {
  commandType: StudioEventCommandType;
  helper?: boolean;
  enabled?: boolean;
};

export const COMMANDS_FROM_CATEGORY: Record<StudioEventCommandCategory, EventCommandForCategory[]> = {
  messages: [{ commandType: 'show_message', enabled: true }, { commandType: 'show_choice' }],
  player_interactions: [
    { commandType: 'wait_key_press' },
    { commandType: 'record_key_press' },
    { commandType: 'input_creature_name' },
    { commandType: 'input_character_name' },
    { commandType: 'ask_player_for_number' },
  ],
  flow_control: [
    { commandType: 'create_loop' },
    { commandType: 'exit_loop' },
    { commandType: 'manage_conditions' },
    { commandType: 'go_to' },
    { commandType: 'wait_for_set_time', enabled: true },
    { commandType: 'stop_event_execution' },
    { commandType: 'call_event' },
    { commandType: 'trigger_event' },
  ],
  movement: [
    { commandType: 'change_event_parameters' },
    { commandType: 'move_event' },
    { commandType: 'teleport_event' },
    { commandType: 'teleport_player' },
    { commandType: 'wait_move_completion' },
    { commandType: 'manage_event_reappearance' },
    { commandType: 'manage_path_finding' },
    { commandType: 'manage_follow_me' },
  ],
  game_data: [
    { commandType: 'manage_variables' },
    { commandType: 'manage_event_variables' },
    { commandType: 'manage_timer' },
    { commandType: 'change_character_name' },
  ],
  battles: [
    { commandType: 'start_trainer_battle' },
    { commandType: 'start_wild_encounter' },
    { commandType: 'start_scripted_battle' },
    { commandType: 'manage_random_encounters' },
  ],
  inventory: [
    { commandType: 'manage_player_items' },
    { commandType: 'manage_player_money' },
    { commandType: 'manage_dex' },
    { commandType: 'set_active_dex' },
    { commandType: 'give_badge' },
  ],
  save: [
    { commandType: 'manage_access_save_menu' },
    { commandType: 'open_save_menu' },
    { commandType: 'manage_autosave' },
    { commandType: 'force_autosave' },
    { commandType: 'force_save' },
  ],
  game_interfaces: [
    { commandType: 'open_scene' },
    { commandType: 'open_shop' },
    { commandType: 'open_creature_shop' },
    { commandType: 'call_scene_bestiary', enabled: true },
    { commandType: 'call_scene_mystery_gift', enabled: true },
    { commandType: 'call_scene_trainer_card', enabled: true },
    { commandType: 'manage_access_main_menu' },
    { commandType: 'trigger_game_over' },
    { commandType: 'return_to_title_screen' },
    { commandType: 'open_custom_scene' },
  ],
  quests: [
    { commandType: 'start_quest' },
    { commandType: 'display_hidden_objective' },
    { commandType: 'validate_quest_objectives' },
    { commandType: 'display_quest_progress' },
    { commandType: 'complete_quest', helper: true },
    { commandType: 'fail_quest' },
  ],
  audio: [
    { commandType: 'play_sound' },
    { commandType: 'stop_sounds' },
    { commandType: 'change_default_sound' },
    { commandType: 'memorize_background_sounds' },
    { commandType: 'restore_background_sounds' },
    { commandType: 'play_creature_cry' },
  ],
  visual_effects: [
    { commandType: 'change_screen_tone' },
    { commandType: 'display_animation' },
    { commandType: 'show_screen_animation', enabled: true },
    { commandType: 'display_emotion' },
    { commandType: 'manage_image' },
    { commandType: 'manage_camera' },
    { commandType: 'manage_dynamic_light' },
  ],
  visual_environment: [
    { commandType: 'change_weather' },
    { commandType: 'manage_map_fog' },
    { commandType: 'manage_map_panorama' },
    { commandType: 'change_battle_background' },
  ],
  scripting: [{ commandType: 'insert_script', enabled: true }],
  start: [{ commandType: 'start', enabled: true }],
};
