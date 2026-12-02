# Add explicit title editing for todo tasks

### Goal

Enable users to change an existing todo title through an intuitive edit flow that matches the current application UI.

### Scope

- Add an explicit Edit button for each todo.
- Enter editing mode with an input prefilled from the current title.
- Save with Save or Enter; cancel with Cancel or Escape.
- Validate titles and keep edit mode open when the title is blank or whitespace-only.
- Support active and completed todos while preserving ID and completion status.
- Restore focus to the Edit button after Save or Cancel.

### Constraints

- Keep the application’s existing visual and interaction patterns.
- Preserve all existing add, complete, filter, and delete behavior.

### Acceptance criteria

- AC-1: Given an active or completed todo in its normal display state, When the user activates Edit, Then an input opens prefilled with the current title.
- AC-2: Given a title-edit input with a nonblank changed value, When the user activates Save or presses Enter, Then the todo displays the new title and exits edit mode.
- AC-3: Given a title-edit input with a blank or whitespace-only value, When the user attempts to save, Then a validation message is shown, editing remains open, and the stored title is unchanged.
- AC-4: Given a title-edit input with the current unchanged title, When the user saves, Then editing exits successfully without corrupting the todo.
- AC-5: Given a title-edit input with unsaved changes, When the user activates Cancel or presses Escape, Then the original title is retained and editing closes.
- AC-6: Given an active or completed todo with edits, When the edit is saved or cancelled, Then the todo keeps its original ID and completion status and existing todo functionality remains available.
- AC-7: Given editing mode, When Save or Cancel completes the flow, Then focus returns to that todo’s Edit button.

### Non-goals

- Double-click editing.
- Redesigning the todo UI or changing unrelated task behavior.
- Adding multiline titles, bulk editing, or edit history.
