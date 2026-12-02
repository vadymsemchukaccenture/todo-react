# Support inline editing and saving of todo titles

### Goal

Allow users to edit a todo task’s title directly in its list row and save the change without altering the task’s completion state or other data.

### Scope

- Use the existing inline task edit flow: clicking Edit replaces the task’s row content with a title field and Save/Cancel controls.
- Initialize the inline title field with the task’s current title.
- Save the submitted title through the existing task update flow, preserving the task ID, completion state, and any unrelated task properties.
- Return the task row to its normal view after saving or canceling.
- Keep keyboard focus behavior consistent with the existing edit interaction: focus the title field on edit, and return focus to the Edit control after leaving edit mode.

### Constraints

- Implement within the existing React application and its current component structure.
- Do not introduce a separate page, dialog, or modal for editing.
- The title must not be saved as empty or whitespace-only; reject such submission and leave the user in edit mode with a clear, accessible validation message.
- Base the implementation on the indexed repository snapshot at commit 5318efde9e (indexed 2026-12-02 12:54 UTC).

### Acceptance criteria

- AC-1: Given an existing todo displayed in the list, When the user selects Edit, Then an inline text field appears in that task row and is prefilled with the existing title.
- AC-2: Given the inline editor contains a changed non-empty title, When the user selects Save or submits the form, Then the row displays the updated title and exits edit mode.
- AC-3: Given a completed or active todo with existing state and an identifier, When its title is saved, Then its completion state, identifier, list position, and unrelated task properties remain unchanged.
- AC-4: Given the inline editor is open, When the user selects Cancel, Then the original title remains displayed and no task state is changed.
- AC-5: Given the inline title contains only whitespace or is empty, When the user attempts to save, Then the title is not updated, edit mode remains active, and an accessible validation message is displayed.
- AC-6: Given the user activates inline editing with a keyboard or pointer, When edit mode opens, Then focus moves to the title field; when save or cancel closes edit mode, Then focus returns to that task’s Edit control.

### Non-goals

- Persisting todos to a backend, browser storage, or a database.
- Adding a separate task-details or modal editing experience.
- Editing task completion state, filtering, ordering, or task IDs as part of this change.
- Adding bulk edit or undo/redo functionality.
