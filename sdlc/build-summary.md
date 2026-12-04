# Build summary: Task completion counts

## Summary

TodoMatic now displays a completion summary beside the existing heading and above the list. The summary is derived from the full task state on each render, so task mutations update it without a reload and changing filters does not affect the counts. It handles singular and empty totals. The heading text logic, accessible list label, and deletion focus code are unchanged.

## Files changed

| File | Action | Description |
| --- | --- | --- |
| `app/src/App.jsx` | Modify | Derive total and completed counts and render the summary as a non-focusable sibling of the heading in a wrapping row. |
| `sdlc/build-summary.md` | Create | Record implementation and verification results. |

## Files not changed

None. The only source candidate, `app/src/App.jsx`, was confirmed by direct text search.

## Unplanned file changes

None.

## New dependencies added

None.

## New environment variables required

None.

## Assumptions made

Direct source inspection confirmed that `tasks` is the full collection, `completed` is the existing completion flag, and `list-heading` is the list label and deletion focus target. The wrapping layout is scoped to the new row so no stylesheet changes are needed. No applicable company guidelines were returned.

## Verification

- Semantic code search was blocked by an index embedder mismatch; direct source searches confirmed the implementation anchors.
- `git diff --check -- src/App.jsx` passed. The diff was limited to deriving and rendering the summary.
- A targeted Node smoke check of the count and text logic extracted from `App.jsx` passed for baseline, add, toggle, delete, filter independence, singular and empty totals, and rename scenarios. It did not render React or exercise user interactions.
- `npm run lint` and `npm run build` were attempted but could not start because `eslint` and `vite` were unavailable in this checkout.
- Browser checks were not run. Live interaction, deletion focus, accessible labeling, and narrow-screen wrapping remain to be verified in a provisioned checkout.
