# Technical design: Reliable title editing for existing todos

## 1. Overview
Make the existing todo title-editing flow reliable. `Todo` will own transient draft/edit/validation UI state, while `App` remains the sole owner of saved task data and updates only the matching task by id.

## 2. Architecture changes
- Retain the existing `editTask(id, title)` integration and `Todo` normal/edit templates.
- Change the App-level title update to use a functional `setTasks` update so it derives from current state and changes only the matching task's `name`.
- Keep unsaved draft, validation, and edit mode local to `Todo`; never write a draft to the task array.
- Prefill the draft from the saved title whenever Edit is activated.
- Preserve existing focus transfer into Edit mode and focus restoration to the Edit button after Save or Cancel.
- Reuse the current TodoMatic markup, classes, terminology, component structure, and data shape; no persistence, dependency, API, or routing change is required.

## 3. Files to create or modify
| File | Action | Purpose |
| --- | --- | --- |
| `src/App.jsx` | MODIFY | Make the existing id-based `editTask` operation derive immutably from current task state. |
| `src/components/Todo.jsx` | MODIFY | Make the existing Edit mode prefill correctly, reject blank titles accessibly, and preserve Cancel/Save focus behavior. |

The pinned project has no declared test runner or testing dependencies, so this change intentionally adds no test infrastructure. Section 8 defines required downstream verification.

## 4. Implementation plan
1. In `App.jsx`, replace the existing closure-based `tasks.map(...)` update in `editTask` with a functional state update: `setTasks((currentTasks) => currentTasks.map((task) => task.id === id ? { ...task, name: newName } : task))`. Never alter `completed` or reconstruct data for a non-matching task.
2. Preserve the existing `editTask={editTask}` prop and all other props in the task-to-`Todo` mapping.
3. In `Todo.jsx`, retain the existing `isEditing`, `newName`, `editFieldRef`, `editButtonRef`, and `usePrevious` pattern. Add `validationMessage`, initially an empty string.
4. Initialize `newName` from `props.name`; additionally implement `beginEditing()` that sets `newName` to the latest `props.name`, clears `validationMessage`, and sets editing true. Use it as the Edit button's handler instead of setting editing directly.
5. Preserve the existing effect that focuses `editFieldRef` on the false-to-true editing transition and `editButtonRef` on the true-to-false transition. Add null guards before calling `.focus()`.
6. Implement a distinct `cancelEditing()` handler: restore `newName` from `props.name`, clear validation, and exit editing without calling `props.editTask`.
7. Update the input change handler to store the entered text. If a validation error is present and the entered value contains non-whitespace text, clear that error.
8. Update `handleSubmit`: prevent the default form action; compute `trimmedName = newName.trim()`; if it is empty, set the exact message `Please enter a title.`, keep editing open, focus the field, and do not call `editTask`; otherwise call `props.editTask(props.id, trimmedName)`, clear the error, and exit editing.
9. Keep the current `editingTemplate` and `viewTemplate`, existing `stack-small`, `form-group`, `todo-text`, `btn-group`, `todo-cancel`, `todo-edit`, `btn`, and `btn__primary` classes, and current visually hidden action disambiguation text. Do not redesign the interface.
10. In the edit form, keep `label` associated with the input. Add a stable per-todo message id derived from `props.id` (for example, `${props.id}-title-error`). Set `aria-invalid={Boolean(validationMessage)}` and set `aria-describedby` to that id only when a message exists.
11. Render the error only when non-empty as a `<p id={...} role="alert">{validationMessage}</p>` below the input. Keep the form's `noValidate` attribute so this explicit behavior and message apply consistently rather than browser-native validation text.
12. Keep Save as `type="submit"` and Cancel/Edit as `type="button"`; rely on native form/button behavior for Enter, Tab, and Space operation. Do not introduce custom keyboard handlers.
13. Do not modify creation form validation; blank-title validation in this task applies only to editing existing todos.

## 5. Data model changes
No schema or task-shape change. A task retains the existing `id`, `name`, `completed`, and any other existing fields. Only `name` changes on a valid edit. Draft text, editing state, and validation state are component-local and transient. Leading and trailing whitespace is trimmed only when saving; whitespace-only text is invalid. Duplicate titles remain valid because `id` is the update identity.

## 6. API design
Not applicable: this client-only feature adds no endpoint, HTTP request, route, or external client/server call.

The internal callback contract is `editTask(id, title)`. For a saved todo with id `todo-2`, submitting `  Buy milk  ` calls it exactly once as `editTask("todo-2", "Buy milk")`. The parent then rerenders normal view with the new `name`. Invalid submission and Cancel do not call the callback.

