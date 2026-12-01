# Code review

## Verdict
APPROVED

## Summary
Reviewed src/utils/priority.js, src/App.jsx, src/components/Form.jsx, src/components/Todo.jsx, src/index.css and package.json against the design. The runtime check was SKIPPED, so nothing was verified at runtime; this is noted but not treated as a pass of any routing/wiring question (not that this client-only app has any server routing to verify). The implementation matches the design closely: src/utils/priority.js exports VALID_PRIORITIES, DEFAULT_PRIORITY and a normalizePriority function with exact-case matching and no coercion, as specified. Form.jsx adds a controlled, labelled native select (id `new-todo-priority`, label text `Priority`, options in Low/Medium/High order) initialized to and reset to DEFAULT_PRIORITY after successful submit, calling `addTask(name, normalizePriority(priority))`; empty-name validation/focus behavior is unchanged. App.jsx's addTask stores `normalizePriority(priority)` on new todos, and both toggleTaskCompleted and editTask normalize priority on the touched todo only, leaving other legacy todos untouched, matching design section 5's update rule. Todo.jsx computes `effectivePriority = normalizePriority(props.priority)` without mutating props, renders a `<span className="todo-priority todo-priority--{low|medium|high}">` with the exact text and an aria-label, placed outside interactive controls, and preserves existing edit/cancel/delete/focus handling. index.css adds non-color-dependent compact priority-label styling with border, nowrap, and three background/border palettes, plus a styled, focus-visible select without removing existing outlines; layout wraps via existing flex rules. package.json adds a `test` script (`vitest run`) and vitest/jsdom/@testing-library/* devDependencies without touching existing scripts or dependencies; yarn.lock was reported as updated accordingly (its diff was not independently re-verified byte-for-byte, which is a minor residual risk only insofar as a lockfile mismatch would surface at install/build time, and the build was reported as passing). Design section 11 found no applicable restricted guidelines, and search_restricted() independently confirms no further applicable rule IDs for this client-only feature. No unplanned file changes were reported, and the file set matches the design's file table. Overall the change is correct, narrowly scoped, and consistent with existing code style; only minor/nit items were found and none block approval.

## Findings
| Severity | File | Line / area | Issue | Suggested fix |
|---|---|---|---|---|
| minor | src/components/Todo.jsx | priority `<span>` | `aria-label` is applied to a plain `<span>` with no ARIA role; some screen readers announce the visible text content rather than the aria-label on a generic inline element, making the aria-label partially redundant/unreliable | Either remove the aria-label (visible text already satisfies AC-3/AC-4) or add `role="status"`/`role="text"` if an accessible name override is actually desired |
| nit | src/App.jsx | toggleTaskCompleted / editTask | Both handlers now always materialize `priority: normalizePriority(...)` on the touched todo, matching design section 5 exactly; no issue, flagged only for Tester awareness of the behavior change in state shape | None required |
| nit | package.json | devDependencies | Mixed exact-pin (`vite`, `eslint`) and caret-range (new testing deps) versioning style | Acceptable per design instruction to pick compatible versions; no fix needed |

## Checklist
- [x] Implementation matches the design exactly
- [x] All endpoints, parameters, and response shapes are correct (no network API; component contracts match design section 6)
- [x] All error cases are handled as specified in design section 7
- [x] No silent failures or swallowed exceptions
- [x] All inputs are validated before use (normalizePriority guards all read/write boundaries)
- [x] Passwords/secrets are never logged or returned in responses (not applicable, no secrets in this feature)
- [x] Authentication/authorization is enforced on every protected route or MCP tool (not applicable: client-only app, no protected routes)
- [x] No string-interpolated database queries (not applicable, no database)
- [x] No sensitive data in error messages
- [x] Code matches the existing style (naming, imports, comments) and lint reportedly passes
- [x] Functions are small and single-purpose
- [x] No dead code or unnecessary complexity
- [x] Type annotations are present and correct (plain JS project, no TS annotations expected)
- [x] New team member could understand this in 6 months
- [x] Magic numbers/strings are extracted to named constants (VALID_PRIORITIES, DEFAULT_PRIORITY)
- [x] Error messages are clear and actionable (normalization is silent by design per spec, no error path needed)
- [x] Coder only modified files listed in the design's scope
- [x] Any out-of-scope change is documented under "Unplanned file changes" in build-summary.md (none reported, none found)
- [x] Regression risk areas identified for each out-of-scope or shared-infrastructure file touched
- [x] Undocumented out-of-scope changes flagged as Major findings (none present)

## Regression risk areas
- src/App.jsx: toggleTaskCompleted, editTask, addTask, and the Todo props mapping — verify filtering, focus-on-delete, and priority normalization on update all still work together
- src/components/Todo.jsx: `.c-cb` layout with the new priority span inserted inline, and edit/cancel/save focus management (editFieldRef/editButtonRef)
- src/components/Form.jsx: submit resets of both name and priority state, and existing empty-name validation/focus behavior
- src/index.css: global `#new-todo-priority` and `.label__priority` selectors, and focus-visible styling, for regressions on narrow/mobile widths
- package.json / yarn.lock: new devDependencies and the `test` script, to confirm `yarn install` and `yarn test` run cleanly in the Tester's environment