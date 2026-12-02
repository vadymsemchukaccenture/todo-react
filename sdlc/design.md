# Technical design: Show completed and total task counts in TodoMatic

## 1. Overview

Show a visible summary such as `2 of 5 tasks completed` beside the existing task-list heading and above the list. The summary reflects all tasks, even when a filter hides some or all of them. It updates in the same render as task changes, without a reload.

## 2. Architecture changes

Keep `App` as the owner of the existing `tasks` state. Derive the summary directly in its render; do not add state, effects, memoization, context, props to children, or a new component. Continue to use the existing filtered list for rendering task rows and for any existing heading logic. The pinned snapshot at `5318efde9e` identifies the entry files and the intent specifies the existing state, heading, list labeling, and deletion focus contracts. Local code search failed because of an index/embedder mismatch, GitHub code search did not surface files, and project memory had no matches. Exact current selectors, ref names, and scripts were not verified; preserve them as found in the checkout.

## 3. Files to create or modify

| File | Action | Purpose |
| --- | --- | --- |
| `src/App.jsx` | MODIFY | Derive the global counts and render a separate status paragraph next to the unchanged heading. |
| `src/index.css` | MODIFY | Position the summary beside the heading at available widths and wrap it above the list when needed. |
| `tests/task-progress.browser.js` | CREATE | Add a dependency-free browser smoke test with automated assertions for AC-1 through AC-7 and heading/list/focus regressions. |

## 4. Implementation plan

1. In `src/App.jsx`, calculate `totalCount` as `tasks.length` and `completedCount` with a single reduction over `tasks`, adding one for each task whose existing `completed` flag is `true`. Compute both on every render, independently of the selected filter. Do not change any task mutation handler or the existing filtered-list computation.
2. Add a `div` with class `task-list-header` immediately before the existing list. Place the existing heading inside it as the first child, keeping the heading's element, content, ID, classes, tab index, and ref intact. Render a sibling `p` with class `task-progress`, `role="status"`, and `data-testid="acn-task-progress"`. Its text is `<completedCount> of <totalCount> <noun> completed`, where `<noun>` is `task` only if `totalCount === 1` and `tasks` otherwise. Always render the paragraph, including when total is zero or the current filter matches nothing. Do not key, remount, or focus it when the values change. Use the status role's implicit polite announcement; do not add a competing live region or use an alert.
3. Leave the list immediately after the wrapper, preserving the existing `aria-labelledby` reference to the heading, list markup, filters, and after-deletion focus logic. Do not use the status as the list's label or replace the heading with the summary.
4. In `src/index.css`, make `.task-list-header` a wrapping flex row with baseline alignment and a `1rem` column gap. Set `.task-progress` margins to zero and inherit the app's typography and color; allow text to wrap normally. Do not change global heading, list, or button styles. At narrow widths the summary may move below the heading but remains above the list.

## 5. Data model changes

None. Use existing task objects and their boolean completion flag. Both counts are transient render values; nothing is persisted or migrated.

## 6. API design

Not applicable. No endpoints, client requests, server routing, authentication, or request/response contracts change. The browser renders the summary from local state.

## 7. Error handling

No new user-visible error or HTTP response. Existing form and task behavior are unchanged. An empty `tasks` array displays `0 of 0 tasks completed`; a filter with no matches does not zero the global counts.

## 8. Testing strategy

Create a standalone browser-console smoke test in `tests/task-progress.browser.js`. Put run instructions at the top: open a fresh development page, select All, and paste the file into the browser console; the script mutates only that page's in-memory tasks. Use an async function, throw an error identifying the criterion and actual result on mismatch, and log success only after every assertion passes. No runner, package script, or dependency changes. Locate the summary by `[data-testid="acn-task-progress"]`, assert it has `role="status"`, and locate the list and its existing heading via the list's `aria-labelledby` relationship. Locate mutation buttons and task controls from the existing rendered DOM; scope row actions to the row for the named fixture. For React-controlled inputs, set the value through the native input value setter and dispatch a bubbling `input` event before activating the existing submit/save button. Wait for each rendered change (and the post-deletion effect) with bounded polling before asserting.

