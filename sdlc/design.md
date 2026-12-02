# Technical design: Show completed task count beside the Todo list

## 1. Overview
Show `2 of 5 tasks completed` beside the existing Todo list heading. The indicator describes all tasks, even when a filter hides some or all of them. It updates immediately as tasks change and stays visible when the list is empty.

## 2. Architecture changes
This is a React presentation change in `src/App.jsx` and `src/index.css`. The existing `tasks` state remains the single source of truth; the filtered `taskList` still controls only the displayed rows. No new component, state, effect, API, or dependency is needed. The semantic code index could not be queried because of an embedder mismatch, and project memory had no matches. This design therefore uses the state, heading, and focus contracts documented in the intent against snapshot `5318efde9e` and does not assume particular IDs, handler names, or seed tasks. Before editing, locate the existing heading, its list association, and the deletion focus wiring in `App.jsx` and preserve them in place within the new layout.

## 3. Files to create or modify

| File | Action | Purpose |
| --- | --- | --- |
| `src/App.jsx` | MODIFY | Derive the counts from `tasks` on each render and place the count beside the existing heading. |
| `src/index.css` | MODIFY | Style the heading and count as a wrapping row without changing the existing heading's focus styling. |
| `tests/completed-task-count.browser.js` | CREATE | Add a dependency-free browser smoke script with automated DOM assertions for AC-1 through AC-7. |

## 4. Implementation plan
1. In `src/App.jsx`, derive `totalTaskCount` from `tasks.length` and `completedTaskCount` by counting entries whose existing `completed` flag is true, using the full `tasks` array (for example, `tasks.filter(task => task.completed).length`). Compute both during render, not in event handlers, an effect, or additional state. Leave the existing filters, row derivation, and mutation handlers untouched.
2. Wrap the existing list heading and its new sibling in a neutral `div` with class `task-list-heading-row`. Preserve the existing heading element, text expression, level, ID, tabindex, and ref; preserve the list's existing `aria-labelledby` reference and deletion focus logic. Keep the wrapper before the list, outside any filtered-row iteration or empty-list conditional.
3. Immediately after the heading, render a plain `span` with class `task-list-completed-count`, `role="status"`, and `data-testid="acn-completed-task-count"`. Use the literal template `{completedTaskCount} of {totalTaskCount} tasks completed`, including `0 of 0 tasks completed` when empty. Keep the span mounted across updates, with no tabindex, and do not add it to the heading or the list's accessible name. The status role gives assistive technology a polite announcement without moving focus.
4. In `src/index.css`, set `.task-list-heading-row` to `display: flex`, `flex-wrap: wrap`, `align-items: baseline`, and `gap: 0.25rem 1rem`. Use the inherited text color and weight for `.task-list-completed-count`; do not apply `white-space: nowrap`. The count sits beside the heading when space allows and wraps below it in reading order on narrow screens. Keep the existing spacing between the heading area and list and retain all heading focus styles. If the heading uses selectors that require it to be a direct child or directly adjacent to the list, update only those selectors for the new wrapper while preserving their effect.

## 5. Data model changes
None. Reuse the existing task completion flag and array length. No persistence or task schema changes.

## 6. API design
Not applicable. The count is computed and rendered locally; there are no new or changed endpoints, client network calls, routing, or authorization. The run snapshot does not enable HTTP runtime probes.

## 7. Error handling
No new error path or HTTP response. Empty task arrays produce `0 of 0 tasks completed`; a filter returning no rows does not alter the total. Existing input validation and error behavior remain unchanged.

## 8. Testing strategy
Add a standalone async browser script that runs from DevTools against an already-running local instance. Include usage instructions at the top of the file: use an isolated disposable session, start the app with its existing project setup, then execute the script in the app tab's console. Do not load scripts or services remotely or add a test runner or dependency. Use the actual DOM and existing user controls for setup and actions, not React internals. Use the native input value setter and bubbling input events for text fields where needed, and activate existing controls via their labels or their buttons scoped to the named row. Poll each expected DOM state with a bounded timeout to allow React commits and deletion focus effects; failures must identify the AC and expected versus actual result.

