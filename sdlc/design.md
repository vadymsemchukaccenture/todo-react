# Technical design: Add priority selection and labels to todo items

## 1. Overview

Add an accessible priority field to todo creation and display a text priority label on every todo. New todos accept only Low, Medium, or High, with Medium as the default. Existing in-memory todos with a missing or invalid priority continue to work and are consistently treated as Medium without mutating or migrating unrelated stored data.

The application remains a client-only React app; todos continue to live in component state and are not persisted.

Acceptance criterion mapping: AC-1 and AC-2 cover creation; AC-3 through AC-5 cover display and fallback during updates; AC-6 covers automated tests; AC-7 covers the existing build and lint validation.

## 2. Architecture changes

- Keep priority handling local to the existing React component/state architecture; do not add a data layer or external service.
- Add a small shared priority utility containing the accepted values, the Medium default, and a normalization function. The normalization boundary is used when creating a todo, rendering a todo, and applying an update to a todo.
- Extend `Form`'s controlled form state with a priority value and pass both the todo name and selected priority to the existing create callback.
- Extend the in-memory todo shape from `{ id, name, completed, ... }` to include `priority`, while retaining compatibility with objects lacking it.
- Preserve the current filtering, completion, editing, deletion, focus, and keyboard flows. No priority editing or priority-based list behavior is added.
- Add a native, labelled `<select>` for accessibility and a visible text label for each item; color is supplemental only.

Assumptions: the existing component callback and state patterns described in the intent remain the current architecture: `App` owns todos, `Form` creates them, and `Todo` renders/updates them. The repository's source index was unavailable during discovery, so implementers must retain the exact existing identifier and prop names while applying the named behavior below.

## 3. Files to create or modify

| File | Action | Purpose |
|---|---|---|
| `src/utils/priority.js` | Create | Define accepted priority values and the single normalization rule shared by form, state updates, and rendering. |
| `src/App.jsx` | Modify | Accept the selected priority during creation, store it on new todos, and normalize effective priority whenever an existing todo is updated. |
| `src/components/Form.jsx` | Modify | Add the controlled, accessible Low/Medium/High selector with Medium selected initially and after a successful submission. |
| `src/components/Todo.jsx` | Modify | Render a small visible label using a normalized priority without changing existing interactions. |
| `src/index.css` | Modify | Style the priority selector and text labels responsively, including clear focus and readable contrast. |
| `src/App.test.jsx` | Create | Add integration tests for selector options/default, creation with every priority, visible labels, legacy fallback, and fallback preservation across updates (covers AC-6). |
| `package.json` | Modify | Add a repeatable test script and the minimal test dependencies while preserving existing scripts. |
| `yarn.lock` | Modify | Lock the test dependencies introduced in `package.json`. |

## 4. Implementation plan

1. Create `src/utils/priority.js`.
   - Export `VALID_PRIORITIES` as the ordered array `['Low', 'Medium', 'High']`.
   - Export `DEFAULT_PRIORITY` as `'Medium'`.
   - Export `normalizePriority(value)`, returning `value` when it is included in `VALID_PRIORITIES` and `DEFAULT_PRIORITY` otherwise. Use exact case; values such as `null`, `undefined`, `''`, `'low'`, or other strings normalize to Medium.
   - Do not coerce values to strings or add aliases.

2. Update `src/components/Form.jsx`.
   - Add controlled state initialized to `DEFAULT_PRIORITY`; retain the existing todo-name state and submit behavior.
   - Render a label with text `Priority` associated through `htmlFor` and a native `<select>` with a unique stable id such as `new-todo-priority` and `name="priority"`.
   - Render one `<option>` in Low, Medium, High order from `VALID_PRIORITIES`; each option's `value` and visible text must be the exact priority string.
   - Keep the selector keyboard-native and enabled so standard arrow, Home/End, Enter/Space, and assistive-technology behavior is retained.
   - On submit, invoke the existing add/create callback with the existing name argument followed by `normalizePriority(priority)`. Use the callback's exact established prop name; for a new handler signature, the logical form is `addTask(name, priority)`.
   - Reset the priority state to `DEFAULT_PRIORITY` after the existing successful todo-creation flow resets the name. Preserve existing empty-name validation and focus behavior exactly; do not move focus to the selector.
   - If the callback is only executed for valid names, priority reset must happen only at that same success point.

