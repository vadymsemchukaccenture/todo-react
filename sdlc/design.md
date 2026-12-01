# Technical design: Clear completed todos

## 1. Overview

Add a primary “Clear completed” button to the existing todo list UI. Activating it removes every todo with `completed === true` in one React state update, leaves active todos untouched, and preserves the currently selected filter. The control is disabled when no completed todo exists. The action reuses the existing list-heading focus behavior when the remaining-task count decreases, and the feature is covered by an automated React test.

Assumptions:
- The existing `App.jsx` owns todo and filter state and already exposes a task-count heading ref/focus behavior used by single-item deletion.
- `App` can be rendered in isolation with an initial task array, as in the existing React state flow.
- The repository does not currently provide a usable test command; minimal Vitest/Testing Library infrastructure is therefore included explicitly.

## 2. Architecture changes

- Keep this as a local UI/state feature; do not add storage, APIs, or external services.
- Add a `clearCompletedTasks` event handler in `App.jsx`. It must use the functional state setter form and retain only tasks where `completed !== true`.
- Derive `hasCompletedTasks` from the complete task collection, not from the filtered list. Thus, a completed todo hidden by the Active filter still makes the action available, and activation still clears completed tasks from application state.
- Preserve the existing filter state unchanged; no filter setter is called by the clear action.
- Render a native `<button type="button">` so keyboard activation and disabled semantics come from the platform. Set `disabled={!hasCompletedTasks}` and `data-testid="acn-clear-completed-button"`.
- After scheduling the state update, move focus to the existing remaining-task heading in the same manner as the existing deletion action. Do not create a second heading/ref or alter heading-label semantics.
- Add a test runner command and browser-like test environment sufficient to render React components and activate the control.

## 3. Files to create or modify

| File | Action | Purpose |
| --- | --- | --- |
| `src/App.jsx` | MODIFY | Add completed-task detection, bulk-clear handler, button rendering, and existing-heading focus integration. |
| `src/index.css` | MODIFY | Add primary-button, 12px radius, disabled, hover, and visible-focus styling for the clear action without changing unrelated controls. |
| `src/App.test.jsx` | CREATE_OR_MODIFY_IF_PRESENT | Test bulk clearing, active-task preservation, filter preservation, disabled availability, `data-testid`, filtered heading count, and heading focus. |
| `package.json` | MODIFY | Add a test script and minimal React component-test dependencies/commands. |
| `yarn.lock` | MODIFY | Record the dependency resolution for newly declared test packages. |

## 4. Implementation plan

1. In `src/App.jsx`, immediately after the existing state declarations or alongside existing derived task values, derive `hasCompletedTasks` using `tasks.some((task) => task.completed === true)`; use the actual state variable if it is named differently.
2. Add `clearCompletedTasks()` adjacent to the existing `deleteTask()` or analogous task-removal handler. Implement one update as `setTasks((currentTasks) => currentTasks.filter((task) => task.completed !== true))`; then focus `listHeadingRef.current` when available, matching existing deletion behavior. Do not call any filter state setter.
3. Render the control in the todo-list summary/actions area near the existing remaining-task heading and filters. Use the exact visible text `Clear completed`, `type="button"`, `className="btn clear-completed-button"` (or append to the repository’s established button class names), `data-testid="acn-clear-completed-button"`, `disabled={!hasCompletedTasks}`, and `onClick={clearCompletedTasks}`.
4. Do not conditionally remove the button. Keep it rendered and disabled with no completed tasks so AC-3 and the stable test target are satisfied.
5. In `src/index.css`, style `.clear-completed-button` with `border-radius: 12px` and `background-color: #7C3AED`. Provide adequate contrasting text, a visible hover treatment, and `:disabled` cursor/opacity/background treatment. Add or extend `:focus-visible` with an obvious outline that remains visible against the page; do not remove browser outlines globally. Scope these selectors to the new class so existing controls are unchanged.
6. In `package.json`, add `"test": "vitest run --environment jsdom"` and declare `vitest`, `jsdom`, and `@testing-library/react` as development dependencies, unless an equivalent compatible version is already present. Do not add test libraries that the tests do not use.
7. Regenerate `yarn.lock` for those declarations rather than hand-editing resolutions.
8. In `src/App.test.jsx`, import Vitest (`afterEach`, `describe`, `expect`, `it`), React as required by the repository JSX setup, `cleanup`, `fireEvent`/`render`/`screen` from Testing Library, and `App`. Register `afterEach(cleanup)` if not globally configured.
9. Use a fixture containing at least `active one`, `completed one`, and `completed two`. Render the fixture into `App` using its established initial-tasks prop; if App constructs tasks another way, render it through the same public setup used by `main.jsx` without mutating production state.
10. Verify by test that `screen.getByTestId('acn-clear-completed-button')` is present, begins with the required `acn-` prefix, and is a button. Activate it with `fireEvent.click`. Assert that the active task remains, both completed tasks are gone, the button is disabled, and the heading reports the current filtered count and has focus.
11. For filter preservation, activate the existing Completed (or equivalent) filter, record/assert its selected semantics (`aria-pressed="true"` or the existing semantic), activate the clear button, then assert the filter remains selected while the resulting filtered list is empty. Under an Active filter, separately verify that the action remains enabled when completed tasks are hidden by that filter and that clearing them leaves the active visible tasks intact.
12. Add a no-completed fixture test proving the control renders disabled and cannot change task state. Together these tests cover AC-1 through AC-5. Preserve all existing tests and behavior.

