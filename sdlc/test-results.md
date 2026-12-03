# Test results

## Summary
Passed: 14 | Failed: 0 | Skipped: 0 | Duration: 2.86s

Commands from `app/`: `npm test -- --reporter=verbose`, `npm run lint`, and `npm run build` all passed after installing dependencies. Earlier attempts failed because dependencies were missing. The existing suite passed before the new tests were added. AC-5 is covered by these commands.

## Test cases
| Test | Status | New/Updated/Existing | Description |
| --- | --- | --- | --- |
| renders the initial task list and remaining-task counter | PASS | Existing | Initial list and heading |
| creates a task | PASS | Existing | Add task |
| completes a task | PASS | Existing | Toggle task |
| deletes a task | PASS | Existing | Delete task |
| edits a task | PASS | Existing | Edit completed task |
| filters tasks by active and completed status | PASS | Existing | Filtered lists |
| AC-1: shows totals and the All heading on initial render | PASS | New | Initial summary and heading |
| AC-2: retains global totals while switching all filters | PASS | New | Global totals, headings and rows |
| AC-3: updates global totals when the new task is added, completed and deleted | PASS | New | Scoped lifecycle and focus |
| AC-4: editing a completed task preserves its status and totals | PASS | New | Rename preserves completion |
| updates totals in both directions when a task is toggled twice | PASS | New | Both toggle directions |
| shows an empty filtered list without changing global totals | PASS | New | No-match filter |
| shows singular and empty headings when deleting the last completed task | PASS | New | Singular and empty states, focus |
| focuses the heading after deleting completed and active tasks, including the last task | PASS | New | Both deletion types and empty state |

## Regression report
| Existing test | Result | Classification | Notes |
| --- | --- | --- | --- |
| renders the initial task list and remaining-task counter | PASS | PASSING | Untouched |
| creates a task | PASS | PASSING | Untouched |
| completes a task | PASS | PASSING | Untouched |
| deletes a task | PASS | PASSING | Untouched |
| edits a task | PASS | PASSING | Untouched |
| filters tasks by active and completed status | PASS | PASSING | Untouched |

## Coverage areas
Vitest/jsdom interaction coverage includes AC-1–AC-4, global versus filtered counts, add, toggle twice, delete, rename, empty filter and empty list, list accessible name and deletion focus. Build, lint and full suite passed for AC-5. A Vite server on an isolated local port served the application HTML and entry module; this does not verify rendered browser behavior. Independent real-browser interactions and visual layout were not verified.

## Pre-existing failures
None observed; baseline file was unavailable.

## Implementation bugs found
None

## Non-blocking observations
- [note] Browser automation and a browser executable were unavailable; the jsdom tests do not establish actual browser rendering, visual spacing or real-browser focus behavior.
- [note] Initial local server probes hit an unrelated service on port 3000; a subsequent isolated-port probe served the correct Vite HTML and entry module.
