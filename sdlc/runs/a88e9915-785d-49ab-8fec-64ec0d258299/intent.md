# Clear all completed todos in one action

### Goal

Allow a user to remove all completed todos at once without affecting active todos.

### Scope

- Add a “Clear completed” action to the todo-list controls when at least one completed todo exists.
- Remove every todo currently marked completed when the user activates the action.
- Retain all active todos, preserving their text, order, and state.
- Update the visible list, remaining-todo count, and control visibility immediately after removal.
- Persist the resulting todo list using the app’s existing storage mechanism.
- Add automated coverage for the bulk-removal behavior, including a mixed list of active and completed todos.

### Constraints

- Follow the interaction, styling, and component patterns in the indexed app snapshot at commit `5318efde9e`.
- Treat all currently active todos and the app’s existing persistence model as unchanged.
- The action must operate on all and only todos marked completed at the time it is activated; deletion of other records is not permitted.

### Acceptance criteria

- AC-1: Given the todo list contains active and completed todos, When the user activates “Clear completed”, Then every completed todo is removed and every active todo remains visible in its original order.
- AC-2: Given at least one completed todo exists, When the list is displayed, Then a “Clear completed” action is available.
- AC-3: Given no completed todos exist, When the list is displayed, Then the “Clear completed” action is unavailable or hidden.
- AC-4: Given completed and active todos have been counted, When the user activates “Clear completed”, Then the remaining-todo count is recalculated from the retained active todos without counting removed todos.
- AC-5: Given the user has cleared completed todos, When the app reloads, Then the removed completed todos stay removed and the previously active todos remain present.
- AC-6: Given a list containing multiple completed todos, When the user activates the action once, Then all completed todos are removed in that single operation.

### Non-goals

- Confirmation dialogs, undo, or restoration of cleared todos.
- Removing active todos individually or in bulk.
- Changes to todo creation, editing, completion, filtering, or the persistence backend.
