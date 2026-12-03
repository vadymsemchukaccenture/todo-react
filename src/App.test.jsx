import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

const INITIAL_TASKS = [
  { id: "todo-0", name: "Eat", completed: true },
  { id: "todo-1", name: "Sleep", completed: false },
  { id: "todo-2", name: "Repeat", completed: false },
];

function renderApp() {
  return render(<App tasks={INITIAL_TASKS} />);
}

describe("Todo application", () => {
  it("renders the initial task list and remaining-task counter", () => {
    renderApp();

    expect(screen.getByRole("heading", { name: "TodoMatic" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Eat" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Sleep" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Repeat" })).not.toBeChecked();
    expect(screen.getByRole("heading", { name: "3 tasks remaining" })).toBeInTheDocument();
  });

  it("creates a task", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(screen.getByRole("textbox", { name: "What needs to be done?" }), "Walk");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByRole("checkbox", { name: "Walk" })).not.toBeChecked();
    expect(screen.getByRole("heading", { name: "4 tasks remaining" })).toBeInTheDocument();
  });

  it("completes a task", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("checkbox", { name: "Sleep" }));

    expect(screen.getByRole("checkbox", { name: "Sleep" })).toBeChecked();
  });

  it("deletes a task", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Delete Sleep" }));

    expect(screen.queryByRole("checkbox", { name: "Sleep" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "2 tasks remaining" })).toBeInTheDocument();
  });

  it("edits a task", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Edit Eat" }));
    const editField = screen.getByRole("textbox", { name: "New name for Eat" });
    await user.type(editField, "Breakfast");
    await user.click(screen.getByRole("button", { name: "Save new name for Eat" }));

    expect(screen.queryByRole("checkbox", { name: "Eat" })).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Breakfast" })).toBeChecked();
  });

  it("filters tasks by active and completed status", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Show Active tasks" }));
    expect(screen.queryByRole("checkbox", { name: "Eat" })).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Sleep" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Repeat" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "2 tasks remaining" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show Completed tasks" }));
    const list = screen.getByRole("list");
    expect(within(list).getByRole("checkbox", { name: "Eat" })).toBeChecked();
    expect(within(list).queryByRole("checkbox", { name: "Sleep" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "1 task remaining" })).toBeInTheDocument();
  });
});
