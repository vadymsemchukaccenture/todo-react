# Build summary

## Summary
TodoMatic now displays a completed/total task count immediately below the existing task-list heading and above the list. Both counts are derived from the full task state on each render, so filters do not affect them and the summary remains visible when the list is empty. The list label and deletion focus wiring were left unchanged.

## Files changed
| File | Action | Description |
| --- | --- | --- |
| `app/src/App.jsx` | Modify | Derive the counts from `tasks` and render the summary as a paragraph between the heading and list. |

## Files not changed
None. The design's only candidate was confirmed by direct source search.

## Unplanned file changes
None.

## New dependencies added
None.

## New environment variables required
None.

## Assumptions made
None beyond the design. Direct source search confirmed that `App.jsx` owns the full task state and uses the `completed` flag. Semantic code search was blocked by an index mismatch; no project memory matches or applicable company guidelines were returned.

## Verification
- `yarn lint` was attempted from `app/` but could not start because Yarn was unavailable.
- `git diff --check -- src/App.jsx` and targeted static assertions passed. The assertions covered the count sources, existing filter wiring, summary placement, list label, and deletion focus wiring.
- No test runner was configured, so no targeted runtime test suite was run. Build and browser acceptance checks were not run; interactive behavior and focus remain unverified in a browser.
