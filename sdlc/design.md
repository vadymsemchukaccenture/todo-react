# Technical design: Support inline editing and saving of todo titles

## 1. Overview

Extend the existing `Todo` row edit interaction so that Edit opens an inline title input prefilled with the task’s current title, Save or form submission updates only the title, and Cancel discards the draft. Blank or whitespace-only titles and case-insensitive duplicate titles are rejected without leaving edit mode. Focus moves into the title input when editing starts and returns to that row’s Edit button when editing ends.

Assumptions:
- `name` remains the repository’s task-title property.
- Updates are client-side React state updates only; no persistence or network layer is introduced.
- The existing array order is the task list order. Renaming must not reorder the array because AC-3 explicitly requires list position preservation, despite the external project guideline’s general alphabetical-sorting rule.

## 2. Architecture changes

- Keep edit-mode UI state local to `Todo`: `isEditing`, draft `newName`, and the validation error.
- Keep authoritative task mutation in `App`’s existing `editTask` callback so all updates continue through the established task-update flow.
- Extract the title-update operation into a small pure utility so validation, object preservation, and list-position preservation are deterministic and directly unit-testable.
- Make the update result explicit: the callback returns `null` after a successful save or a user-facing string after validation failure. `Todo` closes edit mode only on success.
- Preserve the selected task by spreading the original task object and replacing only `name`; do not reconstruct, filter, sort, or replace unrelated tasks.
- Use semantic inline controls and accessible error announcements (`aria-invalid`, `aria-describedby`, and `role="alert"`).
- Use the existing React component structure and CSS; do not introduce a page, modal, router, backend, or new application dependency beyond test tooling.

## 3. Files to create or modify

| File | Action | Purpose |
| --- | --- | --- |
| `src/App.jsx` | MODIFY | Delegate title changes to the pure update utility and return validation outcomes to `Todo` while retaining the existing task update flow. |
| `src/components/Todo.jsx` | MODIFY | Prefill the inline editor, validate before closing, support Save/Cancel semantics, expose accessible errors and stable test IDs, and manage focus transitions. |
| `src/taskUpdates.js` | CREATE | Implement synchronous trimmed-title validation, case-insensitive duplicate detection, and immutable task title replacement. |
| `src/index.css` | MODIFY | Style accessible validation errors and apply the project’s established button/focus visual rules to the edit controls. |
| `package.json` | MODIFY | Add the test script and minimal React DOM test dependencies required by the project testing guideline. |
| `yarn.lock` | MODIFY | Record deterministic versions for the added test-only dependencies. |
| `src/components/Todo.test.jsx` | CREATE | Test all six acceptance criteria, including focus, invalid submissions, trimming, duplicate rejection, task-state preservation, and list-position preservation. |

## 4. Implementation plan

1. Create `src/taskUpdates.js` with an exported `renameTask(tasks, id, proposedName)` function.
   - Convert `proposedName` to a string only if it is already a string; the UI supplies a string, but unexpected non-string input must be treated as invalid rather than saved.
   - Trim leading and trailing whitespace.
   - If the trimmed value is empty, return `{ tasks, error: "Todo title cannot be empty." }`.
   - Find a task with the same case-insensitive trimmed title and a different `id`. If found, return `{ tasks, error: "A todo with that title already exists." }`.
   - Verify that the target `id` exists. If it does not, return `{ tasks, error: "Todo could not be found." }`.
   - On success, return the original array position and order via `tasks.map`; for the matching `id`, return `{ ...task, name: trimmedName }`; for every other task, return the same object reference.
   - On success return `{ tasks: renamedTasks, error: null }`. Never mutate the input array or task objects.
2. Update `App.jsx` to import `renameTask`.
   - Keep the `editTask(id, newName)` public component callback name so the existing `Todo` contract is unchanged.
   - In `editTask`, call `renameTask(tasks, id, newName)` using the current React state.
   - If `error` is non-null, do not call `setTasks` and return the error string.
   - Otherwise call `setTasks(updatedTasks)` and return `null`.
   - Do not change the task mapping key, filtering logic, or array ordering.
