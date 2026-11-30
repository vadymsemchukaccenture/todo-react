import "@testing-library/jest-dom/vitest";
import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

async function renderApplication() {
  vi.resetModules();
  document.body.innerHTML = '<div id="root"></div>';
  await import("./main.jsx");
  return screen.findByRole("heading", { level: 1 });
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

describe("application rendered regression", () => {
  it("AC-1: renders the normal entry point with the exact first-level heading", async () => {
    const heading = await renderApplication();

    expect(heading.textContent).toBe("My Todo App");
    expect(heading.tagName).toBe("H1");
  });

  it("AC-2: keeps the form, filters, task list, and semantic layout rendered", async () => {
    await renderApplication();

    const application = document.querySelector(".todoapp");
    const heading = screen.getByRole("heading", { level: 1 });
    const form = screen.getByRole("button", { name: /^Add$/ }).closest("form");
    const taskHeading = document.getElementById("list-heading");
    const taskList = screen.getByRole("list");

    expect(application).toHaveClass("stack-large");
    expect(heading).toBeVisible();
    expect(form).toContainElement(screen.getByRole("textbox"));
    expect(screen.getByRole("button", { name: /All tasks/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /Active tasks/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /Completed tasks/i })).toBeVisible();
    expect(taskHeading).toBeVisible();
    expect(taskList).toBeVisible();
    expect(within(taskList).getAllByRole("listitem").length).toBeGreaterThan(0);
    expect(document.querySelectorAll("h1")).toHaveLength(1);
  });

  it("AC-2: add, edit, complete, filter, and delete a task in the rendered UI", async () => {
    const user = userEvent.setup();
    await renderApplication();

    await user.type(screen.getByRole("textbox"), "Regression task");
    await user.click(screen.getByRole("button", { name: /^Add$/ }));

    let item = screen
      .getByRole("checkbox", { name: /Regression task/ })
      .closest("li");
    expect(item).not.toBeNull();
    await user.click(within(item).getByRole("button", { name: /Edit Regression task/ }));

    const editInput = within(item).getByRole("textbox");
    await user.clear(editInput);
    await user.type(editInput, "Updated regression task");
    await user.click(within(item).getByRole("button", { name: /Save/ }));

    item = screen
      .getByRole("checkbox", { name: /Updated regression task/ })
      .closest("li");
    const completed = within(item).getByRole("checkbox", {
      name: /Updated regression task/,
    });
    await user.click(completed);
    expect(completed).toBeChecked();

    await user.click(screen.getByRole("button", { name: /Active tasks/i }));
    expect(
      screen.queryByRole("checkbox", { name: /Updated regression task/ }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Completed tasks/i }));
    expect(
      screen.getByRole("checkbox", { name: /Updated regression task/ }),
    ).toBeVisible();

    await user.click(screen.getByRole("button", { name: /All tasks/i }));
    item = screen
      .getByRole("checkbox", { name: /Updated regression task/ })
      .closest("li");
    await user.click(
      within(item).getByRole("button", { name: /Delete Updated regression task/ }),
    );

    expect(
      screen.queryByRole("checkbox", { name: /Updated regression task/ }),
    ).not.toBeInTheDocument();
    expect(document.getElementById("list-heading")).toHaveFocus();
  });
});
