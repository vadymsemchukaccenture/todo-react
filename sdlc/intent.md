# Enable reliable title editing for existing todo tasks

### Goal

Allow users to edit an existing todo task's title and save the updated value without losing its other task state.

### Scope

- Prefill the edit field with the task's current title when edit mode opens.
- Let users change and save a task title, then return to the normal task view with the saved title displayed.
- Preserve the task's identity and completion state when its title changes.
- Keep cancel behavior so it leaves the saved title unchanged.
- Prevent empty or whitespace-only titles from being saved and clearly communicate the validation issue.

### Constraints

- Implement the behavior in the existing React state and component flow.
- The indexed repository snapshot at commit 5318efde9e (2026-12-02 10:28 UTC) contains the relevant logic in `src/App.jsx` and `src/components/Todo.jsx`.
- Reuse the existing Edit, Cancel, Save, and focus-management UI.
- Retain the app's current in-memory task lifecycle.
- Existing lint and production build commands must continue to pass.

### Acceptance criteria

- AC-1: Given a task is displayed in normal view, When the user selects Edit, Then the edit field receives focus and is prefilled with the task's current title.
- AC-2: Given a task is in edit mode with a changed non-empty title, When the user selects Save, Then the normal task view displays the changed title and edit mode closes.
- AC-3: Given a task has a specific identity and completion state, When its title is saved, Then its identity and completion state remain unchanged.
- AC-4: Given a task has an unsaved title change in edit mode, When the user selects Cancel, Then edit mode closes and the original saved title remains displayed.
- AC-5: Given a task is in edit mode, When the user submits an empty or whitespace-only title, Then the saved title remains unchanged, edit mode remains open, and an understandable validation message is exposed.

### Non-goals

- Adding descriptions, due dates, priorities, or other editable task fields.
- Adding backend synchronization, accounts, or persistent storage.
- Redesigning task creation, deletion, completion, or filtering.
