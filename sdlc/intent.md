# Show active and completed task totals across all filters

### Goal

Show a filter-independent summary such as `2 active · 1/3 completed` alongside the existing filter-dependent “tasks remaining” heading.

### Scope

In the indexed snapshot at `11d197b167`, `src/App.jsx` renders the heading from the filtered task list and has no completed/total summary. Add a separate summary near the heading, deriving active, completed, and total counts from the full `tasks` state on each render. Extend the existing interaction tests in `src/App.test.jsx`.

### Constraints

Reuse existing typography and spacing. Keep the implementation minimal: no new dependencies or counter state. Keep the heading text, focus behavior, and list association intact.

### Acceptance criteria

- AC-1: Given two active tasks and one completed task, When the app opens on All, Then it shows `2 active · 1/3 completed` and the heading `3 tasks remaining`.
- AC-2: Given that same task list, When the user switches to Active, Completed, and back to All without changing any tasks, Then the summary stays `2 active · 1/3 completed` and the heading reads `2 tasks remaining`, `1 task remaining`, and `3 tasks remaining`, respectively.
- AC-3: Given two active tasks and one completed task, When the user adds a task, completes it, and deletes it, Then the summary updates after each action to `3 active · 1/4 completed`, `2 active · 2/4 completed`, and `2 active · 1/3 completed`, respectively.
- AC-4: Given a task with a saved completion status, When the user edits only its name, Then the new name is displayed and the summary counts remain unchanged.
- AC-5: Given the implementation and updated Vitest coverage for the summary, When `npm test`, `npm run lint`, and `npm run build` are run, Then all three commands pass.

### Non-goals

Do not replace or redefine the existing heading, change filter logic, or modify unrelated task behavior.