Prepare a clean fixture through the UI: select All, remove any starter tasks, add five uniquely named tasks, and complete the first two. Check summary text and rows without reloading. Reset between cases as needed, or run the sequence below with the stated restorations:

| Criterion | Action and expected result |
| --- | --- |
| AC-1 | With the five-task fixture rendered, assert `2 of 5 tasks completed`, a visible status sibling of the heading above the list, and a valid heading reference from the list. For a first-mount check, if the stock seed is not five tasks with two complete, use an uncommitted local seed for that manual check and discard it afterward. |
| AC-2 | Add a sixth task and assert `2 of 6 tasks completed` without a reload. Remove that extra active task to restore the baseline. |
| AC-3 | Toggle a known active task on and off; assert `3 of 5 tasks completed`, then `2 of 5 tasks completed`. |
| AC-5 | Select Active, Completed, then All; assert the matching sets of task names (three active, two complete, five total) and `2 of 5 tasks completed` after each switch. |
| AC-7 | Rename a known active task to a unique name. Assert the new name is visible, the old one is absent, and the summary is still `2 of 5 tasks completed`. |
| AC-4 | Under All, delete a completed task and then an active task. Assert `1 of 4 tasks completed` and `1 of 3 tasks completed` respectively; after each deletion, assert `document.activeElement` is the heading referenced by the list. |
| AC-6 | Delete the remaining active rows. Optionally select Active now to confirm the visible list is empty while the status still reports `1 of 1 task completed`. Return to All, delete the final completed row, and assert there are no task rows and `0 of 0 tasks completed` is visible. |

Manually check side-by-side placement at desktop width and wrapping above the list at narrow width; keyboard-focus a delete button and verify the heading receives focus after activation. With a screen reader, check that a count change is announced politely without moving focus and that the list is still named by its heading. When dependencies and tooling are available, run the existing lint and build scripts from `app/` using the package manager and script names declared by the checkout. Lint, build, and browser behavior could not be verified in this design run: dependencies are not installed and the snapshot declares no setup, test command, or build/lint gate. No HTTP runtime probe is needed; no runtime check was enabled, and these behaviors are browser-local.

## 9. Environment variables

None. No new configuration or defaults.

## 10. Risks and mitigations

- **Counts accidentally track filtered rows:** derive both from `tasks` and verify mixed and empty filtered views.
- **A heading layout change breaks semantics or focus:** introduce only an external wrapper and sibling; preserve the heading attributes, list label relationship, and focus effect, and assert their behavior after deletion.
- **Status text crowds the heading or interrupts navigation:** allow wrapping, keep the status non-focusable and separate from the heading, and verify narrow layout and polite announcements manually.
- **Checkout-specific selectors or scripts differ from expectations:** use the actual form and row markup in the browser test and the scripts declared in the checkout; no new API or framework assumptions are required.

## 11. Guidelines consulted

- Restricted knowledge base: None found. Queries: `TodoMatic inline task completion count summary placement wording React derived state styling UI conventions`; `Accessible dynamic status text live regions list heading focus preservation after deletion and browser interaction regression testing`.
- GitHub Project Guidelines, `UI_GUIDELINES.md`, §4 (project rule): inherit the existing visual style; new button and color rules are not applicable because this feature adds no controls or colors.
- GitHub Project Guidelines, `UI_GUIDELINES.md`, §5 (project rule): preserve keyboard navigation, control names, and visible focus; expose changing text through a non-interactive status without moving focus.
- GitHub Project Guidelines, `UI_GUIDELINES.md`, §6 (project rule): include automated browser assertions and verify the feature element's `acn-` test identifier. No new interactive element needs a test identifier; sorting and validation tests do not apply to this change.
- GitHub Project Guidelines, `UI_GUIDELINES.md`, §7 (project rule): reuse the existing application component and state, preserve behavior, and add no dependencies.
- GitHub Project Guidelines, `UI_GUIDELINES.md`, §§2–3 (project rules, not applicable): ordering and input validation are unrelated to the requested count; do not change them. Repository source and local guidance could not be confirmed through code search; do not retrofit external conventions into unrelated functionality.

## 11. Out of scope

Progress bars, percentages, persistence, task ordering or validation changes, new controls, changes to filters or heading text, and a new test framework or CI gate.
