# Technical design: Inline todo title editing

## 1. Overview

Implement the existing inline edit interaction so a todo title is initialized from the current task name, can be saved through the current parent update flow, and can be canceled without changing task state. Invalid empty or whitespace-only titles remain unsaved in edit mode with an accessible error. Focus moves to the edit field when editing starts and returns to that row's Edit button when saving or canceling succeeds.

Assumptions:
- A “title” is the existing task `name` field; the data model is not renamed.
- Titles are trimmed at save time, consistent with the project title convention.
- No duplicate-title, ordering, persistence, or API behavior is added because these are either excluded or conflict with the feature acceptance criteria.

## 2. Architecture changes

- Keep edit-local UI state in `Todo.jsx`: `isEditing`, the draft title, and the validation message.
- Preserve `App.jsx` as the owner of task state and continue to submit renames through `editTask(id, newName)`.
- Keep the existing immutable `tasks.map(...)` update in `App.jsx`; spread the matched task and replace only `name`. This preserves the task identifier, completion state, array position, and unrelated properties.
- Add no backend, context, router, modal, or new shared component.
- Add a lightweight Vitest/React Testing Library configuration because the repository currently has no automated test runner or testing dependencies.

## 3. Files to create or modify

| File | Action | Purpose |
| --- | --- | --- |
| `src/components/Todo.jsx` | MODIFY | Initialize, validate, save, and cancel the inline draft title while managing accessible errors and focus. |
| `src/index.css` | MODIFY | Style the inline validation message and apply the required button radius/primary/error colors without introducing a new visual component. |
| `package.json` | MODIFY | Add the Vitest test script and minimal unit/UI test dependencies. |
| `vite.config.js` | MODIFY | Configure Vitest to use jsdom for component tests. |
| `yarn.lock` | MODIFY | Record the resolved test dependencies added to `package.json`. |
| `src/components/Todo.test.jsx` | CREATE | Cover inline prefill, save, cancel, validation, focus restoration, and task-state preservation through the existing component contract. |

## 4. Implementation plan

1. In `Todo.jsx`, initialize a draft state from `props.name` rather than an empty string. Keep the existing `isEditing`, `editFieldRef`, `editButtonRef`, and transition-focused `useEffect` structure.
2. Replace the direct Edit button handler with a named `handleEdit` function that sets the draft to `props.name`, clears any prior validation state, and then sets `isEditing` to `true`.
3. Keep the controlled text input bound to the draft. Give it a stable accessible label, `data-testid="acn-todo-edit-input"`, and when an error exists set `aria-invalid="true"` and `aria-describedby` to a unique error id derived from `props.id` (for example, `${props.id}-title-error`). Do not suppress the browser-visible label.
4. In `handleSubmit`, prevent the browser submit, compute `const trimmedName = newName.trim()`, and if it is empty:
   - set an error message of `Enter a task title.`;
   - do not call `props.editTask`;
   - do not leave edit mode;
   - focus `editFieldRef.current` after rendering the message.
