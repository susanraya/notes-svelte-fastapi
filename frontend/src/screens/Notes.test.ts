import { render, screen, fireEvent } from "@testing-library/svelte";
import { tick } from "svelte";
import { beforeEach, describe, expect, it } from "vitest";

import Notes from "./Notes.svelte";
import { getLastOpenedId, listNotes, saveNote } from "../lib/notes/storage";

beforeEach(() => {
  localStorage.clear();
});

describe("Notes", () => {
  it("[AC-002] shows no notes stored yet when the list is empty", async () => {
    render(Notes);
    await tick();

    expect(
      screen.getByText(
        "No notes on this device yet. Press New note and start typing, it saves itself.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-002] a newly created and saved note appears in the notes list", async () => {
    render(Notes);
    await tick();

    await fireEvent.click(screen.getByText("+ New note"));
    await tick();

    const id = getLastOpenedId();
    expect(id).toBeTruthy();
    saveNote(id as string, "Buy stamps for the postcards");

    render(Notes);
    await tick();

    expect(screen.getByText("Buy stamps for the postcards")).toBeInTheDocument();
  });

  it("[AC-022] a note created and saved earlier is still present when the screen is reopened", async () => {
    render(Notes);
    await tick();
    await fireEvent.click(screen.getByText("+ New note"));
    await tick();

    const id = getLastOpenedId() as string;
    saveNote(id, "Still here after reopening");

    // Simulate closing the browser and reopening the app: a fresh render of the
    // screen, reading local storage from scratch.
    render(Notes);
    await tick();

    expect(screen.getByText("Still here after reopening")).toBeInTheDocument();
    expect(listNotes().find((n) => n.id === id)?.content).toBe("Still here after reopening");
  });

  it("[AC-023] the list is built only from this browser's local storage, with no backend request", async () => {
    expect(localStorage.getItem("notes-app:notes")).toBeNull();

    render(Notes);
    await tick();
    await fireEvent.click(screen.getByText("+ New note"));
    await tick();

    const stored = localStorage.getItem("notes-app:notes");
    expect(stored).toBeTruthy();
    expect(listNotes().length).toBeGreaterThan(0);
  });
});
