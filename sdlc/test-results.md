# Test results

## Summary

Passed: 9 | Failed: 1 | Skipped: 0 | Duration: 2.64s

Command: `npm run build && npm run lint && npm exec -- vitest run --reporter=verbose`

Build and lint completed successfully before the test run.

## Test cases

| Test | Status | New/Updated/Existing | Description |
|---|---|---|---|
| AC-1: pointer activation opens a pre-populated, focused title editor | PASS | New | Verifies pointer Edit opens a pre-populated editor focused on its input. |
| AC-1: keyboard activation opens a pre-populated, focused title editor | PASS | New | Verifies keyboard Edit opens a pre-populated editor focused on its input. |
| AC-2: Save trims a valid title and closes the editor | PASS | New | Verifies valid title trimming, persistence, and editor closure. |
| AC-3: Cancel discards the draft and closes without saving | PASS | New | Verifies cancellation preserves the committed title. |
| AC-4: empty and whitespace-only submissions preserve the title and remain correctable | PASS | New | Verifies blank validation, accessibility feedback, retained focus, and recovery. |
| AC-5: stable-ID title saving preserves completion, siblings, and the active filter | PASS | New | Verifies isolated title updates preserve task state and filtering. |
| AC-6: Save and Cancel restore focus to the originating Edit button | PASS | New | Verifies focus restoration and no unrelated focus movement. |
| regression: add, edit, complete, filter, and delete remain functional | PASS | New | Exercises the rendered add/edit/complete/filter/delete flow. |
| regression: Escape leaves the existing title editor open | PASS | New | Verifies existing Escape behavior is unchanged. |
| acceptance smoke: normal application entry point has the first-level heading My Todo App | FAIL | New | Expected exact heading `My Todo App`; rendered heading is `TodoMatic`. |

## Regression report

| Existing test | Result | Classification | Notes |
|---|---|---|---|
| Full acceptance suite heading smoke | FAIL | REGRESSION | Normal rendered entry point does not meet the required exact `My Todo App` heading. |
| All pre-existing non-heading behavior | PASS | PASSING | Build, lint, and the other 9 rendered behavior checks passed. |

## Coverage areas

- AC-1 pointer and keyboard Edit activation, pre-population, and focus.
- AC-2 trimmed Save behavior and editor closure.
- AC-3 cancellation without commit.
- AC-4 empty and whitespace-only validation, feedback, focus, and correction.
- AC-5 stable-ID isolation, completion preservation, sibling preservation, and filter preservation.
- AC-6 focus restoration after Save and Cancel plus no forced initial mount focus.
- Add, edit, completion toggle, all filters, delete, Enter submission, and Escape behavior.
- Exact normal-entry first-level heading.

## Implementation bugs found

- [major] The rendered application heading is `TodoMatic`, while the required normal entry-point heading must be exactly `My Todo App`; a user sees the wrong application title.

## Non-blocking observations

- [note] The project had no test framework; Vitest, jsdom, and Testing Library were added as development-only dependencies for this suite.
- [note] The initial run encountered an npx-installed Vitest that could not resolve the newly installed jsdom; the repository-local `npm exec -- vitest` run executed the suite successfully.
