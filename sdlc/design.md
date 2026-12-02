# Technical design: Explicit todo title editing

## 1. Overview
Harden the existing React todo edit control into an explicit, accessible title-editing flow that matches the application. **Edit** opens an input prefilled with the current title. **Save** or Enter commits a valid trimmed title; **Cancel** or Escape discards the draft. Blank titles and case-insensitive duplicate titles are rejected without leaving edit mode. Successful saves and cancellations restore focus to the originating Edit button. Editing never changes a todo’s ID or completion status, and renamed tasks are displayed in case-insensitive alphabetical order.

## 2. Architecture changes
- `App.jsx` remains the owner of persisted todo state. Its existing `editTask` callback becomes the single validation/update boundary: it trims the proposed title, rejects blank and duplicate titles, preserves all fields except `name`, and returns a small synchronous `{ ok, error? }` result to `Todo` for display.
- `Todo.jsx` owns only transient edit state: `isEditing`, draft title, and validation message. A draft is never stored in the top-level task list.
- The rendered task list is derived with a non-mutating, case-insensitive alphabetical sort. This keeps ordering correct after add or rename without mutating state. Rename validation is case-insensitive and excludes the task being edited.
- Reuse the existing completion, delete, filter, form, CSS, and focus-management patterns. No persistence, backend, context, router, or external API is introduced.
- Add focused UI tests and a minimal Vitest/jsdom toolchain because the current repository declares no test command.

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| `src/App.jsx` | MODIFY | Validate title updates, return an edit result, preserve task fields, and render todos alphabetically. |
| `src/components/Todo.jsx` | MODIFY | Complete prefilled edit mode, blank/duplicate feedback, Enter/Escape support, stable test IDs, and focus restoration. |
| `src/index.css` | MODIFY | Style new edit controls and errors with the established 12px radii, purple primary color, and visible focus treatment. |
| `package.json` | MODIFY | Add a non-watch UI test command and development-only test dependencies. |
| `yarn.lock` | MODIFY | Record the resolved test dependencies in the existing lockfile. |
| `src/App.test.jsx` | CREATE | Exercise the editing behavior and sorting through the real application state, including active/completed todos and regression behavior. |

## 4. Implementation plan
1. In `src/App.jsx`, define the existing `editTask(id, proposedTitle)` behavior as a synchronous transaction over the current `tasks` closure. Compute `normalizedTitle = proposedTitle.trim()`. Return `{ ok: false, error: "Title cannot be blank." }` if it is empty. Find a different task whose `name.trim().localeCompare(normalizedTitle, undefined, { sensitivity: "base" }) === 0` (or an equivalent explicit case-insensitive comparison); if found, return `{ ok: false, error: "A todo with this title already exists." }`. If the ID does not exist, return `{ ok: false, error: "Todo could not be found." }` defensively. On success, call `setTasks` with a map that returns `{ ...task, name: normalizedTitle }` only for the matching ID and returns every other task unchanged, then return `{ ok: true }`.
2. Before rendering, derive `taskList` from `tasks.filter(FILTER_MAP[filter])`, sort a copied array with a case-insensitive title comparison and a deterministic ID tie-breaker, then map to `Todo`. Do not call `.sort()` directly on React state or the filtered-state reference. Keep the existing `key={task.id}` and all completion/delete props. Continue passing `editTask`.
3. In `src/components/Todo.jsx`, keep local `isEditing`, `draftTitle`, and `validationMessage`. Add `editFieldRef` and `editButtonRef`. When Edit is activated, set the draft to `props.name`, clear validation, and enter edit mode. On the transition into edit mode, focus the input after mount. The normal view must remain available for both active and completed tasks and retain its checkbox and Delete button.
4. Add the specified stable test identifiers (they must start with `acn-`) to every new interactive element and the edit form: `acn-todo-edit-form-${props.id}`, `acn-todo-edit-input-${props.id}`, `acn-todo-edit-button-${props.id}`, `acn-todo-save-button-${props.id}`, and `acn-todo-cancel-button-${props.id}`. Retain the visible text **Edit**, **Save**, and **Cancel**. Continue using existing visually hidden todo-specific button text where needed so accessible names are unique and meaningful.
5. In edit mode, render a labeled single-line form input bound to `draftTitle`, with autocomplete left disabled (`autoComplete="off"`) and the exact current stored title as its initial value. Give the edit form `onSubmit={handleSubmit}` so Enter saves. Give the input `onKeyDown` handling for Escape only; Escape must `preventDefault`, clear the draft/error, close edit mode, and restore focus. Do not use a global key listener.
6. Implement one `finishEdit()` function for Save and Enter. It calls `const result = props.editTask(props.id, draftTitle)`. For failure, set the returned or fallback error, keep `isEditing` true, leave the input and stored title unchanged, and focus the input. For success, clear the error, close edit mode, and trigger Edit-button focus restoration. Unchanged valid values are successful and follow the same path; leading/trailing whitespace is normalized by `App`.
7. Implement `cancelEdit()` for both Cancel (`type="button"`) and Escape. It discards the local draft, clears the error, closes edit mode, and triggers focus restoration; it must not call `editTask` or completion/delete callbacks.
8. Replace the current focus logic with transition-aware focus restoration that handles both completion paths: on an edit-entry transition focus the input; after a successful Save or cancellation, once the normal template and Edit button have mounted, focus that button. Do not focus the Edit button for an unrelated initial render or a validation failure. Keep refs null-safe.
9. For a validation message, render a visible element with `role="alert"`, link it to the input through a unique `aria-describedby` ID, and set `aria-invalid="true"` only while the error exists. Assign the exact blank-title text `Title cannot be blank.` or duplicate text `A todo with this title already exists.` from the parent result. Clear the error as soon as a subsequent valid save starts or on cancel; changing text alone may retain the old message until the next submit.
10. In `src/index.css`, add narrowly scoped edit-form/input/error rules. Existing layout classes should be reused. New buttons use `border-radius: 12px`; Save uses primary `#7C3AED`, errors use `#DC2626`, and any disabled styling remains visibly distinguishable. Do not change the established delete-button color or unrelated task behavior. Preserve the existing visible `:focus-visible` treatment.
11. Add `vitest`, `jsdom`, `@testing-library/react`, and `@testing-library/user-event` as development dependencies. Add `"test": "vitest run --environment jsdom"` (or an equivalent non-watch command). Reuse the Vite React transform; do not add a second bundler. Update `yarn.lock` with Yarn after dependency resolution. Do not add a production dependency for testing.
12. Create `src/App.test.jsx` with the cases in section 8. Use role/name/test-ID queries and user events rather than asserting implementation state. Clean up the DOM between tests. Do not add snapshots as the acceptance assertions.

