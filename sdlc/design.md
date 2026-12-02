# Technical design: Editable and savable todo titles

## 1. Overview

Update the existing client-side todo edit flow so a user can open an editor pre-populated with a task's current title, save a trimmed non-empty replacement, or cancel without changing the task. Saving must update only the selected task by stable `id`; completion state, sibling tasks, filtering, and focus behavior must remain intact.

Assumptions:
- Tasks store their display title in the existing `name` field and expose it to `Todo` as `props.name`; the implementation must retain the repository's existing field name rather than rename the data model.
- `Todo` already receives the stable task `id` and a task-update callback from `App`; this design extends those contracts rather than introducing global editing state.
- No automated test command or test files are declared in the supplied project snapshot, so validation is specified as focused acceptance testing rather than requiring a new test framework dependency.

## 2. Architecture changes

This remains a React 18, client-state-only feature. No backend, persistence, routing, or external integration is added.

- `Todo.jsx` owns transient editor state: editing mode, the draft title, and validation feedback. Draft text must never mutate task state until a valid Save.
- Entering edit mode copies the current task title into the draft, clears prior validation, and opens the existing edit form.
- `App.jsx` owns committed todo data. Its existing title-update callback maps the task array and replaces only the matched task using a new object; all unmatched task objects remain unchanged.
- Focus remains component-local: the title input receives focus when editing begins, while the initiating Edit button receives focus after a Save or Cancel closes the editor.

## 3. Files to create or modify

| File | Action | Purpose |
| --- | --- | --- |
| `src/components/Todo.jsx` | MODIFY | Pre-populate and focus the existing editor, validate and trim submitted titles, implement cancellation without committing, and restore focus to the task's Edit button. |
| `src/App.jsx` | MODIFY | Ensure the task-title update callback changes only the task with the supplied stable `id` while preserving every other field and task. |

## 4. Implementation plan

1. In `Todo.jsx`, retain or add local state for `isEditing`, a draft title, and a validation message. Reuse the existing React ref/effect pattern rather than introducing a state library. If the existing draft state is named `newName`, retain that name.
2. Retain refs for the edit title input and the Edit button. Give the Edit button its ref before any edit is opened.
3. Replace the direct `setEditing(true)` Edit-button handler with a `beginEditing` handler that copies `props.name` into the draft, clears prior validation, and sets editing mode to `true`. Do not call the task-state updater while entering edit mode.
4. In the focus-management effect, focus the edit input when editing becomes active. Track the previous editing state with a ref or an equivalent explicit close handler so that Edit-button focus is restored on the `true` to `false` transition, not on initial component mount.
5. Bind the title input to the draft through its existing controlled-input `value` and change handler. Preserve its stable unique `id`, label association, and existing accessible label.
6. Implement form Save handling as follows: call `preventDefault()`; compute `trimmedTitle = draftTitle.trim()`; if it is empty, set a concise validation message, keep editing open with the draft unchanged, and focus the input without invoking the update callback; otherwise invoke the existing title-update callback with `props.id` and `trimmedTitle`, clear validation, and set editing to `false`.
7. Render validation feedback only when invalid. Mark the input with `aria-invalid`, associate the message with `aria-describedby`, and render the message in an `aria-live="polite"` container. Reuse existing styling classes where possible.
8. Implement Cancel as `type="button"`; it leaves committed props unchanged, discards transient validation/draft state, and sets editing to `false`. It must never invoke the update callback.
9. After successful Save or Cancel, render the normal row and move focus to that task's Edit button. The validation path is not a close and therefore keeps focus in the editor.
10. In `App.jsx`, keep or implement a callback accepting `(id, newTitle)`. Use an immutable map, match with `task.id === id`, and return `{ ...task, name: newTitle }` for the match (or the equivalent existing title field) and the original `task` for all others. Do not mutate the original array or alter `completed`.
11. Ensure the edit callback supplied to `Todo` and its parameter ordering remain consistent. Do not change filter derivation, rendering keys, add, delete, or toggle behavior; retain `id` as stable identity.
12. Exercise all cases in section 8 without changing unrelated task behavior.

## 5. Data model changes

No persistent or structural data-model change. The existing in-memory shape is preserved; for example:

```json
{
  "id": "stable-task-id",
  "name": "Original title",
  "completed": true
}
```

A successful edit produces a new object for the matched task with only `name` replaced by the trimmed value. All other fields, including `id` and `completed`, retain their prior values.

## 6. API design

No HTTP API or endpoint is introduced or changed. This feature uses the existing in-process React callback.

