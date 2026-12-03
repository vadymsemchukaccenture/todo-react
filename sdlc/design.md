# Technical design: Show active and completed task totals across all filters

## 1. Overview
Add a visible summary such as `2 active · 1/3 completed` near the existing “tasks remaining” heading. The summary describes all tasks; the heading continues to describe the currently visible list, including its existing singular and plural wording.

## 2. Architecture changes
This is a render-only change in the React component that owns the `tasks` state. Derive the three counts on each render from that state, independently of the filtered list. Do not add a component, dependency, state variable, effect, or memoization. Existing task mutations and filter controls remain unchanged.

## 3. Files to create or modify

| File | Action | Purpose |
| --- | --- | --- |

No file could be verified against source in this run. Four focused code searches failed because the code index was built without a recorded embedder identity and requires a resync; recall returned no decisions. No source was read because the index returned no source paths. The implementation and test locations below come from the supplied intent and snapshot, not from source inspection, so the verified deliverables manifest is empty.

### 3b. Candidates to confirm
- `src/App.jsx` — Search for `tasks remaining`, `task remaining`, and `aria-labelledby`; if the heading wording is assembled dynamically, search for `remaining`. Confirm where the heading count, full task state, and Completed filter predicate are defined. Apply the render-only change in section 4 where those patterns match.
- `src/App.test.jsx` — Search for `tasks remaining` and `render(<App`; if the render is wrapped in a helper, search for `initialTasks` and `completed:`. Confirm the fixture and interaction-test setup, then extend the suite for AC-1 through AC-4 as specified in section 8.

## 4. Implementation plan
1. In `App`, derive `totalCount` from `tasks.length`. Count completed tasks from the unfiltered `tasks` array, using the same completion check as the existing Completed filter. Derive `activeCount` as `totalCount - completedCount`. Do not use the rendered list, visible count, or selected filter as an input.
2. Render a plain paragraph immediately after the existing remaining-count heading and before its associated list, as a sibling of both. Render the exact text `<active> active · <completed>/<total> completed`, with a single space on either side of `·` and no spaces around `/`. Use inherited typography and existing spacing conventions; introduce no CSS, heading, or live region for this summary.
3. Leave the existing heading element, text expression, ID, and focus/ref handling unchanged. Preserve the list’s current label association, filtering, and styling. Do not attach the summary to the heading or list label, and do not change add, toggle, delete, or edit handlers to maintain counts.
4. Extend the existing interaction suite with the render, filter, mutation, and rename cases in section 8. Use deterministic initial data rather than relying on production seed names.

## 5. Data model changes
None. Use the existing completion status on each task in memory. An empty array yields `0 active · 0/0 completed`; the fraction displays counts and does not perform division. For every render, active plus completed equals total.

## 6. API design
Not applicable. No endpoints, client requests, routing, request or response contracts, or authentication changes.

## 7. Error handling
No new error paths: the summary reads the same task array the existing render uses. Existing task validation and error behavior are unchanged. No HTTP status or message body applies.

## 8. Testing strategy
Use the existing Vitest and Testing Library conventions once verified. Start each acceptance scenario independently on All with two active tasks and one completed task. Assert the exact summary separately from the heading. Locate the heading by semantic role and name, and interact with filter, checkbox, and action controls by their accessible names using the suite's existing interaction helpers.

| Criterion | Scenario and assertions |
| --- | --- |
| AC-1 | On initial render, assert summary `2 active · 1/3 completed` and heading `3 tasks remaining`. |
| AC-2 | Click Active, then Completed, then All without mutating tasks. After each switch assert the same summary and, respectively, headings `2 tasks remaining`, `1 task remaining`, and `3 tasks remaining`. |
| AC-3 | Stay on All; add a uniquely named task via the form, check that task, then use its own Delete button. After each action assert, respectively, `3 active · 1/4 completed`, `2 active · 2/4 completed`, and `2 active · 1/3 completed`. Scope interactions to the new task so another row cannot satisfy the test. |
| AC-4 | Rename the initially completed task via Edit and Save, without toggling its checkbox. Assert the new name is visible, the task remains checked under its new name, and the summary is still `2 active · 1/3 completed`. |
| AC-5 | From `app/`, run `npm test`, `npm run lint`, and `npm run build` in an environment with dependencies installed and require all three to pass. The commands have not been verified: the snapshot declares no setup, dependencies are not installed, and no test command or build/lint gate is configured in the pipeline. |

Runtime HTTP probes do not apply: the snapshot does not enable them and no network surfaces change.

## 9. Environment variables
None added or changed.

## 10. Risks and mitigations
- Using the filtered list would make global counts change when the user changes views. Derive all summary counts from the full state and assert the unchanged summary across the full filter cycle.
- Putting the summary inside the heading could change its accessible name or what is announced on focus. Use a separate paragraph and assert the existing heading by its role and exact name.
- Separate counter state could drift after deletion, toggling, or renaming. Derive counts from the same existing completion check on every render and cover those interactions.
- Source and script details could not be verified against the failed index. Confirm the exact code patterns in section 3b before editing; do not broaden the change to CSS or tooling based on this design.

## 11. Guidelines consulted
None found. Queries run without a domain filter:
- `UI guidelines for task count summaries, typography spacing, wording, empty states, accessibility and screen reader live announcements`
- `Frontend React conventions for derived state, filter-independent counts and interaction regression tests with Vitest and Testing Library`

## 11. Out of scope
Redefining the remaining heading, changing filter or focus behavior, changing persistence or task actions, adding styles or dependencies, introducing network calls, and reconfiguring project tooling.