## 7. Error handling
- Whitespace-only title: keep edit mode open, make no task-data change, display and announce `Please enter a title.` with `role="alert"`, associate it through `aria-describedby`, set `aria-invalid`, and focus the text field.
- Correction of invalid text: once the value contains a non-whitespace character, remove the validation message and invalid association; revalidate if submitted again.
- Cancel: discard the draft and validation state, display the unchanged saved title, and return focus to the Edit button.
- Unknown id: the strict id map must change no task and must not fall back to title matching.
- Duplicate or unchanged valid titles: accepted and saved through the same id-based path.
- No network or persistence failure handling is needed because this feature performs no I/O.

## 8. Testing strategy
1. AC-1: Activate Edit; assert the field equals the current saved title and has focus.
2. AC-1 regression: edit once, Cancel with a draft, and activate Edit again; assert the original/latest saved title is restored rather than the abandoned draft.
3. AC-2: Enter a changed non-blank title and click Save; assert the callback receives the correct id and trimmed title, edit mode closes, the new title is displayed, and focus returns to Edit.
4. AC-2 keyboard: Press Enter in the title field; assert the same result and exactly one update.
5. AC-3: With multiple todos and the edited todo completed, save its title; assert only that task object's `name` changes, its `completed` stays unchanged, and all other task values stay unchanged.
6. AC-4: Submit spaces by Save and by Enter; assert no update occurs, edit mode remains open, the exact alert text is present, `aria-invalid` is true, the error is described by the input, and the input is focused.
7. AC-4 recovery: after the error, type a non-blank title; assert the error clears, and a subsequent valid submit succeeds.
8. AC-5: Change the draft and Cancel; assert no update occurs, the original title is displayed, error/draft state is reset, and focus returns to Edit. Repeat after a blank submission.
9. AC-6: Keyboard-only, Tab to Edit and activate it; verify field focus, then Tab through the semantic Cancel and Save controls, activate them with native Enter/Space behavior, and verify Enter in the input submits.
10. Verify duplicate and unchanged titles remain valid.
11. Regression-check create, filter, delete, completion, and initial rendering because their task callbacks and lifecycle are unchanged.

## 9. Environment variables
None.

## 10. Risks and mitigations
- Editing the wrong todo: use strict id equality and change only the matching task's `name`.
- Stale task data overwriting concurrent React changes: use the functional `setTasks` form.
- Blank saved titles: trim and reject before invoking the parent callback.
- Abandoned draft leaking after Cancel: keep the draft local and reset it on every Edit and Cancel.
- Unannounced validation: labeled field plus `aria-invalid`, `aria-describedby`, and `role="alert"`.
- Focus ambiguity: retain the existing transition-based focus management and return focus to the originating Edit button on Save/Cancel.
- Keyboard regression: use semantic `<button>` elements and native form submission; avoid custom key events.
- UI inconsistency: retain all existing TodoMatic classes and action terminology.
- No declared automated runner: make the change dependency-free and supply explicit AC-level QA coverage.

## 11. Guidelines consulted
- Company knowledge base, query `accessible forms buttons validation error feedback keyboard focus React todo editing`: no relevant document found.
- Company knowledge base, query `UI naming terminology styling testing state immutability edit save cancel controls`: no relevant document found.
- External GitHub guideline, `punkave/best-practices`, page `accessibility.md`, Semantic Buttons rule: use a `<button>` for interaction; non-submit generic actions must have `type="button"`. Applied to Edit and Cancel, while Save remains a submit button.
- External GitHub guideline, `punkave/best-practices`, page `accessibility.md`, Wayfinding/Keyboard Events rules: keep the document keyboard-navigable and provide keyboard operation. Applied through the native form and semantic buttons, Tab order, and focus management.
- External GitHub guideline, `FeriusDMS/LegacyProject`, page `front/doc/accessibility.md`, WCAG 2.1 Level A rule: declare a button `type` and link form labels to inputs. Applied to all Edit/Save/Cancel controls and the title field.
- External GitHub guideline search against `thedaviddias/Front-End-Checklist`, page `README.md`, rule fragments for accessible form validation, associated form labels, and ARIA announcements: its full content was unavailable to the reader, so the fragments were not treated as governing rules; the equivalent accessibility behavior is independently required by the feature and implemented through a label, error association, invalid state, and alert announcement.
- Repository guideline (pinned snapshot), `src/components/Todo.jsx` and `src/index.css`: preserve current TodoMatic markup/classes, id-based callbacks, visible focus styles, and existing edit-form terminology. Applied throughout the design.
- External source searches also ran for Save/Cancel accessibility, form validation/focus, `aria-live`, and semantic keyboard controls. No additional applicable governing rule was identified.

## 11. Out of scope
Editing any property other than title; reordering; rich text; history or undo; collaborative editing; new persistence or I/O; changes to task creation, filtering, deletion, completion, or storage architecture; visual redesign; and a new test framework.
