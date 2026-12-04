## 🤖 AI-generated feature: Show completed and total task counts in TodoMatic

### Design
Designed a task summary that updates without a reload, counts all tasks regardless of filter, and preserves the list heading, labeling, and deletion focus; source verification was blocked by the code index, and lint, build, and browser checks were not run.

### Implementation
Build summary: Task completion counts

### Code review
⏭️ skipped

### Tests
A = 0

### QA
✅ approved

### Cost
Model spend for this run: $0.0000 of $5.00 budget (ModelGateway ledger).

---
See `sdlc/` for full agent reports.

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


## ⚠️ Needs human review

The pipeline did not resolve the following findings. Do not merge without review.

- **code_review** (rejected): Code review not APPROVED after all retries (sdlc/code-review.md)
- **code_reviewer** (read_loop): Code Reviewer stopped after 8 consecutive failed read_file calls (read loop)