5. For a valid submission, call `props.editTask(props.id, trimmedName)`, clear the error, set the draft to the saved value, and set `isEditing` to `false`. This sends the title through the existing parent update flow; rely on the existing spread update so only `name` changes and the list position is retained.
6. Add `handleCancel` for the Cancel button. It must clear the validation error, reset the draft to `props.name`, and set `isEditing` to `false` without calling `editTask`, so the original row and task state are restored.
7. Render the validation text immediately below the edit input only while there is an error. Use an element with the calculated error id, `role="alert"`, class `todo-error`, and `data-testid="acn-todo-edit-error"`. `role="alert"` makes the update discoverable to assistive technology.
8. Retain the Save button as `type="submit"`, so Enter in the text field and pointer activation execute the same validation path. Add `data-testid="acn-todo-save"` to Save, `data-testid="acn-todo-cancel"` to Cancel, and `data-testid="acn-todo-edit"` to the normal-row Edit control.
9. Preserve the focus transition effect: on false-to-true editing focus the title input; on true-to-false editing focus this row's Edit button. Guard refs before focusing. For invalid submission, remain editing and explicitly focus the field; do not trigger the Edit-button branch.
10. In `index.css`, add the project-required 12px button radius, use `#7C3AED` for primary buttons, and style `.todo-error` with `#DC2626` and sufficient spacing/weight. Keep the existing visible focus-outline rules intact; no disabled styling is needed because the controls are never disabled.
11. Add exact, pinned dev dependencies in `package.json`: `vitest`, `jsdom`, `@testing-library/react`, and `@testing-library/user-event`; add the script `test: "vitest run"`. Configure `vite.config.js` with `test: { environment: "jsdom" }`. Regenerate `yarn.lock` with the repository's package manager rather than editing lockfile entries manually.
12. Create `Todo.test.jsx` as a component test. Import explicit Vitest functions rather than enabling global test APIs. Build a stateful test harness whose `editTask` callback uses an immutable map and object spread, mirroring the application update contract and retaining a custom unrelated property, then assert the behavior listed in section 8.

## 5. Data model changes

No schema or data-model migration is required. The existing task shape remains:

```json
{
  "id": "todo-example",
  "name": "Buy milk",
  "completed": false
}
```

Additional properties, if present, remain intact. An edit updates only `name` on the task whose `id` matches. Array mapping preserves the task's index. Draft state and validation state remain component-local and are never added to task objects.

## 6. API design

No network endpoint, route, storage adapter, or client/server call is involved. Runtime checks and endpoint probes are therefore not applicable.

The component contract remains internal:

```text
editTask(id: string, newName: string) -> void
```

Example valid interaction:

```text
Before task: { id: "todo-1", name: "Buy milk", completed: true, source: "manual" }
Submit from editor: "  Buy oat milk  "
Callback: editTask("todo-1", "Buy oat milk")
After task: { id: "todo-1", name: "Buy oat milk", completed: true, source: "manual" }
```

The matched object is replaced with an object spread plus the new `name`; all other task objects are returned unchanged. No request/response JSON exists outside this component callback.

## 7. Error handling

- Empty input: submitting `""` produces no `editTask` call and no state exit. Keep the editor open, set `aria-invalid="true"`, associate and render `role="alert"` text `Enter a task title.`, and keep/focus the input. There is no HTTP status because this is client-side validation.
- Whitespace-only input: any string for which `value.trim() === ""` follows the same path and displays the same message.
- Cancel: cancel is not an error; it discards the draft, clears the validation state, and performs no `editTask` call.
- No API, storage, or network failures exist in this feature. Do not catch, invent, or display unrelated failures.
- Editing a now-filtered/deleted task is outside the component lifecycle; existing list ownership remains responsible for removal and is unchanged by this feature.

## 8. Testing strategy

`src/components/Todo.test.jsx` must use `@testing-library/react` and `@testing-library/user-event` and cover:

1. **Prefill and opening focus (AC-1, AC-6):** render an existing task, activate `acn-todo-edit` with a pointer and separately with keyboard Enter, assert `acn-todo-edit-input` is displayed with the current name and `document.activeElement` is that input.
2. **Pointer save (AC-2, AC-3):** enter a changed non-empty title, activate `acn-todo-save`, assert the normal row displays the trimmed new title, the editor is gone, and the callback/state update retained the ID, `completed` value, original array index, and an unrelated custom property.
3. **Keyboard submit (AC-2):** edit the title and press Enter from the input, assert the title changes and editing exits through the same form submit path.
4. **Completed and active tasks (AC-3):** parameterize the save test with `completed: true` and `false`; assert the row checkbox's checked state remains unchanged and the DOM task id remains unchanged.
5. **Cancel (AC-4, AC-6):** change the draft and activate `acn-todo-cancel`; assert the original title returns, the harness state is unchanged, and focus returns to `acn-todo-edit` for that row.
6. **Empty and whitespace validation (AC-5):** parameterize `""` and `"   "`; activate Save, assert the update callback was not invoked, the input remains present, the alert reads `Enter a task title.`, the input has `aria-invalid="true"` and references the alert, and focus is on the input.
7. **Save focus (AC-6):** after a valid save, assert focus is restored to the Edit control rather than the heading or document body.
8. **Stable identifiers:** each test must locate the new editor controls through the `acn-` identifiers above.

