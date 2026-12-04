# Technical design: Show completed and total task counts in TodoMatic

## 1. Overview

Display a summary such as `2 of 5 tasks completed` beside the existing task-list heading and above the list. Count every task, regardless of filter, and update the summary on the next React render after a task change. Keep the summary visible when the list is empty.

## 2. Architecture changes

The summary is a render-time projection of the existing `tasks` state in the app component. The selected filter remains an input to the existing list rendering, not to the summary. No new state, effects, components, dependencies, persistence, or network calls are needed.

## 3. Files to create or modify

| File | Action | Purpose |
| --- | --- | --- |
| — | — | No verified files: every code search failed because the index's recorded embedder identity is missing, and project memory returned no matches. The snapshot lists `src/App.jsx` and the intent targets it, but neither establishes its source contents. |

### 3b. Candidates to confirm

- `src/App.jsx` — exact text patterns to search for: `tasks`, `completed`, `aria-labelledby`, `list-heading`, and `tabIndex`. Confirm the full task state and its completion flag, the existing task-list heading and its label/focus wiring, and where the filtered list is rendered. The intent identifies this as the only intended source change; edit it only after confirming the relevant code. `list-heading` is an expected anchor, not a verified ID; preserve the actual ID if it differs.

## 4. Implementation plan

1. In `src/App.jsx`, confirm that `tasks` is the full task state and that the existing completion predicate checks each task's `completed` flag. Derive `totalCount` from `tasks.length` and `completedCount` by counting the entries for which that flag is true. Compute both during render from `tasks`, not from the filtered list, and do not cache them in state or update them from event handlers.
2. Render one visible text summary with the format `{completedCount} of {totalCount} {taskWord} completed`, using `task` for a total of one and `tasks` otherwise. Keep the summary mounted even when the full or filtered list has no entries; an empty task state reads `0 of 0 tasks completed`.
3. Place the summary in a separate text element next to the existing heading in a shared heading row above the list. Use the existing spacing and typography conventions and allow the two elements to wrap rather than overflow on narrow screens. Do not nest the summary inside the heading or include it in the list's accessible label. Keep the existing heading text logic, heading level, ID, ref, and tab index unchanged; keep the list's labeling attribute pointed at the same heading. The summary is readable in document order and does not receive focus.
4. Leave the existing task mutations, filtering, and deletion focus logic unchanged. The summary updates through React's normal render cycle when a task is added, toggled, or deleted. Changing a filter or editing a name must not change either count.

## 5. Data model changes

None. The summary reads the existing task collection and completion flag; it adds no fields or stored values.

## 6. API design

Not applicable. This is a client-side render change with no new or changed endpoints, client requests, or routing. The snapshot does not enable HTTP runtime probes.

## 7. Error handling

No new error paths, HTTP statuses, or response bodies. An empty collection is a normal state and displays `0 of 0 tasks completed`. Existing form validation and task behavior are unchanged.

## 8. Testing strategy

Use a browser session with All selected and five tasks, exactly two of them completed, for each independent scenario that requires that baseline. Prepare the baseline with existing controls or a local test fixture; do not change production seed data. Compare the displayed summary above the list after each action without reloading. No new test framework or test file is scoped because no existing test harness was verified.

| Criterion | Scenario and expected result |
| --- | --- |
| AC-1 | Render the five-task baseline; verify `2 of 5 tasks completed` is visible beside the heading and above the list. |
| AC-2 | Add a task to the baseline; expect `2 of 6 tasks completed`. |
| AC-3 | Complete one active task; expect `3 of 5 tasks completed`. Mark it active again; expect `2 of 5 tasks completed`. |
| AC-4 | Delete a completed task; expect `1 of 4 tasks completed`. Then delete an active task; expect `1 of 3 tasks completed`. After each deletion verify the active element is the existing heading, not the summary or the row wrapper. |
| AC-5 | Switch from All to Active to Completed and back to All; expect five, three, two, and five appropriate list items respectively, with `2 of 5 tasks completed` throughout. Also confirm that the summary stays visible when a filter matches no tasks. |
| AC-6 | With one completed task remaining, confirm `1 of 1 task completed`; delete it and verify an empty list and a visible `0 of 0 tasks completed`. |
| AC-7 | Edit a task name in the baseline; verify the new name appears and the summary remains `2 of 5 tasks completed`. |

During browser review, verify that the list is still labeled only by the existing heading and that the summary wraps without clipping on a narrow viewport. In a provisioned checkout, run the repository's existing lint and build commands from `app/`. This design run could not verify those commands or the browser scenarios: dependencies are not installed and the snapshot declares no setup, test command, or build/lint gate.

## 9. Environment variables

None added or changed.

## 10. Risks and mitigations

- Counting filtered items makes progress change when the filter changes. Compute from full `tasks` and verify AC-5, including a zero-match filter.
- Putting the summary inside the heading or moving its ref could change the list's accessible name or deletion focus. Render the summary as a sibling and verify the label and focus explicitly.
- Source details are unverified because code search failed. Confirm the anchors in section 3b before editing rather than assuming exact local identifiers or CSS classes.

## 11. Guidelines consulted

None found. The unrestricted knowledge-base queries were:

- `UI guidelines task completion counts progress summary text near a heading layout typography content wording count pluralization and empty states`
- `Accessibility and testing guidelines for dynamic status text live announcements focus after deletion accessible list labeling filters browser interaction verification`

## 11. Out of scope

Percentages, progress bars, changes to filters or heading behavior, dedicated live announcements, persistence, and new dependencies or tooling.
