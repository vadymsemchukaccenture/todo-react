# Test results

## Summary
Passed: 10 | Failed: 0 | Skipped: 0 | Duration: 6.861371787s

## Test cases
| Test | Status | New/Updated/Existing | Description |
| --- | --- | --- | --- |
| AC-1: five tasks render the summary above the list | PASS | New | Five tasks, two completed, visible summary above list. |
| AC-2: adding an active task updates the total without reloading | PASS | New | Adds task and verifies 2 of 6 and no reload. |
| AC-3: toggling a task in both directions updates the completed count | PASS | New | Checks 3 of 5 and 2 of 5. |
| AC-4: deleting completed and active tasks restores focus to the list heading | PASS | New | Checks counts, rows and focus after both deletions. |
| AC-5: all filter selections retain global counts and show the correct rows | PASS | New | All, Active, Completed, All with counts and selected state. |
| AC-5: summary remains visible when the selected filter matches no tasks | PASS | New | Completed filter with no completed tasks. |
| AC-6: last completed task uses singular then empty summary remains visible | PASS | New | Singular, deletion, empty list, zero summary and focus. |
| AC-7: renaming a task leaves both summary counts unchanged | PASS | New | Rename and unchanged summary. |
| AC-1: existing heading alone labels the list and keeps its semantic level | PASS | New | TodoMatic h1, list heading h2, label and form label. |
| AC-1: summary wraps alongside the preserved heading without clipping at narrow width | PASS | New | 200px viewport geometry and overflow. |

## Regression report
| Existing test | Result | Classification | Notes |
| --- | --- | --- | --- |
| None | Not run | — | No existing test suite or test script found; baseline artifact absent. |

## Coverage areas
- Independent Chromium contexts exercise the real Vite entry point and UI for AC-1 through AC-7, no-match filtering, accessibility label, focus and narrow viewport. Five-task state is prepared through the existing controls; seed data is unchanged. No reload is checked with a page identity marker.
- Build: `npm run build` passed. Lint: `npm run lint` passed. No endpoints or new error paths are specified in design sections 6–7.
- Full available persisted suite: `LD_LIBRARY_PATH=/tmp/todo-browser-libs/root/usr/lib/x86_64-linux-gnu node --test tests/*.test.mjs` passed, 10/10. Earlier targeted run initially failed one test due to an ambiguous Eat/Repeat locator; fixed with exact matching and reran successfully.
- Compared baseline commit and feature in Chromium at 900px by measuring heading, form, filters and list geometry and text. This was a manual browser probe, not a test-runner case; see observation below. Full visual equivalence across viewports was not exhaustively assessed.

## Implementation bugs found
None

## Non-blocking observations
- [minor] At 900px, the preserved heading moved down about 23.64px and the list about 53.64px compared with the base commit, despite the requested unchanged layout/spacing. Heading text, h1, form, filter and list text remain unchanged in the measured baseline; the extra vertical spacing is visible but does not prevent use.
- [note] Existing project has no declared test runner or test script. Browser tests use Node's test runner and a temporarily installed Playwright (`npm install --no-save --no-package-lock --ignore-scripts playwright`), not a declared dependency. Chromium required locally extracted Ubuntu libnspr4, libnss3 and libasound2t64 libraries and the LD_LIBRARY_PATH above; reproduce by provisioning these prerequisites. `npm test` cannot run because the script is absent.
- [note] `sdlc/test-baseline.txt` and `sdlc/code-review.md` were absent; pre-existing failures and review risks could not be cross-referenced. Code search was unavailable due to an index embedder mismatch; source was inspected directly.
- [note] The lint command targets js/jsx and does not lint the new mjs browser test file. No TypeScript build applies. Browser coverage is Chromium only.
