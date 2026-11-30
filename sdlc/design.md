# Technical design: Change the visible application title

## 1. Overview

Change the application’s visible page heading to exactly `My Todo App`. The repository’s current rendered heading is `TodoMatic` in the `<h1>` within `src/App.jsx`; although the intent names the old text as `todo-react`, the acceptance criterion and desired replacement text are unambiguous, so the existing visible heading is the element to update. No functional or visual behavior changes are required.

## 2. Architecture changes

No system-level architecture changes are required. This is a single text-only change in the existing React component tree. The `<h1>` element, its location, semantic level, and surrounding structure remain unchanged. Do not update the package name, HTML document title, README, homepage URL, Vite base, or any other non-visible occurrence of `todo-react`.

## 3. Files to create or modify

| File | Action | Purpose |
|---|---|---|
| `src/App.jsx` | MODIFY | Replace only the text content of the existing visible `<h1>` heading with `My Todo App`. |

No test file is required or should be added for this copy-only change: the repository has no test script, test framework, or testing-library dependency, and adding them would violate the minimal-scope constraint. The existing lint and build commands are the relevant available verification commands.

## 4. Implementation plan

1. Open `src/App.jsx` and locate the component return markup.
2. Change the existing `<h1>TodoMatic</h1>` text node to `<h1>My Todo App</h1>`.
3. Do not alter the `<h1>` element, attributes, class names, parent markup, component imports, hooks, task data, event handlers, styles, or adjacent visible text.
4. From the target repository root, install/use the existing dependencies as the environment permits, then run `yarn lint` and `yarn build` (or their npm command equivalents only if dependencies were installed with npm).
5. Run the normal development server or production preview and inspect the rendered page. Confirm the top-level heading is exactly `My Todo App` and that the form, filters, task-count heading, task list, and task behavior remain unchanged.
6. Review the resulting diff and ensure its only production-code change is the `<h1>` text replacement. There is no declared `test` script to run; report that no automated test suite is configured rather than adding test infrastructure.

## 5. Data model changes

Not applicable. No state, props, task objects, persistence, schema, or relationships change.

## 6. API design

Not applicable. No endpoint, network request, client-side API call, routing, or integration changes are involved. The rendered heading remains part of the existing local React component output.

## 7. Error handling

Not applicable. This copy-only change introduces no failure states, validation, request handling, or HTTP responses. Build or lint failures must be addressed only if caused by this edit; existing unrelated failures must be reported without broadening scope.

## 8. Testing strategy

Acceptance-criterion verification:

- **AC-1:** Render the application with its normal entry point and inspect the first-level heading. Assert manually that its exact text is `My Todo App`, with capitalization and spacing preserved.
- **AC-2:** Review the code diff and rendered UI. The diff must contain no changes other than the heading text in `src/App.jsx`; the form, filters, `remaining` count, task list, styles, layout, and interactions must be visually and functionally unchanged. Exercise adding, editing, completing, deleting, and filtering a task as a regression smoke check if dependencies are available.
- **AC-3:** Run the relevant configured checks: `yarn lint` and `yarn build`. They must complete successfully. `package.json` contains no `test` script and the repository contains no test suite or test runner, so an automated test command is not available and must not be silently represented as run or passing. If a project-level test command is introduced by downstream configuration, run it in addition to lint and build.

If verification cannot run because dependencies or tooling are unavailable, report that fact explicitly; do not modify package configuration merely to make this text-only change verifiable.

## 9. Environment variables

None. This change does not read, add, remove, or alter environment variables and has no configurable default.

## 10. Risks and mitigations

- **Risk:** Updating a non-visible occurrence instead of the rendered heading. **Mitigation:** Modify only the `<h1>` text node in `src/App.jsx`; leave `package.json`, `index.html`, Vite configuration, and documentation unchanged.
- **Risk:** Accidental whitespace or structural changes alter layout or accessibility semantics. **Mitigation:** Preserve the complete JSX element and replace only its child text.
- **Risk:** The intent references `todo-react`, while the actual rendered heading is `TodoMatic`. **Mitigation:** Apply the explicitly requested final text to the sole visible top-level application heading identified in the component; do not rename project metadata to reconcile stale wording.
- **Risk:** No automated tests are configured, so regressions cannot be caught by a test suite. **Mitigation:** Keep the diff text-only, run lint/build, and perform the focused rendered smoke checks listed in section 8.

## 11. Guidelines consulted

No relevant company-guideline documents were found. Knowledge-base queries run: `UI visible text title branding wording changes minimal no behavior change accessibility`; `frontend testing React rendered text regression tests coding standards`; `accessibility heading text semantic headings UI copy change`.

Repository guidance consulted: `README.md` and `CONTRIBUTING.md`. The design follows the available lint/build commands and preserves the existing semantic `<h1>` element.

## 11. Out of scope

- Changing the HTML document `<title>`, package name, repository branding, deployment homepage, or Vite base path.
- Changing CSS, layout, typography, colors, spacing, responsiveness, or component structure.
- Changing task behavior, state management, forms, filters, accessibility roles, focus behavior, or any other visible copy.
- Adding a test framework, testing dependencies, test scripts, or unrelated regression tests.
- Updating documentation or non-visible occurrences of `todo-react`.
