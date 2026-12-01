# Technical design: Change the visible application title to “My Todo App”

## 1. Overview
Change the React application's visible heading from its current text, `TodoMatic`, to `My Todo App`. Although the intent describes the old displayed value as `todo-react`, source inspection establishes that `src/App.jsx` actually renders `TodoMatic` as the visible application heading. The implementation must preserve that existing `<h1>` and all surrounding markup, styling, layout, behavior, and content.

## 2. Architecture changes
No architecture changes are required. This is a local JSX text change in the existing application heading. No component hierarchy, routing, state, persistence, integration, dependency, build, or metadata changes are in scope.

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| `src/App.jsx` | MODIFY | Replace only the visible `<h1>` text from `TodoMatic` to `My Todo App`. |

No test file is planned because the repository has no declared test command or testing framework. Adding test infrastructure would violate the minimal-copy-change scope. The Tester must run available verification commands and record any tooling limitation accurately.

## 4. Implementation plan
1. In `src/App.jsx`, locate the existing `<h1>TodoMatic</h1>` in `App`'s returned JSX.
2. Change only its text node to produce `<h1>My Todo App</h1>`; retain the `h1` tag, position, classes or attributes (currently none), and all adjacent JSX exactly.
3. Do not modify the `index.html` document title, package name, README, or any other occurrence of branding or `todo-react`/`TodoMatic`.
4. Review the diff and confirm the sole production-code change is `TodoMatic` to `My Todo App` inside the visible heading.
5. Run the repository's available `build` and `lint` scripts if dependencies are available, to detect syntax or integration regressions. The repository declares no test script; do not claim that automated tests ran unless a test workflow is present at implementation time.
6. Render the application and inspect the DOM/UI to verify one visible primary heading with exact text `My Todo App` and no other UI differences.

## 5. Data model changes
Not applicable. No task, state, persistence, schema, or data-model values change.

## 6. API design
Not applicable. This feature has no endpoints, requests, responses, client calls, or routing changes. The visible title is rendered locally by `src/App.jsx`; the existing Vite entrypoint and React mount remain unchanged.

## 7. Error handling
No user-facing runtime errors or HTTP error responses are introduced.

Implementation verification must fail and require correction if:
- The rendered `<h1>` does not have exact text `My Todo App` (AC-1).
- The heading tag or surrounding component structure is changed (AC-2).
- The diff touches styling, layout, behavior, other visible content, metadata, or configuration (AC-2).
- The build or lint command fails; report the command and failure rather than masking it with unrelated changes.
- No test script exists; record that automated tests were unavailable rather than returning a false passing result.

## 8. Testing strategy
- **AC-1:** Render the React application and DOM-inspect the first/primary heading. Assert its exact visible text is `My Todo App`; assert the old rendered heading `TodoMatic` is absent from that element.
- **AC-2:** Compare the implementation diff with the base. Confirm it changes one JSX text value only and leaves tags, attributes, classes, ordering, CSS, todo interactions, filters, task controls, and all other rendered copy unchanged. Perform the existing lint/build checks if dependencies permit and a focused rendered UI inspection.
- **AC-3:** Inspect `package.json` and run a declared relevant test command if one exists. At design time no `test` script is declared (only `dev`, `build`, `lint`, and `preview`); therefore, if this remains true, document that AC-3 cannot be verified through an automated repository test suite. Do not add a runner or dependencies solely for this text change. Run lint/build as supporting checks where available.

## 9. Environment variables
None. No environment variables are added, removed, read, or given defaults.

## 10. Risks and mitigations
- **Risk:** The wording mismatch in the intent (`todo-react`) could cause a coder to edit a non-visible repository occurrence.  
  **Mitigation:** Target the actual visible `<h1>` in `src/App.jsx`, currently `TodoMatic`, and do not edit README, metadata, package name, or `index.html`.
- **Risk:** The single copy edit could be accompanied by formatting churn.  
  **Mitigation:** Require the final diff to contain only the intended text-node replacement.
- **Risk:** The repository has no automated test script.  
  **Mitigation:** Explicitly report that limitation, use lint/build when available, and perform focused rendered DOM/UI verification for AC-1 and AC-2.

## 11. Guidelines consulted
No relevant company guideline documents were found. The following guideline searches returned no results:
- `UI visible text title changes React accessibility testing requirements`
- `minimal UI wording copy change regression tests style layout behavior`

No project-memory conventions were found. The code index could not be searched because it requires re-indexing; relevant implementation and configuration files were therefore inspected from the preloaded run snapshot.

## 11. Out of scope
- Changing `index.html`'s `<title>`, package metadata, repository branding, or README content.
- Changing CSS, typography, spacing, layout, responsiveness, or component structure.
- Changing tasks, forms, filters, state, interactions, accessibility semantics, or any other behavior.
- Updating unrelated occurrences of `todo-react`, `TodoMatic`, or other branding.
- Adding test infrastructure, scripts, or dependencies for this one-line copy change.
