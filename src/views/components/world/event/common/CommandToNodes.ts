import type { StudioEventCommandType } from '@modelEntities/event/command';
import { JSX } from 'react';
import type { CommandNodeProps } from '../commands/CommandNodeProps';
import { DefaultCommand } from '../commands/DefaultCommand';
import { MemorizeBackgroundSoundsCommand } from '../commands/nodes/audioCommands/MemorizeBackgroundSoundsCommand';
import { PlaySoundCommand } from '../commands/nodes/audioCommands/PlaySoundCommand';
import { RestoreBackgroundSoundsCommand } from '../commands/nodes/audioCommands/RestoreBackgroundSoundsCommand';
import { StopSoundsCommand } from '../commands/nodes/audioCommands/StopSoundsCommand';
import { StopEventExecutionCommand } from '../commands/nodes/flowControlCommands/StopEventExecutionCommand';
import { WaitCommand } from '../commands/nodes/flowControlCommands/WaitCommand';
import { CallSceneBestiaryCommand } from '../commands/nodes/gameInterfaceCommands/CallSceneBestiaryCommand';
import { CallSceneMysteryGiftCommand } from '../commands/nodes/gameInterfaceCommands/CallSceneMysteryGiftCommand';
import { CallSceneTrainerCardCommand } from '../commands/nodes/gameInterfaceCommands/CallSceneTrainerCardCommand';
import { ManageAccessMainMenuCommand } from '../commands/nodes/gameInterfaceCommands/ManageAccessMainMenuCommand';
import { ReturnToTitleScreenCommand } from '../commands/nodes/gameInterfaceCommands/ReturnToTitleScreenCommand';
import { ShowChoiceCommand } from '../commands/nodes/messageCommands/ShowChoiceCommand';
import { ShowMessageCommand } from '../commands/nodes/messageCommands/ShowMessageCommand';
import { WaitMovementCompletionCommand } from '../commands/nodes/movementCommands/WaitMovementCompletionCommand';
import { CompleteQuestCommand } from '../commands/nodes/questCommands/completeQuestCommand';
import { FailQuestCommand } from '../commands/nodes/questCommands/failQuestCommand';
import { StartQuestCommand } from '../commands/nodes/questCommands/startQuestCommand';
import { ManageAccessSaveMenuCommand } from '../commands/nodes/saveCommands/ManageAccessSaveMenuCommand';
import { OpenSaveMenuCommand } from '../commands/nodes/saveCommands/OpenSaveMenuCommand';
import { InsertScriptCommand } from '../commands/nodes/scriptCommands/InsertScriptCommand';
import { StartCommand } from '../commands/nodes/startCommands/StartCommand';
import { ShowScreenAnimationCommand } from '../commands/nodes/visualEffectCommands/ShowScreenAnimationCommand';
import { ShadowNode } from './ShadowNode';

export const CommandToNodes: Record<StudioEventCommandType | 'shadow_node', (props: CommandNodeProps) => JSX.Element> = {
  show_message: ShowMessageCommand,
  show_choice: ShowChoiceCommand,
  wait_key_press: DefaultCommand,
  record_key_press: DefaultCommand,
  input_creature_name: DefaultCommand,
  input_character_name: DefaultCommand,
  ask_player_for_number: DefaultCommand,
  create_loop: DefaultCommand,
  exit_loop: DefaultCommand,
  manage_conditions: DefaultCommand,
  go_to: DefaultCommand,
  wait_for_set_time: WaitCommand,
  stop_event_execution: StopEventExecutionCommand,
  call_event: DefaultCommand,
  trigger_event: DefaultCommand,
  change_event_parameters: DefaultCommand,
  move_event: DefaultCommand,
  teleport_event: DefaultCommand,
  teleport_player: DefaultCommand,
  wait_move_completion: WaitMovementCompletionCommand,
  manage_event_reappearance: DefaultCommand,
  manage_path_finding: DefaultCommand,
  manage_follow_me: DefaultCommand,
  manage_variables: DefaultCommand,
  manage_event_variables: DefaultCommand,
  manage_timer: DefaultCommand,
  change_character_name: DefaultCommand,
  start_trainer_battle: DefaultCommand,
  start_wild_encounter: DefaultCommand,
  start_scripted_battle: DefaultCommand,
  manage_random_encounters: DefaultCommand,
  manage_player_items: DefaultCommand,
  manage_player_money: DefaultCommand,
  manage_dex: DefaultCommand,
  set_active_dex: DefaultCommand,
  give_badge: DefaultCommand,
  manage_access_save_menu: ManageAccessSaveMenuCommand,
  open_save_menu: OpenSaveMenuCommand,
  manage_autosave: DefaultCommand,
  force_autosave: DefaultCommand,
  force_save: DefaultCommand,
  open_scene: DefaultCommand,
  open_shop: DefaultCommand,
  open_custom_scene: DefaultCommand,
  call_scene_bestiary: CallSceneBestiaryCommand,
  call_scene_mystery_gift: CallSceneMysteryGiftCommand,
  call_scene_trainer_card: CallSceneTrainerCardCommand,
  manage_access_main_menu: ManageAccessMainMenuCommand,
  trigger_game_over: DefaultCommand,
  return_to_title_screen: ReturnToTitleScreenCommand,
  open_creature_shop: DefaultCommand,
  start_quest: StartQuestCommand,
  display_hidden_objective: DefaultCommand,
  validate_quest_objectives: DefaultCommand,
  display_quest_progress: DefaultCommand,
  complete_quest: CompleteQuestCommand,
  fail_quest: FailQuestCommand,
  play_sound: PlaySoundCommand,
  stop_sounds: StopSoundsCommand,
  change_default_sound: DefaultCommand,
  memorize_background_sounds: MemorizeBackgroundSoundsCommand,
  restore_background_sounds: RestoreBackgroundSoundsCommand,
  play_creature_cry: DefaultCommand,
  change_screen_tone: DefaultCommand,
  display_animation: DefaultCommand,
  show_screen_animation: ShowScreenAnimationCommand,
  display_emotion: DefaultCommand,
  manage_image: DefaultCommand,
  manage_camera: DefaultCommand,
  manage_dynamic_light: DefaultCommand,
  change_weather: DefaultCommand,
  manage_map_fog: DefaultCommand,
  manage_map_panorama: DefaultCommand,
  change_battle_background: DefaultCommand,
  insert_script: InsertScriptCommand,
  start: StartCommand,
  shadow_node: ShadowNode,
};