## 5. Data model changes
No persisted schema or new fields. The existing task shape remains at least `{ id, name, completed }`. A successful edit replaces only `name` with the trimmed string in a copied matching task; ID, completion status, and any unknown fields remain unchanged. Draft text and validation error remain component-local. The derived order is alphabetical by trimmed title, case-insensitively, without changing the stored array order.

## 6. API design
Not applicable. This feature is entirely local React state/UI work; it adds no HTTP endpoints and no client network calls. No server entrypoint or route configuration is involved.

## 7. Error handling
- **Blank or whitespace-only proposed title:** `editTask` returns `{ "ok": false, "error": "Title cannot be blank." }`; render `Title cannot be blank.` in an alert, keep edit mode and draft open, leave the stored task unchanged, set `aria-invalid`, and focus the input. No other task is changed.
- **Case-insensitive duplicate title on another ID:** return `{ "ok": false, "error": "A todo with this title already exists." }`; use the same edit-open, stored-state-unchanged, associated-alert behavior.
- **Same title, including a different casing only for this same task:** because the current task ID is excluded from duplicate detection, treat it as valid; trim, update only `name`, exit edit mode, and reposition by the sorted title if needed.
- **Unknown todo ID:** return `{ "ok": false, "error": "Todo could not be found." }`, keep edit mode open with the message, and perform no state write. This is defensive and should not occur through the rendered UI.
- **Cancel or Escape:** discard transient draft and validation state without an error and retain the original title.
- **Other errors:** there are no backend, network, authentication, or persistence failures in scope.

## 8. Testing strategy
In `src/App.test.jsx`, use Vitest plus React Testing Library/user-event. Use visible roles/accessible names for user behavior and the mandated `acn-*` identifiers to verify each new main/edit control.

