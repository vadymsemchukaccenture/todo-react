# Clarification needed: Clear all completed todos in one action

## Summary
The intent requires the resulting list to persist through an existing storage mechanism, but the indexed application currently keeps todos only in component state initialized from `main.jsx`, so a storage contract cannot be inferred without making a material architecture decision.

## Questions

1. **Persistence mechanism and contract** — Should this feature introduce browser `localStorage` persistence (including choosing a storage key and serialized shape), or is a persistence implementation expected from another branch/change that is not present in the snapshot? The current `App` receives initial `props.tasks` and no code reads from or writes to storage, so the required reload behavior cannot preserve cleared todos as-is.
2. **Initial task source after persistence is added** — On a fresh first visit, should the app continue using the three static tasks from `src/main.jsx` as defaults; on later visits, should stored tasks replace that default list completely? Please confirm the expected behavior for empty stored lists, malformed stored data, and storage access failures.
3. **Remaining count while filtered** — The current heading reports the number of todos in the active display filter (`taskList.length`). AC-4 describes recalculating from retained active todos, which suggests a global count of incomplete todos. Should the heading become a global remaining-active count under all filters (including Completed), or retain its current filter-dependent behavior despite the acceptance-criterion wording?

## Context examined
- `context/run-snapshot.md` and the supplied pre-loaded `intent.md`
- `app/src/App.jsx` (state and count are derived only from component state; no persistence exists)
- `app/src/main.jsx` (static `DATA` initializes the app)
- `app/src/components/Todo.jsx` and `app/src/components/FilterButton.jsx`
- `app/src/index.css`
- `app/package.json`, `app/vite.config.js`, and `app/README.md`
- Restricted-guideline searches returned no relevant documents
