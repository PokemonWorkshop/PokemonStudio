import type { StudioEventCommand, StudioEventCommandData, StudioEventCommandType } from '@modelEntities/event/command';
import { StudioEvent } from '@modelEntities/event/event';
import { AudioBackgroundChannel, AudioChannel } from '@modelEntities/event/globalCommand';
import type { StudioEventCommandShowScreenAnimation } from '@modelEntities/event/visualEffectCommands/showScreenAnimation';
import { findFirstAvailablePriorityEvent, findMultipleAvailableTextIdsEvent } from './ModelUtils';

export const createShowMessageCommand = (event: StudioEvent) => {
  const ids = findMultipleAvailableTextIdsEvent(event, 0, 2, []);
  return {
    message: ids[0],
    allowSkipping: false,
    narrator: ids[1],
    nameColor: '#000000',
    showMessageBox: true,
    messageBoxPosition: 'bottom',
    messageBoxAppearance: '',
    lookAtThisEvent: false,
    lookToOtherEvent: '__undef__',
    minimap: '',
    portraits: [],
  };
};

export const createShowChoiceCommand = (event: StudioEvent) => {
  const ids = findMultipleAvailableTextIdsEvent(event, 0, 2, []);
  return {
    choices: [ids[0], ids[1]],
    choicePosition: 'bottom',
    resultVariable: 26,
  };
};

export const createStopEventExecutionCommand = () => ({});

export const createWaitMovementCompletionCommand = () => {
  return {
    waitAllEvents: true,
    waitById: [],
    timeout: 0,
  };
};

export const createWaitCommand = () => ({ waitDuration: 1 });

export const DEFAULT_SCREEN_FLASH = { red: 255, green: 255, blue: 255, alpha: 255 };
export const DEFAULT_SCREEN_SHAKE = { power: 5, speed: 5 };

export const createShowScreenAnimationCommand = (): Omit<StudioEventCommandData<StudioEventCommandShowScreenAnimation>, 'type'> => ({
  kind: { mode: 'flash', color: { ...DEFAULT_SCREEN_FLASH } },
  duration: 1,
  waitForCompletion: false,
});

export const createOpenSaveMenuCommand = () => ({});
export const createManageAccessSaveMenuCommand = () => ({ action: 'enable' });

export const createCallSceneBestiaryCommand = () => ({ kind: { mode: 'browse_bestiary', bestiaryVariantDbSymbol: '__undef__' } });
export const createCallSceneMysteryGiftCommand = () => ({});
export const createCallSceneTrainerCardCommand = () => ({});
export const createReturnToTitleScreenCommand = () => ({});
export const createManageAccessMainMenuCommand = () => ({ action: 'enable' });

export const createStartQuestCommand = () => ({ quests: [] });
export const createCompleteQuestCommand = () => ({ quests: [] });
export const createFailQuestCommand = () => ({ quests: [] });

export const createMemorizeBackgroundSoundsCommand = () => ({ channels: ['bgm', 'bgs'] as AudioBackgroundChannel[] });
export const createRestoreBackgroundSoundsCommand = () => ({ channels: ['bgm', 'bgs'] as AudioBackgroundChannel[] });
export const createStopSoundsCommand = (_: StudioEvent, channels?: AudioChannel[], fadeTime?: number) => ({
  channels: channels || (['bgm', 'bgs'] as AudioChannel[]),
  fadeTime: fadeTime ?? 1,
});
export const createPlaySoundCommand = (_: StudioEvent, channel?: AudioChannel, filename?: string, volume?: number, pitch?: number) => ({
  channel: channel ?? 'bgm',
  filename: filename ?? '',
  volume: volume ?? 100,
  pitch: pitch ?? 100,
});

export const createInsertScriptCommand = (_: StudioEvent, script?: string) => ({ script: script || '' });

const createStartCommand = (event: StudioEvent) => {
  const priority = findFirstAvailablePriorityEvent(event, 1);
  return { trigger: 'key_press', priority };
};

const dummy = () => ({});

export const EventCommandCreation: Record<StudioEventCommandType, (event: StudioEvent) => Omit<StudioEventCommandData<StudioEventCommand>, 'type'>> =
  {
    show_message: createShowMessageCommand,
    show_choice: createShowChoiceCommand,
    wait_key_press: dummy,
    record_key_press: dummy,
    input_creature_name: dummy,
    input_character_name: dummy,
    ask_player_for_number: dummy,
    create_loop: dummy,
    exit_loop: dummy,
    manage_conditions: dummy,
    go_to: dummy,
    wait_for_set_time: createWaitCommand,
    stop_event_execution: createStopEventExecutionCommand,
    call_event: dummy,
    trigger_event: dummy,
    change_event_parameters: dummy,
    move_event: dummy,
    teleport_event: dummy,
    teleport_player: dummy,
    wait_move_completion: createWaitMovementCompletionCommand,
    manage_event_reappearance: dummy,
    manage_path_finding: dummy,
    manage_follow_me: dummy,
    manage_variables: dummy,
    manage_event_variables: dummy,
    manage_timer: dummy,
    change_character_name: dummy,
    start_trainer_battle: dummy,
    start_wild_encounter: dummy,
    start_scripted_battle: dummy,
    manage_random_encounters: dummy,
    manage_player_items: dummy,
    manage_player_money: dummy,
    manage_dex: dummy,
    set_active_dex: dummy,
    give_badge: dummy,
    manage_access_save_menu: createManageAccessSaveMenuCommand,
    open_save_menu: createOpenSaveMenuCommand,
    manage_autosave: dummy,
    force_autosave: dummy,
    force_save: dummy,
    open_scene: dummy,
    open_shop: dummy,
    open_custom_scene: dummy,
    call_scene_bestiary: createCallSceneBestiaryCommand,
    call_scene_mystery_gift: createCallSceneMysteryGiftCommand,
    call_scene_trainer_card: createCallSceneTrainerCardCommand,
    manage_access_main_menu: createManageAccessMainMenuCommand,
    trigger_game_over: dummy,
    return_to_title_screen: createReturnToTitleScreenCommand,
    open_creature_shop: dummy,
    start_quest: createStartQuestCommand,
    display_hidden_objective: dummy,
    validate_quest_objectives: dummy,
    display_quest_progress: dummy,
    complete_quest: createCompleteQuestCommand,
    fail_quest: createFailQuestCommand,
    play_sound: createPlaySoundCommand,
    stop_sounds: createStopSoundsCommand,
    change_default_sound: dummy,
    memorize_background_sounds: createMemorizeBackgroundSoundsCommand,
    restore_background_sounds: createRestoreBackgroundSoundsCommand,
    play_creature_cry: dummy,
    change_screen_tone: dummy,
    display_animation: dummy,
    show_screen_animation: createShowScreenAnimationCommand,
    display_emotion: dummy,
    manage_image: dummy,
    manage_camera: dummy,
    manage_dynamic_light: dummy,
    change_weather: dummy,
    manage_map_fog: dummy,
    manage_map_panorama: dummy,
    change_battle_background: dummy,
    insert_script: createInsertScriptCommand,
    start: createStartCommand,
  };
