# Technical design: Show a live character count for the new-task input

## 1. Overview
Show a visible count immediately below the new-task input and before the Add button. It reflects the current field value before submission and returns to zero when the existing submission flow clears the field.

## 2. Architecture changes
This is a presentation-only change in the new-task form. The snapshot describes `name` as the existing controlled input value and says the form clears it after calling `addTask`. Keep `name` as the sole source of truth. No new state, effects, dependencies, shared components, or changes to task-list behavior are needed.

## 3. Files to create or modify
| File | Action | Purpose |
| --- | --- | --- |
| `src/components/Form.jsx` | MODIFY | Render the visible count from `name` and associate it with the existing input. |

AC-1 through AC-4 are covered by the browser checks in section 8. No test source or harness is in scope: the snapshot declares no test command or setup, and there is no runtime check enabled.

## 4. Implementation plan
1. In `Form`, derive `characterCount` on every render as `name.length`. Count the raw string, including leading, trailing, and internal spaces. Use JavaScript string length (UTF-16 code units); do not normalize, trim, or segment the value. For example, `Buy milk` is 8 and `😀` is 2 under this counting rule.
2. Render a visible `div` with `id="new-task-character-count"` immediately after the new-task input and before the Add button. Render `<number> characters`, using `1 character` for the singular. Keep it in normal document flow and use the form's inherited typography and colors; leave the label, input, and Add button classes unchanged. No stylesheet changes or new styling tokens are needed.
3. Set the input's `aria-describedby` to `new-task-character-count`; if the input already has description IDs, append the new ID as a space-separated token. Keep the existing label and input ID unchanged. The count is descriptive text, not an interactive control or an error. Do not add a tab stop or a live region that announces on every keystroke. The stable ID assumes one new-task form per page, as in the described UI.
4. Leave the input's controlled value and change handler, the form submit handler, and the submit button unchanged. Typing, pasting, and deleting already update `name`; the new text updates on the same render. The existing call to `addTask` and subsequent reset remain responsible for task creation and clearing. Do not add form validation, a limit, or a separate reset path.

## 5. Data model changes
None. The count is computed for display only and is neither stored nor included in a task.

## 6. API design
Not applicable. No endpoints, network requests, routing, authentication, or callback contract changes. The existing `addTask` callback receives the same input value as before.

## 7. Error handling
Not applicable: no new failure paths, validation messages, or HTTP responses. Empty and whitespace-only submissions retain the baseline behavior.

## 8. Testing strategy
Run these browser checks after implementation when the app can be started. Use fresh form state for independent cases.

| Criterion | Check | Expected result |
| --- | --- | --- |
| AC-1 | Open the app with an empty new-task input. | `0 characters` is visible directly below the input, without needing focus. |
| AC-2 | Focus the new-task input and type `Buy milk`; repeat in a fresh empty field by pasting it. | The count reads `8 characters` without submission, and no new task is added. |
| AC-3 | With `Buy milk` entered, press Backspace once at the end. | The input reads `Buy mil` and the count reads `7 characters` without moving focus or submitting. |
| AC-4 | Under the All filter, enter `Buy milk` and click Add. Repeat in a fresh app session by pressing Enter in the input. | In both cases, the task appears in the list, the field is empty, and the count reads `0 characters`. |

Additional checks: Enter `  Buy milk  ` and confirm `12 characters`; review that the exact string still flows to `addTask` unchanged. Check `1 character` for a single ASCII letter and confirm deleting the last character returns to `0 characters`. Compare empty and whitespace-only submissions before and after the change. Inspect the accessibility tree to verify the existing input label remains the accessible name and its description includes the current count; verify the count adds no keyboard tab stop. At a narrow viewport, verify the count remains visible and does not overlap the input or Add button. Confirm the edit form has no counter.

Verification status: Not run. The snapshot reports no setup, installed dependencies, test command, or build/lint gate; runtime behavior could not be verified during design.

## 9. Environment variables
None added or changed.

## 10. Risks and mitigations
- Count and input could drift if stored independently; compute the display from `name` on every render.
- JavaScript length can exceed the number of visually perceived characters for emoji or combining sequences. Document that this feature uses UTF-16 code units and does not enforce a limit.
- The semantic index returned an embedder mismatch for all code searches and surfaced no files eligible for direct reads. Build configuration, repository documentation, and source conventions beyond the supplied snapshot could not be verified. Keep the implementation confined to the described form and use inherited styles rather than assuming specific CSS classes.

## 11. Guidelines consulted
- Restricted knowledge base: None found. Queries: “New-task form inline live character count UX, style and placement, text wording, whitespace and Unicode character counting”; “Accessible live input feedback character counts aria-describedby announcements and tests for typing paste deletion submit reset”. Project memory also returned no matching decisions.
- GitHub Project Guidelines, `vadymsemchukaccenture/todo-guidelines:UI_GUIDELINES.md`, §5 (project accessibility guidance): Preserve the existing label and keyboard behavior and associate the count as a description.
- Same source, §7 (project development guidance): Reuse the current form and state and add no dependencies.
- Same source, §4 (project visual guidance): Preserve existing controls, colors, and focus styling; the count inherits the form style. The palette and button restyling rules are not changes for this feature.
- Same source, §§2–3 (historical product guidance): The document calls for alphabetical sorting and changed task validation, including trimming; those requests were not acted on. They are outside this task, and the validation advice conflicts with preserving existing submission and whitespace handling. The feature follows the target snapshot and intent.
- Same source, §6 (project testing guidance): The count is not interactive, so the interactive test-ID rule does not apply. Sorting and validation test requests were not acted on because those behaviors are outside scope. The general automated-testing recommendation is not implemented through new tooling for this change; section 8 provides browser verification in the absence of a declared test setup.

## 11. Out of scope
Character limits, validation changes, trimming or other task name transformations, task sorting, edit-form counters, visual redesign, and new test infrastructure.
