# Make existing todo titles editable and savable

### Goal

Allow users to edit an existing todo task's title and save the change without affecting its completion state or other tasks.

### Scope

- Build on the existing task edit flow in `src/components/Todo.jsx` and task-state update in `src/App.jsx` from the indexed snapshot at commit `5318efde9e` (2026-12-01 14:08 UTC).
- When editing begins, show and focus a text field pre-populated with the task's current title.
- On Save, apply a trimmed, non-empty title to the selected task and return to its normal task row.
- On Cancel, discard unsaved changes and return to the normal task row.
- Preserve existing task completion, deletion, filtering, and keyboard focus behavior.

### Constraints

- Keep changes within the existing React 18 client-side state flow; do not add a backend or persistence layer.
- Identify the task by its stable `id` and update only that task.
- Reuse existing labels, buttons, and styling patterns while preserving accessible labels and focus management.
- Prevent whitespace-only titles from replacing an existing title.

### Acceptance criteria

- AC-1: Given a visible todo task, When the user selects Edit, Then an editing form appears with its title input focused and populated with the task's current title.
- AC-2: Given the title editor contains a valid changed title, When the user selects Save, Then that task displays the trimmed new title and the editor closes.
- AC-3: Given a title editor containing changes, When the user selects Cancel, Then the original task title remains displayed and the editor closes without saving those changes.
- AC-4: Given a title editor containing only spaces or an empty string, When the user submits the form, Then the existing title is not replaced with a blank value and the editor remains usable for correction.
- AC-5: Given a task with a known completion state and other tasks in the list, When the user saves a new title, Then only that task's title changes and its completion state, the other tasks, and active filter remain unchanged.
- AC-6: Given the editor was opened from an Edit button, When the user saves or cancels, Then focus returns to that task's Edit button.

### Non-goals

- Editing task completion state, order, due dates, descriptions, or metadata.
- Adding task persistence, synchronization, accounts, or backend APIs.
- Changing add-task, delete-task, or filter behavior.
