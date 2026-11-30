# Change the visible application title to “My Todo App”

### Goal

Update the application’s visible title text from “todo-react” to “My Todo App”.

### Scope

- Locate the visible title rendering.
- Replace only the displayed text “todo-react” with “My Todo App”.
- Run the relevant tests after the change.

### Constraints

- Keep the implementation minimal.
- Do not change styles, layout, behavior, or any other content.
- Do not change configuration, metadata, or non-visible occurrences unless required to update the visible title.

### Acceptance criteria

- AC-1: Given the application is rendered, When the page is viewed, Then the visible title reads “My Todo App”.
- AC-2: Given the visible title has been updated, When the rendered application is inspected, Then all styles, layout, behavior, and other visible content remain unchanged.
- AC-3: Given the change is implemented, When the relevant tests are run, Then they pass.

### Non-goals

- Redesigning the interface.
- Changing application behavior or functionality.
- Updating unrelated text, metadata, or branding.
