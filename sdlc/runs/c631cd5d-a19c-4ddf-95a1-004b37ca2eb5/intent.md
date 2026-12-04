# Show completed and total task counts in TodoMatic

### Goal

Show users how many tasks are completed out of the total, without requiring a refresh.

### Scope

In `src/App.jsx`, render a text summary such as `2 of 5 tasks completed` beside the task-list heading, above the list. Derive both counts from the full `tasks` state on render, not from the filtered task list. This plan is based on the indexed repository snapshot at `5318efde9e` (2026-12-02 19:26 UTC).

### Constraints

Use the existing React state and styling conventions; do not add dependencies or duplicate count state. Preserve the existing list heading, list labeling, and focus behavior after deletion. Verify with the existing lint and build commands and the interaction scenarios below.

### Acceptance criteria

- AC-1: Given five tasks with two completed, When the app renders, Then `2 of 5 tasks completed` is visible above the task list.
- AC-2: Given two completed tasks out of five, When the user adds a task, Then the indicator shows `2 of 6 tasks completed` without a reload.
- AC-3: Given two completed tasks out of five, When the user completes an active task and then marks it active again, Then the indicator shows `3 of 5 tasks completed` after the first change and `2 of 5 tasks completed` after the second.
- AC-4: Given two completed tasks out of five, When the user deletes a completed task and then deletes an active task, Then the indicator shows `1 of 4 tasks completed` after the first deletion and `1 of 3 tasks completed` after the second, and focus returns to the list heading after each deletion.
- AC-5: Given a mix of active and completed tasks, When the user switches among All, Active, and Completed, Then the list continues to show the appropriate tasks and the progress counts remain unchanged.
- AC-6: Given one completed task remains, When the user deletes it, Then `0 of 0 tasks completed` remains visible and the task list is empty.
- AC-7: Given a task exists, When the user edits its name, Then the new name appears and neither progress count changes.

### Non-goals

Adding a percentage or progress bar, changing filter or heading behavior, or introducing task persistence.
