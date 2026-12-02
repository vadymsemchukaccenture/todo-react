# Enable reliable title editing for existing todos

### Goal

Allow a user to update and save the title of an existing todo through controls and feedback consistent with the current TodoMatic interface.

### Scope

- Add an Edit action to each existing todo.
- Replace the todo’s display title with an edit form when Edit is activated; prefill the current title and focus the editable field.
- Add Save and Cancel actions within the edit form.
- Update the correct todo by id after submission, leaving its completion state and all other todos unchanged.
- Return to the normal todo view after saving and display the saved title.
- Reject empty or whitespace-only titles with an accessible validation message.
- Support keyboard submission with Enter.

### Constraints

- Match the existing TodoMatic markup, styling, terminology, and component structure in the indexed snapshot at commit 5318efde9e (2026-12-02 12:54 UTC).
- Preserve the existing task data shape and id-based task operations.
- Do not introduce a new persistence mechanism.
- Use semantic buttons and a labeled form field, with validation feedback available to assistive technology.
- Preserve saved titles through the same application state lifecycle used for existing todo changes.

### Acceptance criteria

- AC-1: Given an existing todo in the normal view, When the user selects its Edit action, Then that todo enters edit mode, the title field contains its current title, and focus is placed in the field.
- AC-2: Given a todo in edit mode with a changed non-empty title, When the user activates Save or presses Enter, Then the matching todo is updated by id, edit mode closes, and the new title is displayed.
- AC-3: Given multiple todos, When one todo title is saved, Then the other todos and the edited todo’s completion state remain unchanged.
- AC-4: Given a todo in edit mode with a whitespace-only title, When the user attempts to save, Then edit mode remains open, no todo is changed, and an accessible validation message is shown.
- AC-5: Given a todo in edit mode with an unsaved title change, When the user selects Cancel, Then the original title is displayed and no todo data is changed.
- AC-6: Given a todo has entered edit mode, When the user navigates and submits using the keyboard, Then the Edit, title field, Save, and Cancel controls are reachable and perform the behaviors defined above.

### Non-goals

- Editing any todo property other than its title.
- Adding reordering, rich-text editing, history, undo, or collaborative editing.
- Changing task creation, filtering, deletion, completion behavior, or the application’s storage architecture.
