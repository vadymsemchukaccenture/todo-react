import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

function renderApp(tasks = [
  { id: "todo-0", name: "Eat", completed: true },
  { id: "todo-1", name: "Sleep", completed: false },
  { id: "todo-2", name: "Repeat", completed: false },
]) {
  return render(<App tasks={tasks} />);
}

function expectCounts(summary, heading) {
  expect(screen.getByText(summary, { exact: true })).toBeInTheDocument();
  const listHeading = screen.getByRole("heading", { name: heading });
  expect(listHeading).toBeInTheDocument();
  expect(screen.getByRole("list", { name: heading })).toBeInTheDocument();
}

describe("Task totals", () => {
  it("AC-1: shows totals and the All heading on initial render", () => {
    renderApp();
    expectCounts("2 active · 1/3 completed", "3 tasks remaining");
  });

  it("AC-2: retains global totals while switching all filters", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Show Active tasks" }));
    expectCounts("2 active · 1/3 completed", "2 tasks remaining");
    expect(screen.queryByRole("checkbox", { name: "Eat" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Show Completed tasks" }));
    expectCounts("2 active · 1/3 completed", "1 task remaining");
    expect(screen.getByRole("checkbox", { name: "Eat" })).toBeChecked();
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "Show All tasks" }));
    expectCounts("2 active · 1/3 completed", "3 tasks remaining");
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
  });

  it("AC-3: updates global totals when the new task is added, completed and deleted", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(screen.getByRole("textbox", { name: "What needs to be done?" }), "Walk dog");
    await user.click(screen.getByRole("button", { name: "Add" }));
    expectCounts("3 active · 1/4 completed", "4 tasks remaining");
    const row = screen.getByRole("checkbox", { name: "Walk dog" }).closest("li");
    expect(row).not.toBeNull();
    expect(within(row).getByRole("checkbox", { name: "Walk dog" })).not.toBeChecked();

    await user.click(within(row).getByRole("checkbox", { name: "Walk dog" }));
    expect(within(row).getByRole("checkbox", { name: "Walk dog" })).toBeChecked();
    expectCounts("2 active · 2/4 completed", "4 tasks remaining");

    await user.click(within(row).getByRole("button", { name: "Delete Walk dog" }));
    expect(screen.queryByRole("checkbox", { name: "Walk dog" })).not.toBeInTheDocument();
    expectCounts("2 active · 1/3 completed", "3 tasks remaining");
    expect(screen.getByRole("heading", { name: "3 tasks remaining" })).toHaveFocus();
  });

  it("AC-4: editing a completed task preserves its status and totals", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Edit Eat" }));
    await user.type(screen.getByRole("textbox", { name: "New name for Eat" }), "Breakfast");
    await user.click(screen.getByRole("button", { name: "Save new name for Eat" }));
    expect(screen.queryByRole("checkbox", { name: "Eat" })).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Breakfast" })).toBeChecked();
    expectCounts("2 active · 1/3 completed", "3 tasks remaining");
  });

  it("updates totals in both directions when a task is toggled twice", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("checkbox", { name: "Sleep" }));
    expectCounts("1 active · 2/3 completed", "3 tasks remaining");
    await user.click(screen.getByRole("checkbox", { name: "Sleep" }));
    expectCounts("2 active · 1/3 completed", "3 tasks remaining");
  });

  it("shows an empty filtered list without changing global totals", async () => {
    const user = userEvent.setup();
    renderApp([{ id: "only", name: "Only", completed: false }]);

    await user.click(screen.getByRole("button", { name: "Show Completed tasks" }));
    expectCounts("1 active · 0/1 completed", "0 tasks remaining");
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("shows singular and empty headings when deleting the last completed task", async () => {
    const user = userEvent.setup();
    renderApp([{ id: "done", name: "Done", completed: true }]);
    expectCounts("0 active · 1/1 completed", "1 task remaining");

    await user.click(screen.getByRole("button", { name: "Show Completed tasks" }));
    expectCounts("0 active · 1/1 completed", "1 task remaining");
    await user.click(screen.getByRole("button", { name: "Delete Done" }));
    expectCounts("0 active · 0/0 completed", "0 tasks remaining");
    expect(screen.getByRole("heading", { name: "0 tasks remaining" })).toHaveFocus();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("focuses the heading after deleting completed and active tasks, including the last task", async () => {
    const user = userEvent.setup();
    renderApp([
      { id: "done", name: "Done", completed: true },
      { id: "pending", name: "Pending", completed: false },
    ]);

    await user.click(screen.getByRole("button", { name: "Delete Done" }));
    expectCounts("1 active · 0/1 completed", "1 task remaining");
    expect(screen.getByRole("heading", { name: "1 task remaining" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Delete Pending" }));
    expectCounts("0 active · 0/0 completed", "0 tasks remaining");
    expect(screen.getByRole("heading", { name: "0 tasks remaining" })).toHaveFocus();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });
});
