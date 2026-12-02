# Technical design: Live title search for the todo list

## 1. Overview

Add a visibly labelled, keyboard-accessible search control above the todo list. The control keeps its query in `App` state and immediately combines case-insensitive title substring matching with the selected All, Active, or Completed status filter. Searching changes only the derived visible list; it does not mutate task data or existing task actions. Clearing the query restores every task allowed by the selected status filter.

Assumptions:
- A task's `name` property is its title.
- Search whitespace is significant; only letter casing is normalized, because the requirement does not request trimming query text.
- The visible heading continues to report the number of rows allowed by both active filters.
- No backend or persistence is involved.

## 2. Architecture changes

- Introduce a small controlled `SearchInput` presentation component following the existing `src/components` convention.
- Add `searchQuery` state to `App`; do not store search results separately.
- Derive the visible task list in one pass: apply the selected status predicate, apply case-insensitive title substring matching, then sort by title case-insensitively before rendering `Todo` rows. Sorting is required by the project guidelines and must remain stable after additions, edits, toggles, deletions, and filter changes.
- Keep the status filter independent from search: changing one state value never resets the other.
- Add a Vite/Vitest React component-test setup with React Testing Library, `user-event`, and `jsdom`; no production dependency is added.

## 3. Files to create or modify

| File | Action | Purpose |
|---|---|---|
| `src/App.jsx` | MODIFY | Own search state, render the search control, and combine status filtering, title matching, and alphabetical ordering in the derived task list. |
| `src/components/SearchInput.jsx` | CREATE | Provide the controlled, visibly labelled, accessible live-search input with the required stable test identifier. |
| `src/index.css` | MODIFY | Style the search control consistently with existing large inputs while retaining visible focus treatment and responsive sizing. |
| `src/App.test.jsx` | CREATE | Cover live case-insensitive title matching, clearing, all status combinations, no matches, query retention, mutations under active filters, and alphabetical ordering. |
| `src/test/setup.js` | CREATE | Install `@testing-library/jest-dom` matchers for component tests. |
| `vite.config.js` | MODIFY | Configure Vitest's jsdom environment and test setup file. |
| `package.json` | MODIFY | Add the test command and test-only dependencies needed by the required automated coverage. |
| `yarn.lock` | MODIFY | Lock the new test-only dependencies and their transitive dependencies. |

## 4. Implementation plan

1. Create `SearchInput` as a function component receiving `value` and `onChange` props.
   - Render a container with `role="search"` and `aria-label="Task title search"`.
   - Render a visible `<label htmlFor="todo-search">Search tasks by title</label>`.
   - Render `<input id="todo-search" name="search" type="search" className="input input__lg input__search" autoComplete="off" value={value} onChange={onChange} data-testid="acn-todo-search" />`.
   - Render no submit button; the input is not a form and filtering occurs on each `change` event.
2. In `App`, initialize `const [searchQuery, setSearchQuery] = useState("")` and render `SearchInput` between the task-creation form and status-filter button group.
3. Pass `value={searchQuery}` and an `onChange` handler that stores `event.target.value`; clear behavior is naturally the same state update with an empty string.
4. Replace the existing status-only derivation with a deterministic sequence:
   - filter with `FILTER_MAP[filter]`;
   - filter tasks whose `task.name.toLocaleLowerCase()` contains `searchQuery.toLocaleLowerCase()`;
   - copy/sort the matched tasks with `a.name.localeCompare(b.name, undefined, { sensitivity: "base" })`;
   - map each result to the unchanged `Todo` interface.
   - Use optional task-array access only if the current component contract requires it; `tasks` is otherwise retained as the source of truth.