3. Update `Todo.jsx` editing state.
   - Initialize `newName` to `props.name` when the Edit button is activated, clear any prior validation error, and then set `isEditing` to `true`.
   - Add a single `validationError` state value, initially an empty string.
   - Continue to store the raw draft on input change so whitespace remains visible while the user edits; clear a stale validation error on change.
   - In `handleSubmit`, call `event.preventDefault()`, synchronously invoke `props.editTask(props.id, newName)`, and inspect its return value. On an error, retain `isEditing`, keep the draft, set `validationError`, and do not clear the field. On success, clear the draft/error and set `isEditing(false)`.
   - In Cancel, clear the validation state, restore the draft to `props.name`, and set `isEditing(false)` without calling `editTask`.
4. Update the inline form accessibility and stable selectors.
   - Give the row `data-testid="acn-todo-row-${id}"`.
   - Give the input a unique edit ID such as `${props.id}-edit-title`, an associated visible label, `name="title"`, `autoComplete="off"`, and `data-testid="acn-todo-title-input-${id}"`.
   - Set `aria-invalid="true"` only while `validationError` exists.
   - Set `aria-describedby` to the validation error ID only while an error is displayed.
   - Render the error as `<p id="..." role="alert" className="todo-error" data-testid="acn-todo-title-error-${id}">...</p>` immediately after the input.
   - Add `data-testid` values `acn-todo-edit-${id}`, `acn-todo-save-${id}`, and `acn-todo-cancel-${id}` to the existing controls. Keep accessible names through their visible text and existing visually hidden title context.
5. Preserve the established focus behavior.
   - Continue using separate refs for the edit field and Edit button.
   - On the `isEditing` false-to-true transition, call `editFieldRef.current.focus()` after render.
   - On the true-to-false transition after either Save or Cancel, call `editButtonRef.current.focus()` after render.
   - Do not move focus for an invalid save because the row remains in edit mode. The form’s error is announced and the focused control remains the initiating field or button.
6. Keep completion state controlled while the title UI changes by changing the row checkbox to `checked={props.completed}` (rather than relying on its one-time `defaultChecked` value). The change must not alter toggle behavior.
7. Update `src/index.css` only for the edit interaction:
   - Use border-radius `12px` for buttons in `.todo` controls.
   - Use `#7C3AED` as the Save button primary background/border color.
   - Use `#DC2626` for `.todo-error` text; retain a readable text weight and spacing.
   - Keep the existing visible `:focus-visible` treatment on inputs and buttons; do not remove focus outlines.
8. Add test tooling without a broader application configuration rewrite.
   - Add a `test` script running `vitest run`.
   - Add `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, and `@testing-library/jest-dom` as dev dependencies.
   - Put `// @vitest-environment jsdom` at the top of the test file, avoiding a Vite config change solely for the test environment.
9. Create `src/components/Todo.test.jsx` with real user interactions through the DOM.
   - Render `App` with representative active/completed tasks and an unrelated property on one task.
   - Verify each AC explicitly as listed in section 8.
   - Add direct tests for `renameTask` in the same test file to prove unrelated properties, task identity, completion state, and object/array ordering behavior without exposing internal state through the UI.
10. Refresh `yarn.lock` using the project’s existing Yarn version after the `package.json` dependency change. Do not modify unrelated dependency versions.

## 5. Data model changes

No persistent schema or API model changes. Existing in-memory tasks retain this shape and may contain unrelated properties:

```js
{
  id: "todo-1",
  name: "Existing title",
  completed: true,
  ...unrelatedProperties
}
```

A title update changes only `name`:

```js
{
  ...originalTask,
  name: trimmedNewTitle
}
```

The array remains in its original order. `id`, `completed`, and all unrelated properties remain byte-for-byte equivalent values; a newly created object is used only for the renamed task.

## 6. API design

No HTTP or external API is introduced. The only state-update contract is internal React callback composition:

- `App.editTask(id: string, proposedName: string) -> string | null`
- `renameTask(tasks: Task[], id: string, proposedName: string) -> { tasks: Task[], error: string | null }`

