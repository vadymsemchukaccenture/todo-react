# Show completed task count beside the Todo list

### Goal

Let users see how many tasks they have completed out of all their tasks.

### Scope

Add a visible text indicator such as “2 of 5 tasks completed” beside the task list heading. In `src/App.jsx`, derive both counts from the full `tasks` array, not the filtered `taskList`. This plan is based on the repository snapshot indexed at commit `5318efde9e` (2026-12-02 19:22 UTC).

### Constraints

Use the existing React state and layout conventions; add no dependencies or duplicate count state. Keep the existing list heading, its accessible association with the list, and its focus behavior after deletion. Preserve adding, completing, uncompleting, editing, deleting, and filtering tasks.

### Acceptance criteria

- AC-1: Given five tasks and two completed tasks, When the list renders, Then “2 of 5 tasks completed” is visible next to the list heading.
- AC-2: Given two of five tasks are complete, When the user adds a task, Then the indicator shows “2 of 6 tasks completed” without a reload.
- AC-3: Given two of five tasks are complete, When the user completes an active task and then uncompletes it, Then the indicator shows “3 of 5 tasks completed” and then “2 of 5 tasks completed.”
- AC-4: Given two of five tasks are complete, When the user deletes a completed task and then deletes an active task, Then the indicator shows “1 of 4 tasks completed” and then “1 of 3 tasks completed,” and focus returns to the list heading after each deletion.
- AC-5: Given two of five tasks are complete, When the user switches between All, Active, and Completed, Then the visible rows follow the selected filter while the indicator stays at “2 of 5 tasks completed.”
- AC-6: Given one task remains, When the user deletes it, Then the indicator shows “0 of 0 tasks completed.”
- AC-7: Given two of five tasks are complete, When the user saves a task name edit, Then the updated name appears and the indicator still shows “2 of 5 tasks completed.”

### Non-goals

A graphical progress bar, percentage display, persistence changes, or redesign of the filters or list.
