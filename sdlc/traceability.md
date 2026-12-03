### Criterion traceability

| Criterion | Probe(s) | Test file(s) | Status |
|---|---|---|---|
| **AC-1** Given five tasks with two completed, When the app renders, Then `2 of 5 tasks co | - | app/tests/task-summary.test.mjs | test-linked |
| **AC-2** Given two completed tasks out of five, When the user adds a task, Then the indic | - | app/tests/task-summary.test.mjs | test-linked |
| **AC-3** Given two completed tasks out of five, When the user completes an active task an | - | app/tests/task-summary.test.mjs | test-linked |
| **AC-4** Given two completed tasks out of five, When the user deletes a completed task an | - | app/tests/task-summary.test.mjs | test-linked |
| **AC-5** Given a mix of active and completed tasks, When the user switches among All, Act | - | app/tests/task-summary.test.mjs | test-linked |
| **AC-6** Given one completed task remains, When the user deletes it, Then `0 of 0 tasks c | - | app/tests/task-summary.test.mjs | test-linked |
| **AC-7** Given a task exists, When the user edits its name, Then the new name appears and | - | app/tests/task-summary.test.mjs | test-linked |

Test-linked criteria pass or fail with the suite: PASS