Representative successful client interaction:

```text
User: clicks Edit for task "Buy milk"
UI: input value becomes "Buy milk" and receives focus
User: changes input to "  Buy oat milk  " and submits
Callback: editTask("todo-1", "  Buy oat milk  ")
Callback result: null
Rendered row: "Buy oat milk" in view mode
Focus: Edit control for "todo-1"
```

Representative blank-title interaction:

```text
Input: "   "
Callback result: "Todo title cannot be empty."
State: task unchanged, inline editor remains open
Visible accessible error: "Todo title cannot be empty."
```

Representative duplicate-title interaction:

```text
Existing tasks: "Alpha" (todo-1), "Beta" (todo-2)
Input for todo-2: " alpha "
Callback result: "A todo with that title already exists."
State: both tasks unchanged, inline editor remains open
```

There are no client-side server calls to route; all behavior occurs in the browser within `App` and `Todo`. No runtime probes are required because the run snapshot does not enable Runtime check and the feature adds no endpoint.

## 7. Error handling

This feature has no HTTP status responses. Every validation outcome must be represented in the inline row UI:

| Condition | User-visible message | UI behavior |
| --- | --- | --- |
| Proposed title is empty or whitespace-only | `Todo title cannot be empty.` | Do not update tasks; remain in edit mode; retain draft; show `role="alert"`; set `aria-invalid="true"`. |
| Another task has the same title after trimming and case folding | `A todo with that title already exists.` | Do not update tasks; remain in edit mode; retain draft; show `role="alert"`; set `aria-invalid="true"`. |
| Target task ID no longer exists in the current state | `Todo could not be found.` | Do not update the list; remain in edit mode and announce the message. |
| Valid save | No error | Update only the matching task’s `name`, exit edit mode, and return focus to Edit. |
| Cancel | No error | Discard the draft, make no state update, exit edit mode, and return focus to Edit. |

Unexpected programmer errors must not be silently converted into successful saves. No `try/catch` is required because `renameTask` is local, synchronous, and does not perform I/O.

## 8. Testing strategy

Automated Vitest/React Testing Library tests must cover all acceptance criteria:

- **AC-1 / AC-6, prefill and focus:** Render an existing task, activate its Edit button by keyboard, assert `acn-todo-title-input-*` is present with the existing title, and assert it has focus.
- **AC-2, Save:** Change the title and click Save; assert the normal row displays the trimmed new title and the inline form/input no longer exists.
- **AC-2, submit:** Change the title and press Enter in the field; assert the same successful save and exit behavior.
- **AC-3, preservation and position:** Starting with active and completed tasks in a known order plus unrelated metadata, save the middle task’s title; assert filtered/displayed order is unchanged, its completed state is unchanged, its ID is unchanged, and the direct `renameTask` result preserves every unrelated property. Verify non-target task references remain unchanged and only the target’s `name` is replaced.
- **AC-4, cancel:** Change the draft, click Cancel, assert the original title is displayed, no pure-update callback/state mutation occurred, and no duplicate row/title state appears.
- **AC-5, empty/whitespace:** Parameterize empty and whitespace-only drafts, submit, assert no task title changes, the input remains visible, `aria-invalid` is true, the error `role="alert"` has the exact message, and focus remains within edit mode.
- **Duplicate validation guideline:** Attempt to rename to another existing title with different case and surrounding whitespace; assert the list is unchanged, edit mode remains active, and the duplicate message is announced.
- **AC-6, return focus:** After successful Save and after Cancel, assert the corresponding task’s `acn-todo-edit-*` button has focus. Use multiple tasks to ensure focus returns to the edited row rather than another row.
- **Controlled completion state:** Toggle an item, edit and save its title, and assert its checked state remains changed after rerendering.
- **Stable identifiers:** Assert the row and each interactive edit control expose the required `acn-` test IDs.

No manual HTTP or endpoint test is applicable.

## 9. Environment variables

None. The feature is entirely client-side and introduces no environment-dependent behavior or configuration.

