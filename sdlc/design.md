# Technical design: Case-insensitive task search

## 1. Overview

Add a controlled text search control to the Todo screen so users can narrow the currently visible task list by title on every keystroke. Search is case-insensitive, is applied together with (not instead of) the selected All, Active, or Completed filter, and never mutates the task collection. Existing task operations remain driven by `tasks`, while the rendered list and count are derived from current tasks, the selected filter, and search query.

## 2. Architecture changes

- Keep all search state local to `App`; do not add global state, persistence, routing, a backend, or a separate search component.
- Keep `tasks` and `filter` as authoritative state.
- Derive the visible list by applying the selected `FILTER_MAP` predicate, then a title-only case-insensitive substring predicate, then case-insensitive alphabetical ordering, then mapping to existing `Todo` components.
- Render a labelled controlled input between the filter controls and list heading, above the visible list.
- Add a small Vitest/React Testing Library test setup through package metadata; do not add runtime dependencies.

## 3. Files to create or modify

| File | Action | Purpose |
| --- | --- | --- |
| `src/App.jsx` | MODIFY | Add local search state, accessible live search control, combined search/filter derivation, and alphabetical result ordering. |
| `package.json` | MODIFY | Add the test command and development-only component testing dependencies. |
| `yarn.lock` | MODIFY | Record dependency resolutions generated after updating `package.json`. |
| `src/App.test.jsx` | CREATE | Test live search, case-insensitivity, filter combinations, clearing, workflows, accessibility, counts, and ordering. |

## 4. Implementation plan

1. In `src/App.jsx`, add `const [searchQuery, setSearchQuery] = useState("");` beside the `filter` state.
2. Compute `normalizedQuery = searchQuery.trim().toLowerCase()` during render. Derive `taskList` by starting with `tasks`, filtering with `FILTER_MAP[filter]`, filtering where `!normalizedQuery || task.name.toLowerCase().includes(normalizedQuery)`, copying/sorting with `localeCompare(..., undefined, { sensitivity: "base" })`, and mapping to the existing `Todo` component. Never sort or otherwise mutate `tasks`.
3. Preserve `addTask`, `editTask`, `toggleTaskCompleted`, and `deleteTask`; all continue to update `tasks`, causing derived results to refresh automatically.
4. Immediately after the filter `<div>` and before the list heading, add a `<div className="form-group">` containing a visible `<label htmlFor="task-search" className="label__lg">Search tasks</label>` and an input.
5. The input must have `type="text"`, `id`/`name` of `task-search`, `className="input__lg"`, `data-testid="acn-task-search"`, `autoComplete="off"`, `value={searchQuery}`, and `onChange={(event) => setSearchQuery(event.target.value)}`. Do not use a form or submit button; changes must apply immediately.
6. Do not reset `searchQuery` when changing filters. Clearing the control produces `""` and restores every task allowed by the unchanged filter.
7. Keep `taskList.length` as the source for `tasksNoun` and `headingText` so counts reflect search and filter. Preserve the existing heading/list accessibility relationship.
8. In `package.json`, add `"test": "vitest run --environment jsdom"` and compatible development-only dependencies for `vitest`, `jsdom`, `@testing-library/react`, and `@testing-library/user-event`, retaining current React/Vite versions. Generate `yarn.lock` through the package manager rather than editing lock entries manually.
9. Create `src/App.test.jsx` with Vitest and React Testing Library. Use explicit task fixtures with active/completed and mixed-case titles, accessible queries for existing controls, and `acn-task-search` for the new control. Include cleanup after each test.
10. Cover all cases in section 8 with behavior assertions rather than testing implementation helpers.

## 5. Data model changes

No task schema or persistence change. Tasks retain `id`, `name`, and `completed`. `searchQuery` is ephemeral local component state and is never attached to task objects. Alphabetical ordering is derived from a copied result array and does not alter stored task order.

## 6. API design

No HTTP endpoint or network client changes exist; all behavior is local to `App`, with no routing to configure.

Client interaction example:

- Initial state: `tasks = [{ id: "todo-1", name: "Alpha", completed: false }, { id: "todo-2", name: "Alpine", completed: true }, { id: "todo-3", name: "Beta", completed: false }]`, `filter = "All"`, `searchQuery = ""`.
- User types `AL` into the input labelled `Search tasks`.
- Result state: query `"AL"`, filter still `All`, tasks unchanged.
- Rendered output: `Alpha` and `Alpine`, in that alphabetical order; `Beta` absent; heading `2 tasks remaining`.

Authentication is not applicable.

## 7. Error handling