3. Update `src/App.jsx`.
   - Import `normalizePriority`.
   - Change the existing add-todo handler to accept `(name, priority)` and construct the new todo with `priority: normalizePriority(priority)`. Preserve all existing fields and id-generation semantics.
   - Pass the updated handler to `Form`.
   - Keep legacy initial/supplied todo objects unchanged in state. Do not run a data migration merely because they lack priority.
   - Centralize or consistently apply the normalization when any todo field is updated: in the mapped update object, spread the existing todo, apply the requested changes, and finally set `priority: normalizePriority(changes.priority ?? todo.priority)`. This applies to completion and edit flows without changing their current values, focus, or event handling.
   - Ensure update handlers only normalize the matching todo. Deletion may remove the todo without normalization because no object remains; filtering must not alter state.
   - When a todo is passed to `Todo`, no pre-validation error is needed; `Todo` performs the rendering normalization boundary.

4. Update `src/components/Todo.jsx`.
   - Compute `const effectivePriority = normalizePriority(todo.priority)` (or the equivalent existing task variable) without mutating props/state.
   - Render a `<span>` in the todo's summary/display area with class `todo-priority todo-priority--low|medium|high` selected from `effectivePriority.toLowerCase()`, visible text exactly `effectivePriority`, and an accessible label such as `aria-label={\`Priority: ${effectivePriority}\`}`.
   - Place the label outside buttons and editable input controls so it cannot submit, toggle, or intercept existing actions. Keep the existing completion checkbox, edit field, save/cancel controls, delete behavior, focus management, and keyboard handlers unchanged.
   - If edits currently preserve all object fields by spreading the old todo, continue doing so; if the edit result is constructed explicitly, include `priority: effectivePriority`.

5. Update `src/index.css` without replacing existing selectors.
   - Style the selector with the form's existing control font, border, padding, minimum hit/focus target, and responsive wrapping so it does not overflow narrow screens.
   - Preserve the browser/native focus indication or provide an equally visible `:focus-visible` outline. Do not remove outlines without a replacement.
   - Style `.todo-priority` as a compact inline label with readable font size, sufficient padding, `white-space: nowrap`, and a border that remains understandable in forced/high-contrast modes.
   - Use distinct Low/Medium/High background or border colors only as an enhancement. The text itself always states the exact priority and is never replaced by an icon or color alone.
   - Keep the layout responsive by allowing the todo summary/form controls to wrap and by avoiding fixed widths smaller than the current mobile content area.

6. Update `package.json` and the lockfile.
   - Preserve all existing scripts and dependencies. Add a `test` script equivalent to `vitest run` if none exists; do not remove or alter existing build/lint scripts.
   - Add compatible development test dependencies for Vitest, jsdom, React Testing Library, and user-event. Choose versions compatible with the repository's existing Node version and React/Vite versions, then regenerate `yarn.lock` with the repository's package manager.
   - Run the existing test, build, and lint commands after implementation. Existing package commands remain authoritative; do not introduce a second package manager.

7. Add `src/App.test.jsx` as integration coverage using a jsdom test environment. Import React Testing Library and user-event and render the actual `App` component (with the existing initial-todos prop if supported).
   - Query the priority control by accessible role `combobox` and name `Priority`; assert options are exactly Low, Medium, High in that order and the selected value is Medium.
   - For each valid priority, enter a unique name, choose the priority, submit using the existing form control, and assert a newly rendered todo has a visible text label for that exact priority. Cover form state reset to Medium after the first submission where relevant.
   - Supply legacy objects with no priority and with invalid priority values, render them, and assert each displays Medium with no thrown render error.
   - Update a missing-priority todo through its existing edit and completion controls. Assert the edit/completion behavior still works and the item continues to display Medium after each update.
   - Use role/name queries for controls rather than class-name-only queries, and clean up rendered DOM between tests. Avoid persistence, network, timers, or external services.

## 5. Data model changes

Todos remain in-memory JavaScript objects. The effective shape is:

```js
{
  id: existingIdType,
  name: string,
  completed: boolean,
  priority: 'Low' | 'Medium' | 'High'
}
```

`priority` is present on todos created after this change. Existing objects may omit it or contain any invalid runtime value; effective reads normalize such values to `'Medium'`. No database, migration, storage schema, or persistence change is required. State updates to an existing legacy object materialize `priority: 'Medium'`, while untouched legacy objects may remain without that property in state.

## 6. API design

No new or changed network API is introduced. There are no routes or client/server entrypoints to configure.

Component contract examples:

```jsx
// User form contract
<Form addTask={(name, priority) => { /* App update */ }} />

// A valid creation call and resulting todo state item
addTask('Write project brief', 'High');
{
  id: 'generated-by-existing-id-strategy',
  name: 'Write project brief',
  completed: false,
  priority: 'High'
}
```

```jsx
// Legacy supplied input and effective rendering result
<Todo todo={{ id: 'legacy-1', name: 'Existing task', completed: false }} />
// Visible priority text: Medium
```

