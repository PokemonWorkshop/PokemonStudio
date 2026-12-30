---
name: event-command-implementation
description: Implement a new event command (instruction) in the Pokémon Studio Event Builder. Use when asked to implement, add or wire an event command such as "Open Pokédex", "Open save menu" or any entry of the Command Library (model validator, default values, node, editor, icon, library category, translations).
---

# Implement an event command in Pokémon Studio

Sources of truth (wiki): `V3-Doc-Event-Commands-Library` and `V3-Doc-Event-Editor`
(https://github.com/PokemonWorkshop/PokemonStudio/wiki). Read the GitHub issue too: its acceptance criteria define defaults, modes and error cases.

Use an already implemented command in the same category as a reference
(e.g. `manageAccessMainMenu`, `returnToTitleScreen`, `startQuest`, `waitMovementCompletion`, `callSceneBestiary`).

## Checklist (all paths under `src/` unless noted)

1. **Model** – `models/entities/event/<category>Commands/<commandName>.ts`
   - Export `EVENT_COMMAND_<NAME>_VALIDATOR` (zod object with `type: z.literal('<command_type>')`, the command props, `connections: z.record(COMMAND_CONNECTION_ID_VALIDATOR, EVENT_COMMAND_CONNECTION_VALIDATOR)`, `studioData: EVENT_COMMAND_STUDIO_DATA_VALIDATOR`) and `StudioEventCommand<Name>` type.
   - Use `DB_SYMBOL_VALIDATOR` (`'__undef__'` = default/none), `POSITIVE_OR_ZERO_INT`, etc. from `@modelEntities`.
2. **Command registration** – `models/entities/event/command.ts`
   - Replace `GENERIC_COMMAND('<command_type>')` in `EVENT_COMMAND_VALIDATOR` by the new validator (or add it).
   - In `COMMANDS_FROM_CATEGORY` add/keep the entry and set `enabled: true` (and `helper: true` if a `_helper` translation exists). Categories live in `models/entities/event/category.ts`.
3. **Default values** – `utils/eventCommandCreation.ts`
   - Add `create<Name>Command` and reference it in `EventCommandCreation` (replace `dummy`).
4. **Node** – `views/components/world/event/commands/nodes/<category>Commands/<Name>Command.tsx`
   - Follow the wiki template: `useCommandNode`, `useZodForm` on a `.pick()` schema, `useNodeInputAttrsWithLabel` (`NodeSelect`, etc.), `onBlur` → `canClose() && getFormData()` → `updateCommand`, `useEffect(() => reload(...), [command])` when inputs are controlled.
   - No parameter: copy `ReturnToTitleScreenCommand` (use `defaultHandles` to change handles).
5. **Editor** – `views/components/world/event/commands/editors/<category>Commands/<Name>Editor.tsx`
   - `forwardRef<EditorHandlingClose, EventEditorProps>`, `useCommandEditor`, `useZodForm`, `useInputAttrsWithLabel`, `useEditorHandlingClose(ref, onClose, canClose)`, wrap in `<Editor type="edit" title={t('event_command_<name>')}>` + `InputFormContainer`.
   - Implement the node and the editor separately, even if some code is duplicated (see `CallSceneBestiaryEditor` / `CallSceneBestiaryCommand`). For unions, use a flat local zod schema and map it to the command data on close/blur.
6. **Link node** – `views/components/world/event/common/CommandToNodes.ts`: replace `DefaultCommand`.
7. **Link editor** – `views/components/world/event/commands/editors/CommandEditorOverlay.tsx`: replace the `DefaultEditor` case (the switch ends with `assertUnreachable`, so every command type must be listed).
8. **Icon/color** – `views/components/world/event/common/EventIcon.tsx`: `IconsFromCommand` (category color is already defined by `IconsFromCategory`).
9. **Translations** – `assets/i18n/*.json` (all 10 languages: de, en, es, fr, it, ja, nl, pt, zh_Hans, zh_Hant)
   - `event_command_<command_type>` (title), optional `event_command_<command_type>_helper`, and one `event_command_<label>` key per field label.
   - Write en + fr (and pt when known); other languages get the English text (existing convention). Reuse existing keys when possible (`creature`, `form`, `event_command_action_*`, `bestiary_deleted`...).
10. **Select data** – use `useSelectOptions('<key>')` (`@hooks/useSelectOptions`) for database entities (`dex`, `creatures`, `quests`, `maps`, `events`...). Forms of a creature: `state.projectData.pokemon[dbSymbol].forms`.
11. **Documentation (always, automatically)** – add a section for the command in `docs/design/events/event-builder/instructions/<category>.md` (e.g. `game-interfaces.md` for `game_interfaces`), without asking the user. Place it among the implemented instructions (before the `## Ideas` section) and mirror the existing sections:
    - `## <Command title>` + one sentence starting with the title ("<Title> lets users ...").
    - `### Parameters` table (`| Parameter | Description |`) listing each parameter, its modes/conditions and default value; or the sentence "<Title> has no parameters, and its node has no body." when there is none.
    - `### Node` with "From top to bottom, the node's body holds:" and a numbered list.
    - If the command was listed as "still being explored" (🚧) or in `## Ideas`, replace that entry. Written in English.
    - Do not document the RMXP conversion (neither in parameters nor in the node description): the docs describe only the instruction as seen by users in Studio.
12. **RMXP conversion (ask the user first)** – some commands must be converted from RMXP events, others not. **Always ask the user (ask_user) whether a conversion is needed** before implementing it. If yes, in `utils/events/EventConvertUtils.ts`:
    - Add `convert<Name>Command` returning `{ type, connections: {}, studioData: { x: 0, y: 0, comments: [] }, ...create<Name>Command() }`, with a `// RMXP command <code>` comment (see `convertWaitMovementCompletionCommand`).
    - Read the RMXP parameters from `params` when needed (see `convertWaitCommand`).
    - Register it in `RMXPCommandToStudioCommand` by RMXP command code (multi-line continuations go to `RMXPCommandMultilineToStudioCommand`).

## Ignore variables

Variables are not implemented in Studio yet: never implement anything related to them (variable-based parameters, variable selects, variable targets, `*_variable` modes), even if the issue or the wiki mention them.

## Form conventions

- `useZodForm` reads inputs by `name` (supports dotted names); numbers need `data-input-type="number"` on design-system `Select` or `type="number"`.
- Conditionally rendered inputs disappear from the form data: provide zod defaults, and map flat form data ↔ command data with helper functions when the command model is a union.
- Inside nodes use `NodeSelect`/`Node*` inputs (they add `nodrag nowheel`).

## Validation

- `npx tsc --noEmit -p .` (all `Record<StudioEventCommandType, ...>` must be complete).
- `npm run lint` and the existing tests for touched code.
- Manual check: add the command from the library, edit it in the node and in the editor, save, reopen the event and verify the configuration is preserved.