| Condition | User-visible handling |
| --- | --- |
| Empty query | No error; apply only the selected completion filter. |
| Whitespace-only query | No error; trimmed query is empty, so apply only the selected filter while preserving entered text. |
| No matches | No error; render an empty list and `0 tasks remaining`. |
| Non-string task title | Not supported by the task model; do not stringify or mutate it. Existing task creation/edit contracts must provide strings. |
| Network/API failure | Not applicable; no request is made. |

## 8. Testing strategy

1. **AC-1 live search:** render distinct titles; type a partial title and assert matching tasks remain and non-matches disappear without submission.
2. **AC-2 case-insensitivity:** render `Write RELEASE Notes`, search `release` or mixed case, and assert it remains visible.
3. **AC-3 Active:** with active and completed tasks sharing `report`, select Active, search `report`, and assert only the active task appears and Active remains pressed.
4. **AC-4 Completed:** repeat with Completed and assert only the completed matching task appears and Completed remains pressed.
5. **AC-5 All:** search a shared substring and assert matching active and completed tasks appear but unrelated tasks do not.
6. **AC-6 clearing:** for All, Active, and Completed, enter a narrowing query, clear it through user interaction, assert the input is empty, the selected filter remains pressed, and every task allowed by it returns.
7. **AC-7 workflows while searching:** add a matching task and assert appearance; rename a visible task so it stops matching and assert disappearance; toggle a matching task so it violates the selected filter and assert disappearance; reactivate/recomplete it under a compatible selected filter and assert return; delete a matching task and assert removal, with query/filter unchanged throughout.
8. **AC-8 control:** assert the `Search tasks` label resolves to the input, the input has `data-testid="acn-task-search"`, accepts keyboard input, and precedes `#list-heading` in document order. Existing `focus-visible` styling is reused for visual focus.
9. Assert the heading count and singular/plural wording equal the rendered result count after representative search/filter changes.
10. Assert mixed-case titles are rendered case-insensitively A-Z, including after a matching add or rename.
11. Assert the stable test identifier on the new interactive element as required by project conventions.

No repository test runner was declared and dependencies are not assumed installed. If installation/tooling is unavailable downstream, report that tests were not run rather than claiming verification.

## 9. Environment variables

None. The feature requires no secrets, service configuration, or environment addresses.

## 10. Risks and mitigations

- **Filter/search conjunction regression:** derive with separate filter and title predicates; test All, Active, and Completed independently.
- **Stored-state mutation:** sort only the copied derived array; test task behavior during active search.
- **Whitespace behavior:** trim only the comparison value while preserving user input.
- **Accessibility regression:** use an explicit label, native text input, existing focus-visible styles, and a stable identifier.
- **Workflow divergence:** derive directly from current `tasks` on each render and exercise add/edit/toggle/delete while searching.
- **Test dependency churn:** use development-only dependencies and the current Vite/React stack.
- **Index mismatch:** semantic search failed because the index embedder does not match. The design uses the supplied snapshot plus directly inspected `App.jsx`, components, CSS, package metadata, and README; downstream agents must inspect current files and report unresolved index/tooling problems.

## 11. Guidelines consulted

- Restricted knowledge-base searches: `todo task search input live filtering case-insensitive UI accessibility established controls` and `React testing task list filters search validation error messages UX wording accessibility` returned no results.
- GitHub Project Guidelines, `todo-guidelines/UI_GUIDELINES.md`, Task Ordering — “Alphabetical Sorting” (project rule): visible results are sorted case-insensitively A-Z without mutating task state.
- GitHub Project Guidelines, `todo-guidelines/UI_GUIDELINES.md`, Task Creation — “Input Validation” (project rule; not changed): search does not alter task-title creation/edit validation or duplicate rules.
- GitHub Project Guidelines, `todo-guidelines/UI_GUIDELINES.md`, UI Design Decisions — “Consistent Visual Identity” (project rule): reuse existing label/input classes and focus treatment; introduce no new button or color.
- GitHub Project Guidelines, `todo-guidelines/UI_GUIDELINES.md`, Accessibility — “Keyboard Accessibility” (project rule): use a native keyboard-operable input with an associated visible label.
- GitHub Project Guidelines, `todo-guidelines/UI_GUIDELINES.md`, Testing Conventions — “Stable Test Identifiers” (project rule): use `data-testid="acn-task-search"` and automated tests for search and sorting behavior.
- GitHub Project Guidelines, `todo-guidelines/UI_GUIDELINES.md`, Development Guidelines (project rule): preserve the existing architecture, reuse controls, avoid unnecessary dependencies, and add no production dependency.

## 11. Out of scope

- Searching fields other than title.
- Advanced query syntax, fuzzy matching, ranking, sorting controls, pagination, history, and debouncing.
- Persisting query or filter state.
- Moving or changing All, Active, and Completed controls.
- Backend/API work.
- Changing task workflow semantics beyond deriving visibility from their current state.
- Persisting sorted task data; sorting is a rendered derived view.
