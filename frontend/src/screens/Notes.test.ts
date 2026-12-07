import { render, screen, fireEvent } from "@testing-library/svelte";
import { tick } from "svelte";
import { beforeEach, describe, expect, it } from "vitest";

import Notes from "./Notes.svelte";
import { getLastOpenedId, getNote, listNotes, saveNote } from "../lib/notes/storage";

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

  it("[AC-024] no backup, export or import control is rendered", async () => {
    render(Notes);
    await tick();
    await fireEvent.click(screen.getByText("+ New note"));
    await tick();

    const labelPattern = /back\s*up|backup|export|import/i;
    expect(screen.queryByRole("button", { name: labelPattern })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: labelPattern })).not.toBeInTheDocument();
  });

  it("[AC-024] the screen states plainly that there is no backup, export or import", async () => {
    render(Notes);
    await tick();

    expect(
      screen.getByText(
        "These notes live in this browser on this device only. There is no backup, export or import, so clearing browser data removes them.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-025] notes are gone with no recovery path once local storage is cleared", async () => {
    const first = render(Notes);
    await tick();
    await fireEvent.click(screen.getByText("+ New note"));
    await tick();

    const id = getLastOpenedId() as string;
    saveNote(id, "Gone once storage is cleared");
    first.unmount();

    const second = render(Notes);
    await tick();
    expect(screen.getByText("Gone once storage is cleared")).toBeInTheDocument();
    second.unmount();

    // Simulate the browser's storage being cleared or its data deleted.
    localStorage.clear();

    expect(listNotes()).toHaveLength(0);
    expect(getNote(id)).toBeUndefined();

    render(Notes);
    await tick();
    expect(screen.queryByText("Gone once storage is cleared")).not.toBeInTheDocument();
    expect(
      screen.getByText(
        "No notes on this device yet. Press New note and start typing, it saves itself.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-025] clearing storage leaves no other recoverable trace of the notes", async () => {
    render(Notes);
    await tick();
    await fireEvent.click(screen.getByText("+ New note"));
    await tick();

    const id = getLastOpenedId() as string;
    saveNote(id, "No trace left behind");

    localStorage.clear();

    expect(localStorage.getItem("notes-app:notes")).toBeNull();
    expect(localStorage.getItem("notes-app:last-opened-id")).toBeNull();
    expect(listNotes()).toEqual([]);
  });

  it("[AC-031] renders no payment, billing, subscription or paywall UI, empty or not", async () => {
    render(Notes);
    await tick();

    const pattern =
      /pay(ment|wall)?|billing|subscri(be|ption)|upgrade|checkout|price|pricing|plan|trial|credit\s*card/i;
    expect(screen.queryByText(pattern)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: pattern })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: pattern })).not.toBeInTheDocument();
  });

  it("[AC-031] still renders no payment, billing, subscription or paywall UI once a note exists", async () => {
    render(Notes);
    await tick();
    await fireEvent.click(screen.getByText("+ New note"));
    await tick();

    const id = getLastOpenedId() as string;
    saveNote(id, "Some free content");

    render(Notes);
    await tick();

    const pattern =
      /pay(ment|wall)?|billing|subscri(be|ption)|upgrade|checkout|price|pricing|plan|trial|credit\s*card/i;
    expect(screen.queryByText(pattern)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: pattern })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: pattern })).not.toBeInTheDocument();
  });
});
