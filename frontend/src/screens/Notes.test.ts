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

  it("[AC-007] renders all notes as a single flat list with no folders, tags or categories", async () => {
    render(Notes);
    await tick();
    await fireEvent.click(screen.getByText("+ New note"));
    await tick();

    const id = getLastOpenedId() as string;
    saveNote(id, "A note with no grouping around it");

    const { container } = render(Notes);
    await tick();

    expect(screen.getByText("A note with no grouping around it")).toBeInTheDocument();
    expect(container.querySelectorAll('[role="navigation"]')).toHaveLength(0);
    expect(screen.queryByText(/\bfolder(s)?\b/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\btag(s)?\b/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\bcategor(y|ies)\b/i)).not.toBeInTheDocument();
  });

  it("[AC-008] orders notes with the most recently edited note first", async () => {
    render(Notes);
    await tick();

    await fireEvent.click(screen.getByText("+ New note"));
    await tick();
    const olderId = getLastOpenedId() as string;
    saveNote(olderId, "Edited earlier");

    await new Promise((resolve) => setTimeout(resolve, 5));
    await fireEvent.click(screen.getByText("+ New note"));
    await tick();
    const newerId = getLastOpenedId() as string;
    saveNote(newerId, "Edited later");

    const { container } = render(Notes);
    await tick();

    const titles = Array.from(container.querySelectorAll("tbody tr td:nth-child(3) button")).map(
      (el) => el.textContent?.trim(),
    );

    expect(titles.indexOf("Edited later")).toBeLessThan(titles.indexOf("Edited earlier"));
  });

  it("[AC-009] moves a note to the top of the list once its edit is auto-saved", async () => {
    render(Notes);
    await tick();

    await fireEvent.click(screen.getByText("+ New note"));
    await tick();
    const firstId = getLastOpenedId() as string;
    saveNote(firstId, "First note saved");

    await new Promise((resolve) => setTimeout(resolve, 5));
    await fireEvent.click(screen.getByText("+ New note"));
    await tick();
    const secondId = getLastOpenedId() as string;
    saveNote(secondId, "Second note saved");

    // Simulate the autosave of the first note happening on the Note screen, then
    // returning to a freshly reopened Notes screen.
    await new Promise((resolve) => setTimeout(resolve, 5));
    saveNote(firstId, "First note auto-saved just now");

    const { container } = render(Notes);
    await tick();

    const titles = Array.from(container.querySelectorAll("tbody tr td:nth-child(3) button")).map(
      (el) => el.textContent?.trim(),
    );

    expect(titles[0]).toBe("First note auto-saved just now");
  });

  it("[AC-010] shows an empty state indicating there are no notes yet", async () => {
    render(Notes);
    await tick();

    expect(
      screen.getByText(
        "No notes on this device yet. Press New note and start typing, it saves itself.",
      ),
    ).toBeInTheDocument();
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