```jsx
// Invalid priority supplied at runtime is treated identically to missing priority
<Todo todo={{ id: 'legacy-2', name: 'Existing task', completed: false, priority: 'Urgent' }} />
// Visible priority text: Medium
```

## 7. Error handling

There are no HTTP endpoints, so no HTTP status/message contract is added. User-facing behavior is:

| Condition | Result |
|---|---|
| Missing, `null`, empty, unknown, differently-cased, or otherwise invalid todo priority is rendered | Normalize to Medium and display `Medium`; do not throw or show an error. |
| Invalid priority reaches the create handler through supplied/modified runtime data | Store Medium on the new todo; do not add a new accepted value. |
| Invalid or missing priority is present when a todo is completed or edited | Preserve the requested update, store/evaluate the effective priority as Medium, and keep normal behavior. |
| Todo name fails the existing form validation | Preserve the existing validation/message/focus behavior; do not create a todo or reset priority early. |
| Test/build/lint dependency or command failure | Return the actual tooling error; do not suppress it or weaken validation. Existing build and lint scripts remain the source of truth. |

## 8. Testing strategy

Automated coverage is required for these concrete cases:

1. **Selector contract (AC-1):** render the form; query the labelled combobox; assert option text/order is `Low`, `Medium`, `High` and the initial selected value is Medium.
2. **Low creation (AC-2):** enter a todo, select Low, submit, and assert the created item has a visible `Low` label.
3. **Medium creation (AC-2):** select Medium explicitly and assert the created item has a visible `Medium` label.
4. **High creation (AC-2):** select High and assert the created item has a visible `High` label.
5. **Default creation (AC-1, AC-2):** submit without changing the selector and assert the created item has a Medium label.
6. **Display behavior (AC-3):** render separate valid-priority todos and assert each exact priority text is visible once on its item.
7. **Missing legacy priority (AC-4):** render a todo with no `priority`; assert it renders normally and shows Medium.
8. **Invalid legacy priority (AC-4):** render an item with `priority: 'Urgent'` (or another invalid value); assert it renders normally and shows Medium.
9. **Legacy update (AC-5):** complete and edit missing-priority todos using the existing controls; assert completion/name behavior remains correct and the effective label remains Medium after each operation.
10. **Existing interaction regression:** at least one test combines priority creation with the existing keyboard form submission path, and existing completion/edit/delete/filter tests, if present, must remain green.

Validation commands: run the repository `test` script, existing `build` script, and existing `lint` script. Do not claim AC-7 if any command is unavailable or fails. Runtime probing is not applicable because no runtime-check-enabled section was supplied and this feature changes no endpoint.

## 9. Environment variables

None. The feature uses component state only and adds no environment-dependent configuration.

## 10. Risks and mitigations

- **Risk:** legacy objects can be updated by multiple handlers and accidentally lose the normalized priority. **Mitigation:** apply one normalization rule at the final stage of every state update, and integration-test completion and editing.
- **Risk:** invalid data could be normalized only during display and remain legacy data while an explicit update discards the fallback. **Mitigation:** normalize during rendering and when constructing an updated todo.
- **Risk:** the new selector could disrupt layout or focus order. **Mitigation:** use a native labelled control, keep it in the create form's normal DOM order, preserve submit focus code, use visible focus styles, and allow wrapping on narrow screens.
- **Risk:** color-only differentiation makes priority inaccessible. **Mitigation:** always display the exact priority text and use color only as an enhancement.
- **Risk:** test dependencies may be incompatible with the existing Node/Vite versions. **Mitigation:** select compatible versions based on `.nvmrc` and the existing package manifest, and verify via lockfile-backed test/build/lint runs.
- **Risk:** the unavailable code index prevents discovery of exact helper names. **Mitigation:** the design fixes behavior and file scope; the Coder must preserve existing prop and handler names while implementing the equivalent changes, without broad refactors.

## 11. Guidelines consulted

- None found — restricted knowledge searches `accessible form controls select labels color-independent status text React testing guidelines` and `frontend code quality CSS responsive UI wording priority labels security and automated testing` returned no documents. The design applies native labelled controls, non-color text, visible focus, responsive CSS, and isolated automated tests based on the supplied constraints and acceptance criteria.
- Repository-wide guidance: no `AGENTS.md`, accepted ADR, or guideline document was present in the supplied snapshot file list.

## 11. Out of scope

- Persisting todos or priorities through refreshes, local storage, or a backend.
- Priority-based filtering, sorting, editing, or any post-creation priority management.
- Additional priority values, icons, priority dashboards, or product workflows.
- Network endpoints, authentication, authorization, or environment configuration.
- Migrating or eagerly rewriting all existing in-memory todo objects.
- Refactoring unrelated React components, state behavior, or styling.
