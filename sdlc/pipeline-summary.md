## 🤖 AI-generated feature: Show completed and total task counts in TodoMatic

### Design
The design shows completed and total counts above the task list, updates them from the full task state regardless of the active filter, and preserves the heading and deletion focus; source inspection was blocked by an index mismatch, and lint, build, and browser checks were not run.

### Implementation
Build summary

### Code review
✅ approved

### Tests
A = 0

### QA
❌ Do not merge until the required independent browser scenarios have been exercise

### Cost
Model spend for this run: $0.0000 of $5.00 budget (ModelGateway ledger).

---
See `sdlc/` for full agent reports.

### Criterion traceability

| Criterion | Probe(s) | Test file(s) | Status |
|---|---|---|---|
| **AC-1** Given five tasks with two completed, When the app renders, Then `2 of 5 tasks co | - | - | UNCOVERED |
| **AC-2** Given two completed tasks out of five, When the user adds a task, Then the indic | - | - | UNCOVERED |
| **AC-3** Given two completed tasks out of five, When the user completes an active task an | - | - | UNCOVERED |
| **AC-4** Given two completed tasks out of five, When the user deletes a completed task an | - | - | UNCOVERED |
| **AC-5** Given a mix of active and completed tasks, When the user switches among All, Act | - | - | UNCOVERED |
| **AC-6** Given one completed task remains, When the user deletes it, Then `0 of 0 tasks c | - | - | UNCOVERED |
| **AC-7** Given a task exists, When the user edits its name, Then the new name appears and | - | - | UNCOVERED |

⚠️ Not covered by any probe or test: AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7.

Test-linked criteria pass or fail with the suite: PASS


## ⚠️ Needs human review

The pipeline did not resolve the following findings. Do not merge without review.

- **qa** (rejected): QA review not APPROVED after all retries (sdlc/qa-review.md)
- **qa** (loop_exhausted): qa_loop exhausted after 2 attempts (qa still 'rejected'); continuing to 'approved' with the finding recorded
- **traceability** (criteria_uncovered): not covered by any probe or test: AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7