5. Do not alter `addTask`, `editTask`, `deleteTask`, or `toggleTaskCompleted`. Because `taskList` is derived during every render from `tasks`, `filter`, and `searchQuery`, all task mutations automatically respect the active combined filters.
6. Add minimal CSS for `.search-control`/label spacing and ensure `input[type="search"]` does not inherit browser-specific styling that conflicts with the existing `input__lg` appearance. Preserve the global visible focus rule and the guideline primary color/focus distinction; do not introduce a hidden label.
7. Configure Vitest in `vite.config.js` with `test: { environment: "jsdom", setupFiles: "./src/test/setup.js" }`, and make the setup file import `@testing-library/jest-dom/vitest`.
8. Add a `test` script (for example `vitest run`) plus `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, and `@testing-library/jest-dom` as dev dependencies. Update `yarn.lock` with the package manager rather than hand editing it.
9. Implement the test matrix in `src/App.test.jsx` through rendered `App` interactions, accessible role/name queries, and the `acn-todo-search` test ID. Do not test component implementation details.

## 5. Data model changes

No persistent or in-memory task schema changes. A `Task` remains `{ id: string, name: string, completed: boolean }`. `name` is the only field searched. `searchQuery` is transient `App` component state and is not persisted.

## 6. API design

No network API or endpoint changes are introduced. The only new interface is the internal client-side component contract:

`SearchInput({ value: string, onChange: React.ChangeEventHandler<HTMLInputElement> })`

Client interaction examples:

- Rendered control: `Search tasks by title` input with current value `""`.
- User types `"lea"` over a task titled `"Clean Leaves"`: React receives the input change, `searchQuery` becomes `"lea"`, and the row remains visible immediately.
- A user toggles the Completed filter while `searchQuery` is `"lea"`: the `filter` state changes, `searchQuery` is unchanged, and only completed tasks whose title contains `lea` are rendered.

The control is rendered by `App` and all resulting calls are local React state updates; there is no server, proxy, route, or entrypoint routing to configure.

## 7. Error handling

This feature has no new validation or failure-prone external operation, so it must not add an error banner, network error, or fallback persistence behavior.

- Empty search: valid; response equivalent is the normal render showing all rows admitted by the selected status filter.
- No matches: valid; render zero `<Todo>` rows and a `0 tasks remaining` heading rather than an error.
- Unexpected `filter` value: impossible through the rendered controls; retain the existing `FILTER_MAP[filter]` invariant and do not silently introduce a fallback contract in this feature.
- Non-string task titles: outside the established data model; task names remain strings. Do not add runtime coercion that changes matching semantics.

No HTTP status or JSON message body applies because no endpoint exists.

## 8. Testing strategy

Use user-level Vitest/React Testing Library tests. Each test starts with a deterministic task fixture containing mixed case, active and completed entries, and task actions.

Required cases:
1. Render `App` and verify the search input is found by the accessible label and has `data-testid="acn-todo-search"` (AC-2).
2. Type a differently-cased substring and immediately assert only matching title rows remain (AC-1, AC-2).
3. Apply a non-empty query, clear it with the user-event clear action, and assert every task for the current status is restored (AC-3).
4. From All, assert search matches across both completed and active tasks (AC-4).
5. Select Active then search; assert only matching active tasks are rendered (AC-5).
6. Select Completed then search; assert only matching completed tasks are rendered (AC-6).
7. Enter a query and switch among All, Active, and Completed; assert the query input value remains and every resulting row satisfies both criteria (AC-7).
8. Search for an absent substring while tasks exist; assert zero todo rows and the heading reads `0 tasks remaining` (AC-8).
9. With a query and status filter active, add a non-matching task, verify it remains hidden, and add a matching task, verify it is shown (AC-9).
10. Edit a visible matching task to a non-matching title and verify it disappears, then clear the search to verify the changed task remains in task state (AC-9).
11. Toggle a matching active task to completed while Active is selected and verify it disappears; switch to Completed and verify it reappears under the retained query. Reverse the toggle and verify the combined filters continue to apply (AC-9).
12. Delete a visible task and verify the row is removed without resetting the search query or selected status (AC-9).
13. Render out-of-order mixed-case fixture tasks and assert visible row order is A-Z case-insensitively; repeat after add and rename operations to protect the project ordering rule.
14. Assert existing Add, Edit, Delete, completion checkbox, and All/Active/Completed controls remain reachable by their accessible roles/names (AC-9).

A Tester must verify these cases in `src/App.test.jsx`. Runtime probing is not applicable because the run snapshot does not enable Runtime check, and the behavior is entirely local to the React UI.

## 9. Environment variables

None.

| Name | Description | Default |
|---|---|---|
| — | No environment configuration is required. | — |

## 10. Risks and mitigations

- **Search and status logic drift:** Recompute one derived list from both state values rather than mutating or separately caching filtered tasks; cover every status combination with tests.
- **Task actions appear broken under filters:** Mutations continue to update the canonical `tasks` array; tests explicitly exercise add, edit, toggle, untoggle, and delete while search/status filters are active.
- **Locale ordering surprises:** Use case-insensitive `localeCompare` with `{ sensitivity: "base" }` for display ordering and fixture tests with mixed capitalization. Search matching uses normalized lowercase substring comparison exactly as required.
- **Accessibility regression:** Use a visible associated label, native `input`, keyboard-accessible interaction, and preserve focus styles; test by accessible label/role.
- **Dependency cost:** All added packages are development-only and limited to testing; no production bundle dependency is introduced.
- **No declared build/lint verification:** Dependencies are not installed in this run, so implementation agents/pipeline should run the configured test command and existing lint/build scripts when dependencies are available; report non-execution if tooling remains unavailable.

## 11. Guidelines consulted

- `github-project-guidelines` — `UI_GUIDELINES.md` (project rule): Task Ordering — the derived result remains case-insensitive alphabetical and tests cover creation/rename ordering.
- `github-project-guidelines` — `UI_GUIDELINES.md` (project rule): Consistent Visual Identity — search uses existing component spacing/input styles and preserves the visible focus state; it introduces no conflicting button style.
- `github-project-guidelines` — `UI_GUIDELINES.md` (project rule): Keyboard Accessibility — the input has an associated visible label and remains natively keyboard accessible.
- `github-project-guidelines` — `UI_GUIDELINES.md` (project rule): Stable Test Identifiers — the new interactive search control uses `data-testid="acn-todo-search"` and tests verify it.
- `github-project-guidelines` — `UI_GUIDELINES.md` (project rule): Testing Conventions — the feature gets automated interaction and ordering coverage.
- `github-project-guidelines` — `UI_GUIDELINES.md` (project rule): Development Guidelines — implementation reuses the component/CSS architecture, avoids production dependencies, and preserves existing functionality.
- `github-project-guidelines` — `UI_GUIDELINES.md`, Task Creation validation rules (not applicable): search does not create or edit task titles and therefore does not add task-title validation behavior.
- Internal knowledge-base searches: no relevant documents were found for `todo search input live filtering UI accessibility visible labels keyboard focus case insensitive testing` or `React frontend controls task list filtering validation wording error messages regression testing`.
- External project guideline repository search for search/test-ID-specific supplementary material: no additional results were found; the named primary `UI_GUIDELINES.md` was read directly.

## 11. Out of scope

- Searching descriptions or metadata; only `task.name` is searched.
- Fuzzy search, tokenization, regex syntax, saved searches, highlighting, debounce, or search indexing.
- Backend, persistence, URL query-string synchronization, or server-side filtering.
- Redesign of task creation, editing, deletion, completion, or status-filter controls.
- New task validation behavior, despite unrelated validation notes in project guidelines.
- New dependencies for production runtime behavior.
