# Build summary

## Summary
Added a task summary that shows active and completed totals across all filters. `App` derives the counts from the full task state on each render using the existing Completed filter predicate. The summary is a plain paragraph between the filter-specific heading and its list; the heading text, focus behavior, and list label association are unchanged.

## Files changed
| File | Action | Description |
| --- | --- | --- |
| `app/src/App.jsx` | Modify | Derive global task counts and display them as `<active> active · <completed>/<total> completed`. |

## Files not changed
- `app/src/App.test.jsx`: Interaction coverage for AC-1 through AC-4 is deferred to the Tester agent, which owns test files.

## Unplanned file changes
None.

## New dependencies added
None.

## New environment variables required
None.

## Assumptions made
The existing Completed filter defines how to interpret completion status. An empty list displays `0 active · 0/0 completed`; the fraction is a pair of counts, not a division.

## Verification
The semantic code index was stale, so source and npm scripts were confirmed through direct text searches. No applicable project guidelines or prior decisions were found. `git diff --check` passed, and the diff was limited to the intended changes in `App.jsx`.

The following commands were attempted from `app/`, but none could start because dependencies were unavailable:

| Command | Result |
| --- | --- |
| `npm run lint` | Exit 127: `eslint` not found |
| `npm test -- src/App.test.jsx` | Exit 127: `vitest` not found |
| `npm run build` | Exit 127: `vite` not found |

AC-5 remains unverified. The full test suite was not run.
