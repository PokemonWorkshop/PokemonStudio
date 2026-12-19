import { defineEditorOverlay } from '@components/editor/EditorOverlayV2';
import { DialogRefData } from '@hooks/useDialogsRef';
import type { StudioEventCommandType } from '@modelEntities/event/command';
import type { StudioEvent } from '@modelEntities/event/event';
import type { CommandId } from '@modelEntities/event/globalCommand';
import { assertUnreachable } from '@utils/assertUnreachable';
import React from 'react';
import { MemorizeBackgroundSoundsEditor } from './audioCommands/MemorizeBackgroundSoundsEditor';
import { PlaySoundEditor } from './audioCommands/PlaySoundEditor';
import { RestoreBackgroundSoundsEditor } from './audioCommands/RestoreBackgroundSoundsEditor';
import { StopSoundsEditor } from './audioCommands/stopSoundsEditor';
import { DefaultEditor } from './DefaultEditor';
import { StopEventExecutionEditor } from './flowControlCommands/StopEventExecutionEditor';
import { WaitEditor } from './flowControlCommands/WaitEditor';
import { CallSceneBestiaryEditor } from './gameInterfaceCommands/CallSceneBestiaryEditor';
import { CallSceneMysteryGiftEditor } from './gameInterfaceCommands/CallSceneMysteryGiftEditor';
import { CallSceneTrainerCardEditor } from './gameInterfaceCommands/CallSceneTrainerCardEditor';
import { ManageAccessMainMenuEditor } from './gameInterfaceCommands/ManageAccessMainMenuEditor';
import { ReturnToTitleScreenEditor } from './gameInterfaceCommands/ReturnToTitleScreenEditor';
import { ShowChoiceEditor } from './messageCommands/ShowChoiceEditor';
import { ShowMessageEditor } from './messageCommands/ShowMessageEditor';
import { WaitMovementCompletionEditor } from './movementCommands/WaitMovementCompletionEditor';
import { CompleteQuestEditor } from './questCommands/CompleteQuestEditor';
import { FailQuestEditor } from './questCommands/FailQuestEditor';
import { StartQuestEditor } from './questCommands/StartQuestEditor';
import { ManageAccessSaveMenuEditor } from './saveCommands/ManageAccessSaveMenuEditor';
import { OpenSaveMenuEditor } from './saveCommands/OpenSaveMenuEditor';
import { InsertScriptEditor } from './scriptCommands/InsertScriptEditor';
import { StartEditor } from './startCommands/StartEditor';
import { ShowScreenAnimationEditor } from './visualEffectCommands/ShowScreenAnimationEditor';

export type CommandEditorAndDeletionKeys = StudioEventCommandType;
export type CommandDialogsRef = React.RefObject<DialogRefData<CommandEditorAndDeletionKeys> | null>;

/**
 * Editor overlay for the commands.
 * This component uses the generic editor overlay to show the components based on what's called from dialogsRef.
 */
export const CommandEditorOverlay = defineEditorOverlay<CommandEditorAndDeletionKeys, { commandId?: CommandId; event: StudioEvent }>(
  'CommandEditorOverlay',
  (dialogToShow, handleCloseRef, closeDialog, { commandId, event }) => {
    switch (dialogToShow) {
      case 'show_message':
        return <ShowMessageEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'show_choice':
        return <ShowChoiceEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'wait_key_press':
      case 'record_key_press':
      case 'input_creature_name':
      case 'input_character_name':
      case 'ask_player_for_number':
      case 'create_loop':
      case 'exit_loop':
      case 'manage_conditions':
      case 'go_to':
        return <DefaultEditor ref={handleCloseRef} />;
      case 'wait_for_set_time':
        return <WaitEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'call_event':
      case 'trigger_event':
      case 'change_event_parameters':
      case 'move_event':
      case 'teleport_event':
      case 'teleport_player':
        return <DefaultEditor ref={handleCloseRef} />;
      case 'stop_event_execution':
        return <StopEventExecutionEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'wait_move_completion':
        return <WaitMovementCompletionEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'manage_event_reappearance':
      case 'manage_path_finding':
      case 'manage_follow_me':
      case 'manage_variables':
      case 'manage_event_variables':
      case 'manage_timer':
      case 'change_character_name':
      case 'start_trainer_battle':
      case 'start_wild_encounter':
      case 'start_scripted_battle':
      case 'manage_random_encounters':
      case 'manage_player_items':
      case 'manage_player_money':
      case 'manage_dex':
      case 'set_active_dex':
      case 'give_badge':
        return <DefaultEditor ref={handleCloseRef} />;
      case 'manage_access_save_menu':
        return <ManageAccessSaveMenuEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'open_save_menu':
        return <OpenSaveMenuEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'manage_autosave':
      case 'force_autosave':
      case 'force_save':
      case 'open_scene':
      case 'open_shop':
      case 'open_custom_scene':
        return <DefaultEditor ref={handleCloseRef} />;
      case 'call_scene_bestiary':
        return <CallSceneBestiaryEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'call_scene_mystery_gift':
        return <CallSceneMysteryGiftEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'call_scene_trainer_card':
        return <CallSceneTrainerCardEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'manage_access_main_menu':
        return <ManageAccessMainMenuEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'trigger_game_over':
        return <DefaultEditor ref={handleCloseRef} />;
      case 'return_to_title_screen':
        return <ReturnToTitleScreenEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'open_creature_shop':
      case 'display_hidden_objective':
      case 'validate_quest_objectives':
      case 'display_quest_progress':
        return <DefaultEditor ref={handleCloseRef} />;
      case 'play_sound':
        return <PlaySoundEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'stop_sounds':
        return <StopSoundsEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'change_default_sound':
        return <DefaultEditor ref={handleCloseRef} />;
      case 'memorize_background_sounds':
        return <MemorizeBackgroundSoundsEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'restore_background_sounds':
        return <RestoreBackgroundSoundsEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'show_screen_animation':
        return <ShowScreenAnimationEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'play_creature_cry':
      case 'change_screen_tone':
      case 'display_animation':
      case 'display_emotion':
      case 'manage_image':
      case 'manage_camera':
      case 'manage_dynamic_light':
      case 'change_weather':
      case 'manage_map_fog':
      case 'manage_map_panorama':
      case 'change_battle_background':
        return <DefaultEditor ref={handleCloseRef} />;
      case 'start_quest':
        return <StartQuestEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'complete_quest':
        return <CompleteQuestEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'fail_quest':
        return <FailQuestEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'insert_script':
        return <InsertScriptEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      case 'start':
        return <StartEditor commandId={commandId} event={event} ref={handleCloseRef} />;
      default:
        return assertUnreachable(dialogToShow);
    }
  },
);
