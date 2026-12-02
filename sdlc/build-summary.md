# Build summary: TodoMatic completion status

## Summary

TodoMatic now displays a live completion summary beside the task-list heading. Counts are derived from all tasks on each render, independent of the selected filter. The summary wraps above the list when space is limited and uses a separate, non-focusable status region. The existing filtered heading, list labeling, and deletion-focus logic remain unchanged.

## Files changed

| File | Action | Description |
| --- | --- | --- |
| `app/src/App.jsx` | Modify | Derive global task counts and render a persistent status paragraph next to the existing heading. |
| `app/src/index.css` | Modify | Align the heading and status on their baselines, allow wrapping, and preserve heading spacing inside the new wrapper. |
| `sdlc/build-summary.md` | Create | Record implementation and verification results. |

## Unplanned file changes

None.

## New dependencies added

None.

## New environment variables required

None.

## Assumptions made

- The existing boolean `completed` flag is the source of truth. The summary uses singular `task` only when the total is one.
- The design's browser smoke-test file is reserved for the Tester agent and was not created in this pass.
- Applied `UI_GUIDELINES.md` §§4–7: inherited styling, preserved accessible navigation and labeling, used the `acn-` test identifier, and reused existing state without adding dependencies. Ordering and validation are unchanged.
- Semantic code search was blocked by an index/embedder mismatch, project memory returned no matches, and restricted search found no applicable documents. The implementation was based on the checked-out source and the project UI guidelines.

## Verification

- Passed targeted dependency-free checks on the two changed source files: summary count and wording, filter and markup contracts, preservation of the deletion-focus effect, and wrapping CSS. `git diff --check` passed for both files.
- `npm run lint` could not run because ESLint was not installed. `npm run build` could not run because Vite was not installed.
- Browser interaction, responsive placement, actual focus movement, and screen-reader announcements were not verified. The targeted checks were not a substitute for browser testing.
