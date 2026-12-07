import { render } from "@testing-library/svelte";
import { tick } from "svelte";
import { describe, expect, it } from "vitest";

import App from "./App.svelte";
import { go, location } from "./lib/router.svelte";

describe("App", () => {
  it("renders a screen inside the app shell and shows its menu", async () => {
    go("/notes");
    const { container } = render(App);
    await tick();
    expect(container.textContent).toContain("Notes");
  });

  it("[AC-026] opening the app at its root goes straight to the notes, with no login step", async () => {
    go("/", true);
    const { container, queryByText } = render(App);
    await tick();

    // No login, registration, or password prompt anywhere in the shell.
    expect(queryByText(/log ?in/i)).toBeNull();
    expect(queryByText(/sign ?in/i)).toBeNull();
    expect(queryByText(/register/i)).toBeNull();
    expect(queryByText(/password/i)).toBeNull();
    expect(container.querySelector('input[type="password"]')).toBeNull();

    // It lands on the notes screen, with no login/registration en route.
    expect(location.path).toBe("/notes");
    expect(container.textContent).toContain("Notes");
  });

  it("[AC-027] the shell has no sign-in or authentication control for anyone opening the app", async () => {
    go("/notes", true);
    const { container } = render(App);
    await tick();

    expect(container.querySelector('[data-testid*="login"]')).toBeNull();
    expect(container.querySelector('[data-testid*="signin"]')).toBeNull();
    expect(container.querySelector('[data-testid*="auth"]')).toBeNull();
    expect(container.querySelector("form")).toBeNull();
  });
});
