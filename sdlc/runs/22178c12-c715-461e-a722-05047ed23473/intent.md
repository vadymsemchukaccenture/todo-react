# Add a Clear completed todos action

### Goal

Allow users to remove every completed todo in one action while retaining active todos.

### Scope

- Add a “Clear completed” button to the todo list UI.
- Remove all todos whose `completed` value is `true` when activated.
- Disable or hide the button when no completed todos exist.
- Preserve active todos and the selected filter.
- Style the control according to the shared UI guidelines.
- Add an automated test that locates the main control by `data-testid` and verifies its behavior.

### Constraints

- Use the existing React state flow in `src/App.jsx`, based on the indexed snapshot at commit `5318efde9e`.
- Give the new button a `data-testid` beginning with `acn-`, such as `acn-clear-completed-button`.
- Apply a 12px button border radius and use `#7C3AED` if the control is implemented as a primary button, per the indexed UI guidelines.
- Preserve keyboard accessibility, visible focus behavior, and existing list-heading focus behavior after the task count decreases.
- Do not change unrelated todo creation, editing, filtering, or single-item deletion behavior.

### Acceptance criteria

- AC-1: Given at least one completed todo and one active todo, When the user activates “Clear completed,” Then every completed todo is removed and every active todo remains.
- AC-2: Given multiple completed todos under any selected filter, When the user activates “Clear completed,” Then all completed todos are removed from app state and the selected filter remains unchanged.
- AC-3: Given no completed todos, When the list renders, Then the “Clear completed” control is unavailable for activation.
- AC-4: Given the feature is rendered, When the automated test runs, Then the main control is found through a `data-testid` beginning with `acn-` and activating it is shown to remove completed todos.
- AC-5: Given clearing completed todos decreases the task count, When the updated list renders, Then the remaining-task heading reflects the current filtered count and receives focus consistently with existing deletion behavior.

### Non-goals

- Clearing active todos.
- Adding undo, confirmation dialogs, persistence, or server synchronization.
- Redesigning filters or existing todo-item controls.
