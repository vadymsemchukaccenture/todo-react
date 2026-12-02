# Improve editing of existing todo titles

### Goal

Allow users to reliably edit and save the title of an existing todo through an intuitive flow consistent with the current application UI and accessibility patterns.

### Scope

- Review and complete the existing per-todo Edit flow in the indexed `Todo` component.
- When editing begins, show the task's current title in the text field so users can revise it rather than re-enter it.
- Save a valid revised title to the matching task in application state and return the item to its normal view.
- Keep Cancel behavior so unsaved changes are discarded.
- Prevent saving a title that is empty or whitespace-only, while retaining the active edit form for correction.
- Preserve keyboard usability, focus movement, labels, buttons, and styling already used by the application.

### Constraints

- Base implementation decisions on repository snapshot commit 5318efde9e (indexed 2026-12-02 10:35 UTC).
- Reuse the existing React state model and visual patterns; do not introduce a persistence backend or new UI library.
- A task's identity and completion status must remain unchanged when its title is edited.
- Keep the application buildable and lint-clean using the existing scripts.

### Acceptance criteria

- AC-1: Given a visible todo, When the user selects Edit, Then an editing form appears with that todo's current title already present and the title field receives focus.
- AC-2: Given the edit form is open with a changed valid title, When the user selects Save or submits the form, Then that todo displays the changed title, all other task data remains unchanged, and editing mode closes.
- AC-3: Given the edit form is open, When the user changes the title and selects Cancel, Then the todo keeps its original title and returns to normal view.
- AC-4: Given the edit form is open, When the user attempts to save an empty or whitespace-only title, Then no blank title is stored and the edit form remains available for correction.
- AC-5: Given editing is canceled or saved, When the todo returns to normal view, Then focus returns to its Edit control.
- AC-6: Given the app supports adding, completing, filtering, and deleting todos, When a user edits a title, Then each existing operation continues to work without regression.

### Non-goals

- Persisting todos across browser reloads or adding a server-side data store.
- Editing task completion status, ordering, IDs, or any fields other than the title.
- Redesigning the application or changing its overall visual language.
- Adding bulk editing, inline auto-save, or undo/redo.