Run `yarn test` as the feature test command. Because setup and dependencies are absent in the current snapshot, verification cannot be performed by this design step; the Coder/Tester pass must install the declared dependencies before executing it. No pipeline build/lint command is declared in the snapshot.

## 9. Environment variables

None. This feature uses only in-memory React state and requires no environment configuration.

## 10. Risks and mitigations

- **Focus may be lost while conditionally replacing the row:** retain the existing ref-based previous-state transition effect and focus the newly mounted control after React commits; verify pointer and keyboard paths in tests.
- **An invalid save could silently accept whitespace:** always validate against `trim()` before invoking the parent update callback and test empty and whitespace-only values.
- **A rename could mutate unrelated task data or reorder the list:** keep the existing immutable map, spread the matched object, and return all other objects unchanged; test ID, completion, index, and custom properties in the harness.
- **Cancel could leak the draft into task state:** ensure the parent callback is called only by valid submit and reset local draft state on edit/cancel.
- **Assistive technology could miss validation:** use a labeled input, `aria-invalid`, `aria-describedby`, and `role="alert"` rather than a visual-only message.
- **No current test infrastructure exists:** add only the minimal Vitest/jsdom/Testing Library packages and keep the tests in the component directory. No production runtime dependency is introduced.

## 11. Guidelines consulted

- Project rule — `vadymsemchukaccenture/todo-guidelines/UI_GUIDELINES.md`, Task Creation / “Input Validation”: apply the no-empty, no-whitespace-only, trim, and visible-validation rules to inline saves. The duplicate-title rule is not applied because AC-2 explicitly requires changed non-empty titles to save, and adding asynchronous/parent-level duplicate rejection would also require an unstated business outcome.
- Project rule — `vadymsemchukaccenture/todo-guidelines/UI_GUIDELINES.md`, UI Design Decisions / “Consistent Visual Identity”: apply 12px button radii, primary `#7C3AED`, error `#DC2626`, and preserve visible focus states; success color is not applicable because no success state is added.
- Project rule — `vadymsemchukaccenture/todo-guidelines/UI_GUIDELINES.md`, Accessibility / “Keyboard Accessibility”: use native form/button keyboard behavior, associated labels, alert-based errors, and explicit focus transfer on mode transitions.
- Project rule — `vadymsemchukaccenture/todo-guidelines/UI_GUIDELINES.md`, Testing Conventions / “Stable Test Identifiers”: assign `acn-` test ids to the new/changed interactive editor controls and add automated coverage for the feature and validation.
- Project rule — `vadymsemchukaccenture/todo-guidelines/UI_GUIDELINES.md`, Task Ordering / “Alphabetical Sorting”: not applied to this explicit feature because AC-3 requires the task's list position to remain unchanged after a title save; repository code at the indexed snapshot also has no sorting implementation. The explicit task contract takes precedence, and reordering is a stated non-goal.
- Company knowledge-base queries run: `todo-react inline editing UI save cancel validation accessibility focus keyboard` and `React form text input error messages accessible validation testing standards`; no relevant restricted documents were found.

## 11. Out of scope

- Backend, browser-storage, or database persistence.
- A details page, dialog, modal, popover, or separate edit route.
- Changing completion state, task IDs, filters, or list ordering during rename.
- Bulk editing, undo/redo, edit history, duplicate-title validation, or task creation validation changes.
- Sorting tasks alphabetically, changing the existing filter behavior, or adding any loading/saving indicator.
- Real external-service behavior, environment variables, and network error handling.