- **AC-1 / active and completed:** render tasks in both states, activate each Edit button, and assert its main edit form and a labeled single-line textbox with `data-testid="acn-todo-edit-input-…"` appear prefilled with the exact current title. Confirm the existing checked/unchecked status remains unchanged outside edit mode.
- **AC-2 / Save and Enter:** for valid changed titles, test both activation of Save and Enter from the textbox. Assert the updated visible title, trimmed storage, exit from editing, exactly one corresponding task, and its new alphabetical position when applicable.
- **AC-3 / blank and whitespace-only:** test both Save and Enter as practical. Assert the exact alert `Title cannot be blank.`, `aria-invalid="true"`, the draft remains in the textbox, editing remains open, the stored/original title is displayed after cancellation, and neither task fields nor ordering changed.
- **AC-4:** save the unchanged prefilled title; assert edit mode closes, no duplicate task or corruption is introduced, and the Edit button receives focus.
- **AC-5 / Cancel and Escape:** enter an unsaved changed draft, then use each exit path. Assert the original title is still displayed and the update path did not cause a persisted change or reorder.
- **AC-6 / field preservation:** for both active and completed todos, save or cancel an edit and assert the task retains the same ID-specific controls, completion checkbox state, Delete action, and Edit action. Toggle completion and delete after editing to prove existing callbacks still work; include a filter regression proving an edited task appears in the correct Active/Completed view.
- **AC-6 / create and sort regression:** add a task through the existing form and assert the list remains case-insensitively alphabetical, then rename it and assert its position changes immediately. Confirm filtering and deleting continue to operate on the renamed task.
- **Duplicate validation guideline:** edit one task to a second task’s title with different casing and surrounding whitespace. Assert the exact duplicate alert, edit remains open, neither title/ID/status changes, and focus remains in the textbox. Also reject a duplicate created after trim/case normalization.
- **AC-7:** after Save and Cancel (and dedicated Enter/Escape paths), assert `document.activeElement` is the corresponding `acn-todo-edit-button-${id}`. Render two todos to ensure focus returns to the originating task and the other todo is unchanged. After invalid Save, assert focus remains in that task’s input.
- **Interactive test IDs:** assert the new Edit, input, Save, and Cancel controls expose their `acn-*` IDs, and assert the edit form exposes its ID. Use native buttons/form behavior to cover keyboard operation instead of dispatching synthetic component callbacks.

## 9. Environment variables
None.

## 10. Risks and mitigations
- **Draft data persists accidentally after filtering or cancellation.** Mitigation: draft and errors stay local and only valid Save invokes the top-level update callback.
- **Rename loses completion/identity.** Mitigation: update by stable ID with object spread, changing only `name`; active and completed integration tests verify both fields.
- **Duplicate check diverges from blank normalization.** Mitigation: normalize once in `App` and use the same trimmed result for blank, uniqueness, and storage checks.
- **Sorting mutates state or destabilizes list identity.** Mitigation: sort only a copied derived array, keep stable IDs as React keys, and use an ID tie-breaker for deterministic order.
- **Focus is requested before Edit remounts.** Mitigation: use transition-aware refs/effects after `isEditing` closes, with explicit restoration only for Save/Cancel/Escape.
- **New tests conflict with Vite.** Mitigation: use Vitest’s Vite-native transform and development-only jsdom/testing-library packages; no production dependency is introduced.
- **Search-index health prevented source discovery.** The code index reported a stale embedder identity, so implementation design was validated against the explicitly surfaced source files after search attempts; the Coder must still perform normal compile/lint/test gates when available.

## 11. Guidelines consulted
- GitHub Project Guidelines, `UI_GUIDELINES.md` §2 “Task Ordering” (project rule): renamed, newly created, active, and completed todos must appear in case-insensitive A–Z order; the design derives a sorted non-mutating render list and tests rename repositioning.
- GitHub Project Guidelines, `UI_GUIDELINES.md` §3 “Task Creation / Input Validation” (project rule): reject blank/whitespace-only and case-insensitive duplicate titles, trim surrounding whitespace, and show errors; applied to the edit transaction without changing the existing add flow unless needed for shared behavior.
- GitHub Project Guidelines, `UI_GUIDELINES.md` §4 “UI Design Decisions” (project rule): use 12px button radii, primary `#7C3AED`, error `#DC2626`, distinguish disabled controls, and keep visible focus states; applied to new edit controls only to avoid redesigning existing controls.
- GitHub Project Guidelines, `UI_GUIDELINES.md` §5 “Accessibility” (project rule): retain keyboard operation, accessible button names, associated input labels, screen-reader error announcements, Enter/Escape behavior, and focus restoration.
- GitHub Project Guidelines, `UI_GUIDELINES.md` §6 “Testing Conventions” (project rule): every new interactive element receives an `acn-*` test ID, automated tests assert the main edit element, and sorting/validation have explicit test cases.
- GitHub Project Guidelines, `UI_GUIDELINES.md` §7 “Development Guidelines” (project rule): reuse the existing React component/state architecture and avoid backend or unnecessary production dependencies.
- Company restricted knowledge-base searches (queries: “todo title editing UI button input save cancel validation keyboard accessibility focus” and “React frontend testing standards UX wording error messages”): no accessible results were returned, so no additional rule applies.

## 11. Out of scope
- Double-click editing or implicit edit triggers.
- Multiline/rich-text titles, bulk editing, history, undo, timestamps, and persistence changes.
- Redesigning unrelated controls or changing completion, filter, delete, and add semantics.
- Backend endpoints, authentication, external services, offline synchronization, or new task fields.
- Build/lint/test verification in this design pass; the run snapshot declares no installed dependencies or command gate, so downstream execution must report any unverified checks.