## 5. Data model changes

None. A todo retains its existing shape and identity. No new field, migration, persistence schema, or relationship is introduced. Bulk removal creates a new task array and does not mutate task objects.

## 6. API design

No network endpoint or server route is introduced. The client call is a local React event: clicking the native `Clear completed` button invokes `clearCompletedTasks` in `App.jsx`; there is no URL, proxy, or server-routing configuration.

UI interaction example (conceptual):
- Before:
  ```json
  {
    "filter": "Active",
    "tasks": [
      { "id": "todo-1", "name": "Active task", "completed": false },
      { "id": "todo-2", "name": "Done task", "completed": true }
    ]
  }
  ```
- Event: activate the button with keyboard or pointer.
- After:
  ```json
  {
    "filter": "Active",
    "tasks": [
      { "id": "todo-1", "name": "Active task", "completed": false }
    ]
  }
  ```

The button is rendered in the disabled state and ignores activation while `tasks.some(task.completed === true)` is false.

## 7. Error handling

- **No completed todos:** no exception is surfaced and no state change is performed; HTTP status is not applicable. The control is disabled, which is the UI's explicit unavailable state.
- **Unexpected missing heading ref:** bulk state clearing still succeeds; focus is attempted only when `listHeadingRef.current` exists, avoiding a null-ref exception. No user-facing error body is required for this local interaction.
- **Normal clear operation:** no success banner, confirmation, or toast is added; the updated list and focused remaining-task heading are the feedback.
- No HTTP endpoints, status codes, or JSON error responses apply because the feature is entirely client-side.

## 8. Testing strategy

Add component-level tests in `src/App.test.jsx` for these specific cases:

- **Bulk preservation (AC-1):** render one active and one completed task, activate `acn-clear-completed-button`, assert the active task remains and the completed task is absent.
- **All completed tasks and filter preservation (AC-2):** render multiple completed and active tasks, select the Completed filter, activate the button, assert no completed tasks remain in rendered state and that the same filter remains selected. Repeat with the Active filter to prove state removal is not limited to visible filtered results.
- **Unavailable control (AC-3):** render only active tasks, assert the clear button exists and has `disabled === true`; fire a click and assert tasks are unchanged.
- **Stable test target (AC-4):** use `getByTestId("acn-clear-completed-button")`, assert its `data-testid` begins with `acn-`, activate it, and verify completed removal.
- **Count and focus (AC-5):** with a filter that displays a known number of remaining tasks, activate the control, assert the existing heading text equals the current filtered count and that `document.activeElement` is that heading after the update. Use the heading’s existing role/accessible name or the same ref-adjacent selector used by existing tests rather than introducing a new test-only heading hook.
- **Regression:** existing add, edit, filter, and single-delete tests remain green; if none exist, verify manually through test cases that the clear handler alone changes task array membership and does not change filter state.

Tests must use task labels/text as user-visible assertions and must avoid timing against real services. Focus is checked synchronously only if the established production handler focuses synchronously; otherwise use Testing Library's async `waitFor` after the render commit.

## 9. Environment variables

None. The feature uses in-memory React state and does not introduce or consume environment configuration.

## 10. Risks and mitigations

- **Risk: filtering only the visible list leaves hidden completed tasks behind.** Mitigation: filter the complete todo state array, not `taskList` or another filtered derived array.
- **Risk: clearing silently resets the selected filter.** Mitigation: the handler never calls the filter setter; tests assert selection remains unchanged.
- **Risk: disabled control cannot be understood or styled consistently.** Mitigation: use a native disabled button and test its `disabled` property; retain visible disabled treatment without hiding it.
- **Risk: heading focus behavior diverges from deletion.** Mitigation: call the existing heading ref from `clearCompletedTasks` in the same event sequence as the existing deletion handler and test `document.activeElement` after update.
- **Risk: test additions fail because tooling is absent or dependencies are incompatible.** Mitigation: add the smallest explicit Vitest/Testing Library/jsdom set and run the declared test command in the Coder/Tester phase; do not modify unrelated Vite build behavior.
- **Risk: the unavailable search index obscured exact identifiers.** Mitigation: implementation must reuse the actual task setter, state variable, heading ref, filter semantics, and initial-task prop names found in `App.jsx` and `main.jsx`; the behavior and selectors specified here remain fixed.

## 11. Guidelines consulted

None found. The restricted knowledge-base searches returned no relevant documents for: (1) React UI clear-action buttons, 12px radius, purple primary styling, accessibility and focus; and (2) automated frontend tests, `data-testid`, accessibility, keyboard behavior, and naming. The supplied intent requirements are nevertheless applied directly: native keyboard-accessible button semantics, visible focus, 12px radius, `#7C3AED` primary color, `acn-` test ID prefix, and preserved list-heading focus behavior.

## 11. Out of scope

- Clearing active todos or selectively clearing based on the current filter's visible rows.
- Undo, confirmation dialogs, notifications, persistence, server synchronization, or network requests.
- Redesigning filters, todo creation, editing, single-item deletion, or unrelated controls.
- Changing the todo data model or initial todo fixtures.
- Adding new environment configuration, analytics, or telemetry.
