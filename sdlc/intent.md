# Add live title search to the todo list

### Goal

Allow users to search task titles from an input above the list and update the visible tasks as they type.

### Scope

- Add an accessible search input above the task list using the existing React component and styling conventions.
- Store the search query in component state and apply it immediately to task titles.
- Match titles case-insensitively using substring matching.
- Combine title search with the existing All, Active, and Completed filters.
- Restore the full list for the selected status filter when the query is cleared.
- Add automated tests for the search behavior if a test setup is available or introduced as part of the implementation.

### Constraints

- Keep the implementation consistent with the React structure and styles in the indexed repository snapshot at commit 5318efde9e (indexed 2026-12-02 15:48 UTC).
- Preserve task creation, editing, deletion, completion toggling, and status-filter behavior.
- Do not introduce backend functionality, persistence changes, or unnecessary dependencies.
- Keep the search control keyboard accessible and visibly labeled.

### Acceptance criteria

- AC-1: Given tasks contain titles with mixed capitalization, When the user enters part of a title with different capitalization, Then only tasks whose titles contain the query case-insensitively are displayed.
- AC-2: Given the search input is visible, When the user changes its value, Then the task list updates immediately without submission.
- AC-3: Given a non-empty search query is applied, When the user clears the input, Then all tasks allowed by the currently selected status filter are displayed.
- AC-4: Given All is selected, When the user searches for a title, Then only matching tasks from the full task set are displayed.
- AC-5: Given Active is selected, When the user searches for a title, Then only matching active tasks are displayed.
- AC-6: Given Completed is selected, When the user searches for a title, Then only matching completed tasks are displayed.
- AC-7: Given a search query is present, When the user switches between All, Active, and Completed, Then the query remains applied with the newly selected status filter.
- AC-8: Given tasks exist but none match the combined search and status criteria, When the filters are evaluated, Then no task rows are displayed.
- AC-9: Given the existing task actions are available, When a user adds, edits, completes, uncompletes, or deletes a task, Then the action continues to work and the updated list still respects the active search and status filter.

### Non-goals

- Searching descriptions or metadata beyond task titles.
- Fuzzy matching, advanced query syntax, saved searches, or search indexing.
- Server-side search or changes to task storage.
- Redesigning unrelated task-management controls.
