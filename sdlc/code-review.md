# Code review

## Verdict
APPROVED

## Summary
The only changed file is app/src/App.jsx, which is the design's candidate file. It derives totalCount from tasks.length and completedCount from the unfiltered tasks array using FILTER_MAP.Completed, the same predicate as the Completed filter. activeCount is totalCount - completedCount. A plain <p> is rendered between the h2 heading and the ul. Its text is `{activeCount} active · {completedCount}/{totalCount} completed`, which gives the required `2 active · 1/3 completed` format. The heading, its id, the ref/focus effect and the list label association are untouched. No state, effect, memo, dependency, CSS or component was added. Runtime check was SKIPPED, so nothing was verified at runtime. lint, test and build could not be run because dependencies are missing, so AC-5 is unverified. There are no new client-side calls. The memory/architecture-decisions.md file does not exist in the repo, so no architectural decisions could be checked. The design lists no guidelines.

## Findings
No findings.

## Checklist
- [x] Implementation matches the design exactly
- [x] All endpoints, parameters, and response shapes are correct (not applicable, render-only change)
- [x] All error cases are handled as specified in design section 7 (no new error paths)
- [x] No silent failures or swallowed exceptions
- [x] All inputs are validated before use (no new inputs)
- [x] Passwords/secrets are never logged or returned
- [x] Authentication/authorization (not applicable)
- [x] No string-interpolated database queries
- [x] No sensitive data in error messages
- [x] Code matches the existing style
- [x] Functions are small and single-purpose
- [x] No dead code or unnecessary complexity
- [x] Type annotations (not applicable, plain JS)
- [x] Understandable by a new team member
- [x] No new magic numbers
- [x] Error messages (not applicable)
- [x] Coder only modified files listed in the design's scope
- [x] No out-of-scope changes
- [x] Regression risk areas identified
- [x] No undocumented out-of-scope changes

## Regression risk areas
- app/src/App.jsx: the summary must update after add, toggle, delete and edit-name actions (AC-3, AC-4).
- app/src/App.jsx: the summary must stay constant across the All, Active and Completed filters while the heading changes (AC-2).
- app/src/App.jsx: the heading text, singular/plural wording and focus-on-delete behaviour must be unchanged.
- app/src/App.test.jsx: existing tests that match text such as "tasks remaining" or use a broad getByText must not collide with the new paragraph.
- Tester: use deterministic fixtures with 2 active and 1 completed task, and run lint, test and build once dependencies are installed (AC-5).
