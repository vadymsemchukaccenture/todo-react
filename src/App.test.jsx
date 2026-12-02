// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App.jsx";

const TASKS = [
  { id: "task-a", name: "Completed task", completed: true },
  { id: "task-b", name: "Visible task", completed: false },
  { id: "task-c", name: "Other task", completed: false },
];

afterEach(cleanup);

function renderApp(tasks = TASKS) {
  return render(<App tasks={tasks.map((task) => ({ ...task }))} />);
}

function getTaskRow(name) {
  return screen.getByText(name, { selector: "label" }).closest("li");
}

describe("todo title editing acceptance", () => {
  it("AC-1: pointer activation opens a pre-populated, focused title editor", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Edit Visible task" }));

    const input = screen.getByRole("textbox", {
      name: "New name for Visible task",
    });
    expect(input).toHaveValue("Visible task");
    expect(input).toHaveFocus();
  });

  it("AC-1: keyboard activation opens a pre-populated, focused title editor", async () => {
    const user = userEvent.setup();
    renderApp();
    const editButton = screen.getByRole("button", { name: "Edit Visible task" });
    editButton.focus();

    await user.keyboard("{Enter}");

    const input = screen.getByRole("textbox", {
      name: "New name for Visible task",
    });
    expect(input).toHaveValue("Visible task");
    expect(input).toHaveFocus();
  });

  it("AC-2: Save trims a valid title and closes the editor", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole("button", { name: "Edit Visible task" }));

    const input = screen.getByRole("textbox", {
      name: "New name for Visible task",
    });
    await user.clear(input);
    await user.type(input, "  Updated task  ");
    await user.click(screen.getByRole("button", { name: "Save new name for Visible task" }));

    expect(screen.queryByRole("textbox", { name: /New name/ })).not.toBeInTheDocument();
    expect(screen.getByText("Updated task", { selector: "label" })).toBeInTheDocument();
  });

  it("AC-3: Cancel discards the draft and closes without saving", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole("button", { name: "Edit Visible task" }));

    const input = screen.getByRole("textbox", {
      name: "New name for Visible task",
    });
    await user.clear(input);
    await user.type(input, "Discarded title");
    await user.click(screen.getByRole("button", { name: "Cancel renaming Visible task" }));

    expect(screen.queryByRole("textbox", { name: /New name/ })).not.toBeInTheDocument();
    expect(screen.getByText("Visible task", { selector: "label" })).toBeInTheDocument();
    expect(screen.queryByText("Discarded title")).not.toBeInTheDocument();
  });

  it("AC-4: empty and whitespace-only submissions preserve the title and remain correctable", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole("button", { name: "Edit Visible task" }));
    const input = screen.getByRole("textbox", {
      name: "New name for Visible task",
    });
    const save = screen.getByRole("button", { name: "Save new name for Visible task" });

    await user.clear(input);
    await user.click(save);
    expect(input).toBeInTheDocument();
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Enter a title with at least one non-space character.")).toBeInTheDocument();
    expect(screen.queryByText("Updated task")).not.toBeInTheDocument();

    await user.type(input, "   ");
    await user.click(save);
    expect(input).toHaveValue("   ");
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute(
      "aria-describedby",
      "task-b-validation-message",
    );

    await user.clear(input);
    await user.type(input, "Corrected task");
    await user.click(save);
    expect(screen.getByText("Corrected task", { selector: "label" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: /New name/ })).not.toBeInTheDocument();
  });

  it("AC-5: stable-ID title saving preserves completion, siblings, and the active filter", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole("button", { name: "Show Active tasks" }));
    const activeFilter = screen.getByRole("button", { name: "Show Active tasks" });

    expect(activeFilter).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("Completed task", { selector: "label" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Edit Visible task" }));
    const input = screen.getByRole("textbox", {
      name: "New name for Visible task",
    });
    await user.clear(input);
    await user.type(input, "Renamed active task");
    await user.click(screen.getByRole("button", { name: "Save new name for Visible task" }));

    expect(activeFilter).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Renamed active task", { selector: "label" })).toBeInTheDocument();
    expect(screen.getByText("Other task", { selector: "label" })).toBeInTheDocument();
    expect(screen.queryByText("Completed task", { selector: "label" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show All tasks" }));
    expect(within(getTaskRow("Renamed active task")).getByRole("checkbox")).not.toBeChecked();
    expect(within(getTaskRow("Completed task")).getByRole("checkbox")).toBeChecked();
    expect(screen.getByText("Other task", { selector: "label" })).toBeInTheDocument();
  });

  it("AC-6: Save and Cancel restore focus to the originating Edit button", async () => {
    const user = userEvent.setup();
    renderApp();
    const addButton = screen.getByRole("button", { name: "Add" });
    expect(addButton).not.toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Edit Visible task" }));
    let input = screen.getByRole("textbox", { name: "New name for Visible task" });
    await user.clear(input);
    await user.type(input, "Saved focus task");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Edit Saved focus task" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Edit Saved focus task" }));
    input = screen.getByRole("textbox", { name: "New name for Saved focus task" });
    await user.type(input, " draft");
    await user.click(screen.getByRole("button", { name: "Cancel renaming Saved focus task" }));
    expect(screen.getByRole("button", { name: "Edit Saved focus task" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Edit Other task" })).not.toHaveFocus();
  });

  it("regression: add, edit, complete, filter, and delete remain functional", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(screen.getByRole("textbox", { name: "What needs to be done?" }), "New task");
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText("New task", { selector: "label" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit New task" }));
    const editor = screen.getByRole("textbox", { name: "New name for New task" });
    await user.clear(editor);
    await user.type(editor, "Edited task");
    await user.keyboard("{Enter}");
    expect(screen.getByText("Edited task", { selector: "label" })).toBeInTheDocument();

    await user.click(within(getTaskRow("Edited task")).getByRole("checkbox"));
    expect(within(getTaskRow("Edited task")).getByRole("checkbox")).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Show Completed tasks" }));
    expect(screen.getByText("Edited task", { selector: "label" })).toBeInTheDocument();
    expect(screen.queryByText("Other task", { selector: "label" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show Active tasks" }));
    expect(screen.queryByText("Edited task", { selector: "label" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show All tasks" }));
    await user.click(screen.getByRole("button", { name: "Delete Edited task" }));
    expect(screen.queryByText("Edited task", { selector: "label" })).not.toBeInTheDocument();
  });

  it("regression: Escape leaves the existing title editor open", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole("button", { name: "Edit Visible task" }));
    const input = screen.getByRole("textbox", { name: "New name for Visible task" });
    await user.type(input, " changed");
    await user.keyboard("{Escape}");

    expect(input).toBeInTheDocument();
    expect(input).toHaveValue("Visible task changed");
  });

  it("acceptance smoke: normal application entry point has the first-level heading My Todo App", () => {
    renderApp();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^My Todo App$/);
  });
});
