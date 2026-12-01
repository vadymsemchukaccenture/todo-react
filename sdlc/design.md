# Technical design: Update visible app title to My Todo App

## 1. Overview

Update the existing visible page heading from `TodoMatic` to `My Todo App`. The implementation must preserve the heading element, its position, styling, and all todo behavior. The repository’s package and README use `todo-react`, but those are project metadata/documentation and are not the visible in-application title.

## 2. Architecture changes

No architecture changes are required. The feature is a literal copy replacement inside the existing `App` React component; no component API, state, dependency, routing, build configuration, or integration changes are needed.

## 3. Files to create or modify

| File | Action | Purpose |
|---|---|---|
| `src/App.jsx` | MODIFY | Replace the existing visible `<h1>` text `TodoMatic` with `My Todo App` while preserving the element and all surrounding JSX. |

No test file is included because the indexed repository contains no automated test files and `package.json` declares no test script. Do not create a new test harness for this copy-only change. If a currently unindexed test with a title assertion is discovered during implementation, updating its expectation is within the stated scope, but no such file is part of the known deliverables.

## 4. Implementation plan

1. In `src/App.jsx`, locate the returned `<h1>` within the `.todoapp` container.
2. Replace only its static text node: change `TodoMatic` to `My Todo App`.
3. Preserve the `<h1>` element, container structure, component props, task state, event handlers, filter rendering, CSS classes, and all other text.
4. Do not modify `package.json`, `index.html`, README content, styles, or any project metadata: the requested scope is the visible application title, and `App.jsx` is its rendering source.
5. Review the diff to confirm that the only production-code change is the heading text literal.
6. If dependencies are available, run the declared `build` and `lint` scripts; record that the automated test criterion could not be executed if no test script or test files are available.

## 5. Data model changes

Not applicable. No persistent or in-memory data model, task shape, state field, identifier, relationship, or constraint changes.

## 6. API design

Not applicable. No endpoint or client request is added or changed. The title is rendered directly by `src/App.jsx`, so there is no server, route, proxy, or routing configuration to update. There is no request/response example for this UI-only copy change.

## 7. Error handling

No new error paths are introduced and all existing behavior remains unchanged. The implementation must not add a fallback, exception, notification, or HTTP error response. Failure to render the intended title is a regression to detect through verification, not a new application error to handle.

## 8. Testing strategy

Verify the following after implementation:

- **AC-1:** Render the app and assert that the single visible page heading (`h1`) reads exactly `My Todo App`; verify the prior visible `TodoMatic` heading is absent.
- **AC-2:** Confirm the heading remains the first child of the existing `.todoapp` container and retains its existing element/class/layout context. Exercise the existing add, complete, edit, filter, delete, and task-count interactions and confirm their results and all non-title text remain unchanged.
- **AC-3:** If an applicable automated suite exists when the change is applied, update only title-specific expected text and run the suite. For this indexed revision, no test file or `test` script exists, so AC-3 has no executable automated expectation. Run `yarn build` and `yarn lint` when dependencies are installed to catch compile and JSX regressions.
- Inspect the diff to ensure `package.json`, `index.html`, README, styling, and todo interaction code are unchanged.

## 9. Environment variables

Not applicable. This feature does not add, remove, read, or change any environment variable, and no default value is required.

## 10. Risks and mitigations

- **Risk: metadata is changed instead of the page heading.** **Mitigation:** edit only the static `<h1>` text in `src/App.jsx`; leave package, README, and browser-document metadata unchanged.
- **Risk: JSX restructuring changes layout or behavior.** **Mitigation:** perform a one-literal replacement and preserve the full surrounding component structure.
- **Risk: title-specific automated expectations are missed.** **Mitigation:** note that no test files or test command exist in the indexed revision and require any discovered title assertion to be updated from the old visible text to `My Todo App`.
- **Risk: existing todo interactions regress.** **Mitigation:** keep state and event-handler code byte-for-byte unchanged and run build/lint plus manual interaction regression checks where tooling is available.

## 11. Guidelines consulted

- **No applicable guideline found.** Queries run: `visible application title UI wording content change look and feel accessibility` and `software testing requirements UI text changes naming regression security`. The knowledge-base search returned no applicable UX, accessibility, testing, security, or naming document; candidate guideline identifiers were unavailable or access-denied, so no additional rule could be applied.

## 11. Out of scope

- Renaming the repository, package, project documentation, or other `todo-react` metadata.
- Updating the browser-tab title in `index.html` because it is metadata and not the visible in-page application heading.
- Redesigning, restyling, repositioning, or refactoring the heading or component.
- Changing task behavior, task data, filters, accessibility attributes, layout, or styling.
- Adding localization, configuration, dependencies, a title component, or a new test framework.
