# Technical design: Improve editing of existing todo titles

## 1. Overview
Complete the existing per-todo title-editing flow in the React `Todo` component. Entering edit mode preloads the current title and focuses the field; Save validates and commits a revised title; Cancel discards the draft; and leaving edit mode returns focus to the Edit button. The feature reuses the current in-memory React state model and existing UI patterns.

## 2. Architecture changes
- Keep task ownership in `App`; continue updating tasks through `editTask(id, newName)`.
- Keep `isEditing` and the draft title local to `Todo`, with the draft copied from `props.name` on each Edit activation.
- Validate `newName.trim()` before calling `editTask`. Save the trimmed title while preserving meaningful internal whitespace.
- Preserve the existing ref/effect focus transitions between the edit field and Edit button.
- Do not introduce persistence, dependencies, routing, or a new UI component/library.

## 3. Files to create or modify
| File | Action | Purpose |
| --- | --- | --- |
| `src/components/Todo.jsx` | MODIFY | Complete title draft initialization, Save validation, Cancel draft discard, and accessible focus handling. |

No test file is listed because the repository has no declared test command or testing dependency; section 8 defines the required verification cases without expanding the feature into test-infrastructure work.

## 4. Implementation plan
1. Retain `isEditing`, `newName`, `editFieldRef`, `editButtonRef`, and the previous-value hook in `src/components/Todo.jsx`.
2. Add `beginEditing()` and wire the native Edit button to it. It must synchronously set `newName` to the current `props.name`, then set `isEditing(true)`.
3. Add `cancelEditing()`. It must restore/reset the local draft from `props.name` (or an empty sentinel) and set `isEditing(false)` without calling `props.editTask`.
4. Update `handleSubmit(event)` to:
   1. call `event.preventDefault()`;
   2. calculate `const trimmedName = newName.trim()`;
   3. if `trimmedName.length === 0`, return immediately with `isEditing` unchanged and without calling `editTask`;
   4. otherwise call `props.editTask(props.id, trimmedName)`, reset the draft, and close edit mode.
5. Keep the edit input controlled by `newName` and `handleChange`; do not bind it directly to `props.name`.
6. Replace the Cancel button's inline state mutation with `cancelEditing`, while preserving `type="button"`, classes, visible text, and visually hidden task-specific text.
7. Preserve the labeled `<form onSubmit={handleSubmit}>` and the Save submit button so mouse activation and Enter submission share the same validation.
8. In the focus effect, retain transition checks and focus the edit input on entry and the Edit button on exit. Use null-safe ref access (`?.focus()`) to avoid a stale/unmounted-ref exception.
9. Do not modify `App.editTask`: its existing immutable map and `{ ...task, name: newName }` update preserve matching identity/completion and all other task fields.
10. Do not alter add, completion, filter, delete, IDs, ordering, or CSS behavior.

## 5. Data model changes
No schema, persistence, or task-shape changes. Tasks remain `{ id, name, completed }`. Editing changes only `name`; `id`, `completed`, and every other field remain unchanged. The stored title has surrounding whitespace removed.

## 6. API design
Not applicable: this is client-side state management with no HTTP endpoint or external client call. The existing in-memory callback contract is `editTask(id, newName)`, called once on valid Save with the unchanged todo ID and a trimmed, non-blank title. There are no routes, origins, or routing configuration to document or probe.

## 7. Error handling
- Empty or whitespace-only title (`newName.trim().length === 0`): do not call `editTask`, do not store a blank title, and do not close edit mode. Keep the current controlled draft and edit form mounted for correction.
- Cancel: discard the local draft and invoke no task update.
- Valid submission: update only `name`, close edit mode, and continue normal rendering.
- No HTTP status/message applies. No new visible error-message pattern is introduced because none is required or defined; suppression of unexpected runtime exceptions is not added.

## 8. Testing strategy
1. **AC-1:** Activate Edit by pointer and by Enter/Space. Assert the form appears, its input contains the exact current task title, and the input is `document.activeElement`.
2. **AC-2:** Change `Review proposal` to `Review revised proposal`; Save by button and separately by Enter. Assert the displayed title changes, edit mode closes, and `id` plus `completed` are unchanged for both active and completed todos.
3. **AC-2:** Save `  Revised title  ` and assert `Revised title` is stored/displayed; verify internal whitespace is preserved.
4. **AC-3:** Enter an unsaved draft, Cancel, and assert the original title remains, `editTask` was not called, and reopening Edit preloads the original title.
5. **AC-4:** Submit an empty string, spaces-only value, and tabs-only value. Assert `editTask` is not called, no blank title is rendered, and the edit form remains mounted and editable.
6. **AC-5:** After both Save and Cancel, assert focus returns to that todo's Edit button and the edit input is removed.
7. **AC-6 regression:** After editing, verify checkbox completion toggling, All/Active/Completed filters, deletion, and adding another todo still work; verify editing one filtered task cannot rename another task.
8. After dependencies are available, run the repository's existing `lint` and `build` scripts. The snapshot declares no test command, so no automated verification result can be claimed in this design.

## 9. Environment variables
None. This feature uses browser-side React state and needs no build-time or runtime configuration.

## 10. Risks and mitigations
- **Discarded draft reappears:** initialize/reset from `props.name` on each edit entry and Cancel.
- **Blank task title:** trim and reject before any parent callback or edit-mode transition.
- **Task data corruption:** preserve the existing immutable parent update and pass only the unchanged ID plus revised title.
- **Focus loss when templates swap:** keep the existing previous-state transition effect and null-safe refs.
- **Save-button versus keyboard divergence:** route all valid/invalid saves through the form submit handler.
- **Accessibility regression:** retain native buttons/form submission, associated label/input, task-specific hidden text, and existing focus-visible CSS.
- **Unverified behavior:** the repository has no configured test runner; the explicit cases above constrain downstream manual or harness-based verification.

## 11. Guidelines consulted
- Company restricted knowledge-base query 1, `React todo edit form keyboard focus accessibility buttons labels validation whitespace titles`: no accessible results found.
- Company restricted knowledge-base query 2, `frontend UX editing save cancel validation error messaging testing conventions`: no accessible results found.
- External source `github-project-guidelines`, repository `vadymsemchukaccenture/todo-guidelines`, page `UI_GUIDELINES.md`: discovered and retrieved for this change. The tool returned the page as a non-text resource and did not expose readable rule IDs or body text, so no rule can be quoted safely; the design therefore does not invent or claim rules from it. The repository conventions actually observable in `Todo.jsx` and `index.css` take precedence and are applied: native forms/buttons remain keyboard-operable, labels remain associated, hidden task-specific names are preserved, and focus transitions plus visible-focus styling are retained.
- External source queries run: `accessibility focus form edit save cancel`, `validation whitespace title testing React`, `accessibility "Save" "Cancel" edit form`, and `React testing focus validation whitespace`. No additional indexed guideline content was returned.
- External repository-search queries run: `org:accenture frontend accessibility guidelines`, `org:accenture React testing UX guidelines`, and `user:vadymsemchukaccenture guidelines`; they identified `todo-guidelines`, whose relevant UI page was checked as above.

## 11. Out of scope
- Persistence, server APIs, or databases.
- Changes to IDs, completion state, ordering, filters, adding, or deletion.
- UI/CSS redesign or a new component library.
- Bulk editing, auto-save, undo/redo, duplicate-title policy, maximum-length policy, or a new validation-message design.
- Adding a test framework or changing package scripts/dependencies solely for this feature.