Internal component contract:

- Callback: `editTask(taskId, newTitle)` supplied by `App` to each `Todo`.
- `taskId`: the task's stable `id`.
- `newTitle`: already trimmed and verified non-empty by `Todo`.
- Return value: none; committed state is changed through the existing React setter.
- Authentication: not applicable.

Successful interaction example:

```text
Before: { id: "a1", name: "Existing title", completed: true }
User edits to: "  Renamed title  "
Callback: editTask("a1", "Renamed title")
After:  { id: "a1", name: "Renamed title", completed: true }
```

Invalid interaction example:

```text
Draft: "   "
Callback: not called
Result: editor remains open with validation feedback; committed task is unchanged
```

No client request or routing configuration is applicable.

## 7. Error handling

| Condition | UI/result | Message/body |
| --- | --- | --- |
| Save submitted with an empty or whitespace-only draft | Keep the editor open and draft usable; do not update task; keep/focus input; set `aria-invalid` and described-by validation feedback | `Enter a title with at least one non-space character.` |
| Save or Cancel cannot close because the task disappeared after an unrelated deletion | Reuse the existing rendering behavior; no separate state update or message is introduced | No user-visible message |
| Valid update callback is invoked but no task matches the supplied `id` | Preserve the task array contents; the callback makes no other mutation | No user-visible message |

There are no HTTP status codes for this client-only feature. Do not alert, block the page, or alter unrelated tasks for validation failures.

## 8. Testing strategy

Because the snapshot declares no test command or test infrastructure, the implementation must at minimum be covered by these focused component/browser checks. A Tester may encode them only if compatible tooling already exists.

- **AC-1:** Render a visible task, activate Edit with a pointer and with the keyboard, and verify the edit form appears, its input equals the current title, and focus is on that input.
- **AC-2:** Enter `"  Updated task  "`, activate Save, and verify the normal row shows `"Updated task"` and the editor is absent.
- **AC-3:** Open Edit, change the draft, activate Cancel, and verify the original title is displayed and the editor is absent.
- **AC-4:** Submit `""`, then a whitespace-only value; verify each time that the saved title remains unchanged, the editor remains open, validation is exposed, and a corrected valid value can still be saved.
- **AC-5:** Set up completed, incomplete, and unrelated tasks with a non-default active filter. Save one visible task's title and assert its `id`/`completed` and all unrelated task values remain unchanged, while the active filter remains selected and its result semantics remain unchanged.
- **AC-6:** After both Save and Cancel, verify focus lands on the same task's Edit button that opened the editor. Verify unrelated controls and initial page focus are not forcibly focused on mount.
- **Regression:** Re-run add, completion toggle, delete, and all filter interactions. Verify keyboard Enter submits the edit form and no existing Escape behavior is accidentally changed.

## 9. Environment variables

None. The feature introduces no configuration, secrets, or environment-dependent behavior.

## 10. Risks and mitigations

- **Risk: saving an empty draft or erasing the prior title.** Mitigation: trim before validation and invoke the updater only for a non-empty result.
- **Risk: changing the wrong task when titles are equal.** Mitigation: match exclusively by stable `id`, never by title or index.
- **Risk: overwriting `completed` or metadata.** Mitigation: spread the existing matched task and replace only the title field.
- **Risk: draft changes leaking into committed state before Save.** Mitigation: keep draft in local `Todo` state and update `App` only on valid submission.
- **Risk: focus is lost when controls switch.** Mitigation: use dedicated input/button refs and restore focus on the editing-to-normal transition.
- **Risk: title update affects a filtered list.** Mitigation: leave filter state and predicate logic untouched.
- **Verification limitation:** the code index was unhealthy and the snapshot declares no test runner, so exact existing helper names must be preserved during implementation and the focused checks could not be automatically verified in this design pass.

## 11. Guidelines consulted

- No relevant guideline found. Restricted knowledge-base queries run: `accessible editable forms save cancel focus management React todo titles`; `frontend validation whitespace-only input error wording testing guidelines`.
- Supplied feature constraints applied: retain accessible labels and focus management, use stable identity, reject whitespace-only replacement, and avoid affecting unrelated behavior.

## 11. Out of scope

- Backend APIs, persistence, synchronization, accounts, or data migration.
- Changing completion state, order, due dates, descriptions, tags, or other metadata.
- Redesigning task add, delete, toggle, or filter behavior.
- Adding new libraries, including a test framework or state-management dependency.
- Multi-task editing, undo, autosave, or live title updates before Save.
