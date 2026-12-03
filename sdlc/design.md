# Technical design: Show completed and total task counts in TodoMatic

## 1. Overview
Show a text summary such as `2 of 5 tasks completed` beside the task-list heading in reading order, above the list. The summary describes all tasks and updates without a reload. This design targets base commit `5318efde9e7c33403f067dac9c98f05d1123d7ee`.

## 2. Architecture changes
This is a React render-only change. The full `tasks` state remains the single source of truth. Derive the total and completed counts separately from the filtered list; leave existing list rendering and mutation flows in place. No new components, dependencies, effects, or persistence are needed.

## 3. Files to create or modify
| File | Action | Purpose |
| --- | --- | --- |
| None verified | — | Code search failed with an index/embedder mismatch, so no source content was returned and no source file could be verified under the evidence rule. The intent identifies the candidate below. |

### 3b. Candidates to confirm
- `src/App.jsx` — search for the literal patterns `aria-labelledby`, `tasks.filter(`, and `.completed`. Confirm that this component owns the full `tasks` array and renders the list and its referenced heading. Use the `aria-labelledby` value to locate the heading and confirm its deletion-focus ref. Once confirmed, implement the count and summary here only. The literal filter expression is a navigation aid, not a requirement to use that expression or change filtering.

No new test file is proposed; the acceptance scenarios below are executable browser checks. Repository docs, scripts, and exact markup could not be inspected because search returned no files; the preloaded snapshot and intent are the basis for this design.

## 4. Implementation plan
1. In `src/App.jsx`, after obtaining the full `tasks` array and before rendering JSX, derive `totalCount` from `tasks.length` and `completedCount` from `tasks.filter((task) => task.completed).length`. Use local constants, not state, effects, memoization, or the filtered list. Cost is one additional linear pass per render.
2. Insert a plain `<p>` as the immediate sibling after the existing task-list heading and before the list in DOM order. Use the same surrounding container and existing typography, with no new CSS or forced horizontal layout. Render `{completedCount} of {totalCount} tasks completed`, using the fixed wording `tasks completed` at every count. Render it unconditionally, including when there are no tasks or when a filter matches none.
3. Keep the heading node, text, ID, ref, and focusability unchanged, and leave the list’s `aria-labelledby` pointed only at the existing heading. The paragraph is readable in normal document order; do not make it focusable or add a new live region. Do not change the deletion focus logic, list filters, or add, toggle, rename, and delete handlers. Existing state updates trigger the render that recomputes the summary.

## 5. Data model changes
None. The design assumes the existing task entries have a boolean `completed` flag, as implied by the intent; confirm its usage in the candidate file. Both counts are transient render values.

## 6. API design
Not applicable. No endpoints, requests, responses, authentication, routing, or client network calls change. Runtime checks are not enabled in the snapshot; HTTP probes would not exercise browser-local React state or focus.

## 7. Error handling
No new HTTP statuses, response bodies, validation, or error paths. An empty array is valid and displays `0 of 0 tasks completed`. Preserve existing handling of task input and mutations.

## 8. Testing strategy
From `app/`, run the existing lint and build scripts once dependencies are available (expected invocations: `yarn lint` and `yarn build`; script names and outputs were not verified). No setup, test command, or build/lint gate was declared in the snapshot. No lint, build, or browser checks were run in this design phase; verification was not possible with the provided setup. Do not add a runner or dependencies for this feature.

Run the browser checks against the app. For AC-1, use normal controls to establish five tasks (two completed, three active), select All, and check the resulting render without reloading. Re-establish that baseline independently for AC-2–AC-5 and AC-7. Add uniquely named tasks or remove extras and adjust checkboxes as needed; do not change production seed data. For AC-6, use the separate one-task setup below.

| Criterion | Browser action and expected result |
| --- | --- |
| AC-1 | With the baseline displayed, verify `2 of 5 tasks completed` is visible immediately after the heading and before the list. Verify the list is still labelled by the original heading, not the summary. |
| AC-2 | Add one task through the form. It appears active and the summary becomes `2 of 6 tasks completed` without a reload. |
| AC-3 | Toggle one active task to completed, then back. Assert `3 of 5 tasks completed`, then `2 of 5 tasks completed`. |
| AC-4 | Under All, delete a completed task, then an active task. Assert `1 of 4 tasks completed`, then `1 of 3 tasks completed`. After each deletion, check that `document.activeElement` is the heading referenced by the list’s `aria-labelledby`. |
| AC-5 | Switch All → Active → Completed → All. Assert five, three, two, then five visible tasks, with the appropriate completion states; assert `2 of 5 tasks completed` at each step. As an edge check, select Completed with a nonempty all-active task set: the list is empty, but the summary still reports the full total. |
| AC-6 | Under All, leave only one completed task. Delete it and assert an empty list and a visible `0 of 0 tasks completed`. |
| AC-7 | Edit a task name and save. Assert the new name appears, the old name is gone, and the summary still reads `2 of 5 tasks completed`. |

## 9. Environment variables
None added or changed.

## 10. Risks and mitigations
- Using the filtered array would make progress change when filters change. Derive both counts directly from `tasks`; check AC-5.
- Moving or replacing the heading can break the accessible list name or deletion focus. Insert a separate sibling without changing the existing heading or focus wiring; check AC-1 and AC-4.
- Conditional rendering on task count can hide the empty state. Render the summary unconditionally; check AC-6.
- The source index was unavailable and project memory had no matches. Confirm the candidate against the checked-out source before editing; do not broaden the change to styles or scripts without evidence.

## 11. Guidelines consulted
None found. The unrestricted-domain knowledge base queries were:
- `UI guidelines for text task progress counts beside list headings, responsive layout, wording and singular/plural count formatting`
- `Accessibility and testing guidelines for dynamic summary text, live regions, preserving heading focus and list labeling after deleting items, and verifying client-side state changes`

## 11. Out of scope
Progress bars, percentages, new storage, changes to filters or the existing heading and focus behavior, and changes to build or test tooling.
