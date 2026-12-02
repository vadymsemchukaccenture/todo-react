# Code review

## Verdict
APPROVED

## Summary
Reviewed src/components/Todo.jsx and src/App.jsx against design sections 2, 4, 6, 7 and acceptance criteria AC-1 to AC-6. Edit pre-populates the draft from props.name and clears validation. Save trims the draft, rejects empty input without calling editTask, keeps the editor open with focus on the input, and otherwise calls editTask(props.id, trimmedTitle). Cancel is type=button, never calls editTask, and discards the draft. Focus moves to the input on entering edit mode and to the Edit button on the true to false transition, using the existing usePrevious pattern. App.editTask uses a functional immutable map matching task.id === id and preserves all other fields and tasks. Build summary lists only the two planned files plus its own artefact, so there are no unplanned changes. Lint and tests were not run and runtime was SKIPPED. This is a static review only.

## Findings
| Severity | File | Line / area | Issue | Suggested fix |
| --- | --- | --- | --- | --- |
| minor | src/components/Todo.jsx | validation paragraph (aria-live) | The aria-live container is mounted together with its message. Some screen readers do not announce live regions inserted with content, so the validation message may not be announced reliably. | Keep an always-rendered live region container and put the message text inside it. |
| nit | src/components/Todo.jsx | edit input id | The edit input reuses props.id, which is also the checkbox id in the view template. The two are never rendered together, so there is no duplicate id in the DOM. | None required. |
| nit | src/App.jsx | toggleTaskCompleted, deleteTask | These still use the closure tasks value while editTask uses the functional updater. This is pre-existing and out of scope. | Optional: align later. |

## Checklist
- [x] Implementation matches the design exactly
- [x] All endpoints, parameters, and response shapes are correct (no endpoints in scope)
- [x] All error cases are handled as specified in design section 7
- [x] No silent failures or swallowed exceptions
- [x] All inputs are validated before use (draft trimmed and checked for emptiness)
- [x] Passwords/secrets are never logged or returned in responses (not applicable)
- [x] Authentication/authorization enforced where required (not applicable)
- [x] No string-interpolated database queries (not applicable)
- [x] No sensitive data in error messages
- [ ] Lint/prettier passes: NOT VERIFIED (dependencies not installed)
- [x] Functions are small and single-purpose
- [x] No dead code or unnecessary complexity
- [x] Type annotations present (JavaScript project, not applicable)
- [x] New team member could understand this in 6 months
- [x] Magic numbers/strings extracted (validation text is a single constant-like string)
- [x] Error messages are clear and actionable
- [x] Coder only modified files listed in the design scope
- [x] No undocumented out-of-scope changes
- [x] Regression risk areas identified

## Regression risk areas
- src/components/Todo.jsx focus effect (usePrevious): verify Edit focus restoration on Save and Cancel, and that no focus jump occurs on mount or on checkbox toggle.
- src/components/Todo.jsx: verify checkbox toggle and Delete still work while the row is in view mode.
- src/App.jsx editTask: verify completed flag and other tasks are unchanged after a save, and that the active filter still applies.
- src/App.jsx taskList keys and filter: verify the edited task remains visible under the Active and Completed filters.
- Edge case: whitespace-only draft keeps focus in the input and does not call editTask.

APPROVED