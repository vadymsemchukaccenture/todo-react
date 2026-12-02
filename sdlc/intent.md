# Add case-insensitive task search to the Todo list

### Goal

Enable users to find Todo tasks by title with live search while preserving the current All, Active, and Completed filtering behavior and established UI patterns.

### Scope

- Add a text search input above the visible task list using the application’s existing form and styling patterns.
- Store the search query in component state and update the visible task list on every input change.
- Match search queries against task titles case-insensitively.
- Combine title search with the currently selected All, Active, or Completed filter so both conditions must be satisfied.
- Ensure clearing the search input restores every task allowed by the currently selected filter.
- Add or update focused tests for live search, case-insensitive matching, clearing, and interaction with each filter where the repository’s test setup permits.

### Constraints

- Preserve existing task creation, editing, completion, deletion, counts, and filter functionality.
- Do not reset or otherwise alter the selected filter when the query changes.
- Keep task matching derived from current component state rather than mutating stored task data.
- Follow established React and UI conventions visible in the indexed repository snapshot at commit `5318efde9e` (2026-12-02 18:52 UTC).

### Acceptance criteria

- AC-1: Given tasks with distinct titles, When the user types part of a title into the search input above the task list, Then only matching tasks that are allowed by the selected filter remain visible without requiring submission.
- AC-2: Given tasks whose titles contain mixed uppercase and lowercase characters, When the user searches with a different letter case, Then matching tasks are still visible.
- AC-3: Given Active is selected and some active and completed tasks match the query, When the user enters that query, Then only matching active tasks are visible.
- AC-4: Given Completed is selected and some active and completed tasks match the query, When the user enters that query, Then only matching completed tasks are visible.
- AC-5: Given All is selected, When the user searches for a title substring, Then all matching tasks are visible regardless of completion state.
- AC-6: Given a non-empty search query and a currently selected filter, When the user clears the search input, Then all tasks allowed by that filter are visible again.
- AC-7: Given a supported task workflow is in use, When the user adds, edits, completes, reactivates, or deletes a task while search is active, Then existing functionality continues to work and the displayed results update according to the active query and filter.
- AC-8: Given the task list is rendered, When the user views it, Then the search input appears above the list and follows the application’s established control styling and accessibility conventions.

### Non-goals

- Searching task fields other than titles.
- Adding advanced query syntax, fuzzy matching, sorting, pagination, or search history.
- Persisting the search query across reloads.
- Changing the meaning or placement of the existing filter controls.
