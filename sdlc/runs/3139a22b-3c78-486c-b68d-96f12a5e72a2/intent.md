# Show a live character count for the new-task input

### Goal

Show how many characters are currently entered in the new-task input.

### Scope

Add a visible character count next to the input in `src/components/Form.jsx`. In the repository snapshot indexed at `5318efde9e` (2026-12-02 18:56 UTC), the form already stores the input value in `name` and clears it after calling `addTask`. Derive the count from that same value so it updates and resets with the field.

### Constraints

Use the existing form styling and associate the count with the input for assistive technology. Preserve existing submission behavior and task name handling, including whitespace.

### Acceptance criteria

- AC-1: Given the new-task form is open, When the input is empty, Then the visible counter shows 0 characters.
- AC-2: Given the new-task input is focused, When the user types or pastes `Buy milk`, Then the counter shows 8 characters without submitting the form.
- AC-3: Given the new-task input contains `Buy milk`, When the user deletes the final character, Then the counter immediately shows 7 characters.
- AC-4: Given the input contains `Buy milk` and the All filter is selected, When the user submits with Add or Enter, Then `Buy milk` appears in the task list, the input clears, and the counter shows 0 characters.

### Non-goals

Do not add a character limit, change empty-submission behavior, or add a counter to the task edit form.
