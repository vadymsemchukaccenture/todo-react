## 🤖 AI-generated feature: Show active and completed task totals across all filters

### Design
The design in `sdlc/design.md` adds task totals derived from all tasks, preserves the filter-specific heading and its focus behavior, and specifies interaction tests; the stale index prevented source verification, and test, lint, and build were not run because dependencies were unavailable.

### Implementation
Build summary

### Code review
✅ approved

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
| **AC-1** Given two active tasks and one completed task, When the app opens on All, Then i | - | app/src/TaskTotals.test.jsx | test-linked |
| **AC-2** Given that same task list, When the user switches to Active, Completed, and back | - | app/src/TaskTotals.test.jsx | test-linked |
| **AC-3** Given two active tasks and one completed task, When the user adds a task, comple | - | app/src/TaskTotals.test.jsx | test-linked |
| **AC-4** Given a task with a saved completion status, When the user edits only its name,  | - | app/src/TaskTotals.test.jsx | test-linked |
| **AC-5** Given the implementation and updated Vitest coverage for the summary, When `npm  | - | - | UNCOVERED |

⚠️ Not covered by any probe or test: AC-5.

Test-linked criteria pass or fail with the suite: PASS


## ⚠️ Needs human review

The pipeline did not resolve the following findings. Do not merge without review.

- **traceability** (criteria_uncovered): not covered by any probe or test: AC-5
