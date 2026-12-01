# Add priority selection and labels to todo items

### Goal

Users can assign and see a Low, Medium, or High priority for each todo item, with backward compatibility for todo data that has no priority.

### Scope

- Add an accessible priority selector to the create-todo form with Low, Medium, and High choices and Medium selected by default.
- Pass the selected priority through todo creation and store it on the new in-memory todo object.
- Display a small, readable priority label on each todo item.
- Treat any existing or supplied todo whose priority is missing or invalid as Medium when rendering or updating it, without requiring a data migration.
- Add styling for the selector and priority labels while preserving existing responsive behavior.
- Add or update automated tests covering creation with each priority, the default priority, display behavior, and the legacy fallback to Medium.

### Constraints

- Use the repository's existing React component and state patterns; in the indexed snapshot at commit 5318efde9e, todos are managed as in-memory state in `src/App.jsx` and rendered by `src/components/Form.jsx` and `src/components/Todo.jsx`.
- Keep the accepted todo priority values limited to Low, Medium, and High.
- Preserve existing todo creation, filtering, completion, editing, deletion, keyboard, and focus behavior.
- Use accessible controls and ensure priority remains understandable without relying only on color.

### Acceptance criteria

- AC-1: Given the create-todo form is visible, When the user opens the priority control, Then Low, Medium, and High are available and Medium is selected by default.
- AC-2: Given the user enters a todo name and selects any valid priority, When the user submits the form, Then the new todo is added with that selected priority.
- AC-3: Given a todo with Low, Medium, or High priority is displayed, When the todo list renders, Then the item shows a small text label containing its exact priority.
- AC-4: Given an existing or supplied todo has no priority or an invalid priority, When that todo is rendered, Then it is displayed and treated as Medium priority without an error.
- AC-5: Given an existing todo is treated as Medium because its priority is missing, When that todo is completed, edited, or otherwise updated, Then its other todo behavior continues to work and its effective priority remains Medium.
- AC-6: Given the priority behavior is covered by automated tests, When the test suite runs, Then tests verify selector choices, the Medium default, creation for each priority, visible labels, and the legacy fallback.
- AC-7: Given the updated app is built and linted, When validation commands run, Then the build and lint checks pass.

### Non-goals

- Persisting todos or priorities across browser refreshes or adding local storage or a backend.
- Adding priority-based filtering, sorting, editing, or dedicated priority management after creation.
- Introducing additional priority values, icons, or product-level workflows beyond the requested label display.