Select All, remove any initial tasks via the UI, then add five uniquely named tasks (A–E, using a distinct common prefix) and complete A and B. Use exact text checks on `[data-testid="acn-completed-task-count"]`. Keep tests on the same page without reload. Restore the five-task baseline between scenarios through existing controls as described below, or rebuild it before each scenario.

| Criterion | Action and assertions |
| --- | --- |
| AC-1 | Assert the indicator is visible and reads `2 of 5 tasks completed` with five rows under All. Check the indicator shares the heading's wrapper, follows the heading, and is not part of the list's accessible name: the list's existing `aria-labelledby` still resolves to that heading. |
| AC-2 | Add a uniquely named sixth task and assert its row appears and the count reads `2 of 6 tasks completed`. Delete the new task to restore baseline if reusing the fixture. |
| AC-3 | Toggle C complete and verify `3 of 5 tasks completed`; toggle it back and verify `2 of 5 tasks completed`. |
| AC-4 | Under All, delete A, then C. After each deletion assert the named row is absent, the status reads `1 of 4 tasks completed` then `1 of 3 tasks completed`, and `document.activeElement` is the original heading. |
| AC-5 | Switch from All to Active to Completed and back to All. Compare visible row membership (not sort order): A–E, C–E, A–B, then A–E; assert `2 of 5 tasks completed` throughout. |
| AC-6 | In a separate fixture with only one task under All, delete it. Assert the list has no task rows and the indicator still reads `0 of 0 tasks completed`. |
| AC-7 | Edit C and save a unique new name using the existing edit form. Assert the old name is gone, the new one appears, and `2 of 5 tasks completed` is unchanged. |

Also check manually at normal and narrow widths that the count is beside the heading when it fits, wraps without clipping or overlap when it does not, and is not a keyboard tab stop. In a keyboard and screen-reader smoke check, confirm the list still has the same heading association, count changes can be announced politely, and deleting a focused row returns focus to the heading. Verification was not run: dependencies are not installed and the snapshot declares no setup, test command, or build/lint gate. The browser smoke script is planned, not a configured pipeline gate.

## 9. Environment variables
None. No configuration or defaults change.

## 10. Risks and mitigations
- Counting visible rows would make the count change with filters. Derive only from `tasks` and verify all three filter views in AC-5.
- Replacing the heading or placing the count inside it could break deletion focus or change the list name. Keep the same heading/ref/ID wiring and render the count as a sibling; verify both in the browser.
- A wrapper could change heading spacing or cause overflow at narrow widths. Use a wrapping row and check the existing CSS selectors and responsive layout during implementation.
- Seed tasks or DOM details may differ from the intent's example. Build fixtures via the actual UI and identify the existing controls and heading from the checked-out app rather than hard-coding inferred IDs or seed data.

## 11. Guidelines consulted
- GitHub Project Guidelines, `UI_GUIDELINES.md` §4 (project rule): reuse the existing visual style and preserve visible focus; new button styles and color tokens are not applicable to non-interactive text.
- GitHub Project Guidelines, `UI_GUIDELINES.md` §5 (project rule): leave keyboard navigation and accessible names intact; expose the new text as a non-focusable status without changing the heading or form controls.
- GitHub Project Guidelines, `UI_GUIDELINES.md` §6 (project rule): provide automated assertions and verify the main indicator's `acn-` test identifier. No new interactive elements; sorting and validation test requirements are not applied here because neither behavior changes.
- GitHub Project Guidelines, `UI_GUIDELINES.md` §7 (project rule): use existing state and components, preserve all existing interactions, and introduce no dependencies.
- GitHub Project Guidelines, `UI_GUIDELINES.md` §§2–3 (project rules, not applicable to this change): preserve existing sorting and creation behavior as required by the intent; do not add or normalize sorting or validation as part of this feature. Actual baseline conformance could not be independently checked because code search was unavailable; if the checkout differs from the external historical description, preserve the checkout's behavior for this change.
- Restricted knowledge base: None found. Queries: “Todo task list progress count beside heading UI wording layout design responsive accessibility status announcement focus”; “React derived state from full collection filtering UI verification acceptance testing task CRUD regression keyboard focus and naming standards.”

## 11. Out of scope
Progress bars, percentages, persistence changes, sorting or validation changes, redesign of filtering or task rows, new network calls, and new test dependencies or build tooling.