## 10. Risks and mitigations

- **Risk: preserving only fields explicitly forwarded by `Todo` could drop unrelated task data.** Mitigation: perform the rename in `App`/`renameTask` against the full task object using object spread, while `Todo` sends only `id` and proposed name.
- **Risk: the row could leave edit mode after a rejected save.** Mitigation: the callback returns an error or `null`, and `Todo` changes `isEditing` only when it receives `null`.
- **Risk: Cancel might commit the controlled draft accidentally.** Mitigation: Cancel never invokes `editTask` and restores local draft state from `props.name`.
- **Risk: focus is lost when the edit and view templates replace one another.** Mitigation: retain transition-specific refs/effects and test Save and Cancel focus paths with multiple rows.
- **Risk: duplicate validation is bypassed in another caller.** Mitigation: centralize title validation in `renameTask`, which `App.editTask` always uses.
- **Risk: adding test tooling expands the dependency surface.** Mitigation: use only widely scoped dev dependencies and do not add runtime dependencies or application build configuration.
- **Risk: trimming or duplicate matching could create visual ambiguity.** Mitigation: save trimmed names and compare trimmed case-insensitive names, while preserving the raw draft for current editing feedback.
- **Conflict with external alphabetical sorting guideline:** that guideline says a rename should move a task alphabetically, but AC-3 and the feature constraint explicitly require unchanged list position. The repository also currently renders array order without sorting. This design follows the explicit feature acceptance criterion and does not add sorting behavior.
- Verification: the snapshot declares no setup command and no build/lint/test gate, and dependencies may not be installed, so downstream execution may be unable to verify locally; the Tester must report that fact rather than inventing a successful result.

## 11. Guidelines consulted

- **Source: GitHub Project Guidelines (project rule), document `UI_GUIDELINES.md`, Task Ordering rules.** Renaming position normally follows alphabetical sorting, but this specific feature explicitly requires preserved list position in AC-3; the design records and follows that feature-level override rather than changing existing repository ordering behavior.
- **Source: GitHub Project Guidelines (project rule), document `UI_GUIDELINES.md`, Task Creation/Input Validation.** Applies: trim leading/trailing whitespace, reject empty/whitespace titles, reject case-insensitive duplicates, and display validation errors.
- **Source: GitHub Project Guidelines (project rule), document `UI_GUIDELINES.md`, UI Design Decisions.** Applies: Save uses primary `#7C3AED`, validation errors use `#DC2626`, edit controls use 12px button radius, and visible focus styles remain intact.
- **Source: GitHub Project Guidelines (project rule), document `UI_GUIDELINES.md`, Accessibility/Keyboard rules.** Applies: inputs have labels, controls remain keyboard operable, errors are screen-reader announced, and focus transitions are explicit and tested.
- **Source: GitHub Project Guidelines (project rule), document `UI_GUIDELINES.md`, Testing Conventions.** Applies: new interactive elements receive `acn-` test IDs, sorting/order implications are covered, all validation paths are tested, and the new feature includes automated tests.
- **Source: GitHub Project Guidelines (project rule), document `UI_GUIDELINES.md`, Development Guidelines.** Applies: existing React components and update flow are reused, no runtime dependency is added, and unrelated behavior is preserved.
- **Restricted knowledge base searches:** `todo inline editing save cancel title validation focus accessibility UI behavior` and `React forms error messages keyboard accessibility testing standards`; no relevant restricted documents were returned.
- **Project memory search:** `todo-react inline editing title update state preservation focus accessibility conventions`; no archived decision was found.

## 11. Out of scope

- Persisting tasks to a backend, browser storage, database, or external service.
- Adding a separate page, route, dialog, drawer, or modal.
- Editing completion state, IDs, unrelated task properties, filters, or task creation as part of the title editor.
- Adding general alphabetical sorting or changing the task list’s existing ordering policy.
- Bulk editing, undo/redo, optimistic remote updates, or concurrent editing.
- New API endpoints and runtime probes.
- General refactoring of creation-form validation, except where necessary to share test dependencies.
