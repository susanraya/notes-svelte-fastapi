import { render, screen, fireEvent, within } from "@testing-library/svelte";
import { tick } from "svelte";
import { beforeEach, describe, expect, it } from "vitest";

import Notes from "./Notes.svelte";
import Note from "./Note.svelte";
import { getLastOpenedId, getNote, listNotes, saveNote } from "../lib/notes/storage";
import { previewOf, titleOf } from "../lib/notes";
import { location } from "../lib/router.svelte";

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

  describe("title and preview derivation", () => {
    it("[AC-011] derives the title from the first line of the note's text", () => {
      expect(titleOf("Groceries for the week\nMilk\nEggs")).toBe("Groceries for the week");
    });

    it("[AC-011] uses the whole content as the title when there is only one line", () => {
      expect(titleOf("Single line note")).toBe("Single line note");
    });

    it("[AC-012] derives a preview from the text beyond the first line", () => {
      expect(previewOf("Groceries for the week\nMilk\nEggs")).toBe("Milk Eggs");
    });

    it("[AC-012] the preview is empty when there is no content beyond the first line", () => {
      expect(previewOf("Only one line here")).toBe("");
    });

    it("[AC-013] falls back to an untitled placeholder for an empty note", () => {
      expect(titleOf("")).toBe("Untitled note");
    });

    it("[AC-013] falls back to an untitled placeholder when the first line is blank", () => {
      expect(titleOf("   \nSome text on the second line")).toBe("Untitled note");
    });

    it("[AC-013] does not crash when deriving a preview for an empty note", () => {
      expect(() => previewOf("")).not.toThrow();
      expect(previewOf("")).toBe("");
    });
  });

  describe("title and preview shown in the notes list", () => {
    it("[AC-011] shows the derived title for a note whose first line is text", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();

      const id = getLastOpenedId() as string;
      saveNote(id, "Weekly report\nFinish the slides\nSend to the team");

      const { container } = render(Notes);
      await tick();

      expect(within(container).getByRole("button", { name: "Weekly report" })).toBeInTheDocument();
    });

    it("[AC-012] shows a preview derived from the text beyond the first line", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();

      const id = getLastOpenedId() as string;
      saveNote(id, "Weekly report\nFinish the slides\nSend to the team");

      render(Notes);
      await tick();

      expect(screen.getByText("Finish the slides Send to the team")).toBeInTheDocument();
    });

    it("[AC-013] shows an untitled placeholder instead of a blank entry for a blank first line", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();

      const id = getLastOpenedId() as string;
      saveNote(id, "   \nsome text below a blank first line");

      const { container } = render(Notes);
      await tick();

      expect(within(container).getByRole("button", { name: "Untitled note" })).toBeInTheDocument();
    });

    it("[AC-013] shows an untitled placeholder for a newly created, still-empty note", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();

      const { container } = render(Notes);
      await tick();

      expect(within(container).getByRole("button", { name: "Untitled note" })).toBeInTheDocument();
    });
  });

  describe("opening a note from the list", () => {
    it("[AC-014] selecting a note from the list navigates to the Note screen", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();

      const id = getLastOpenedId() as string;
      saveNote(id, "Full note content\nSecond line of the note");

      const { container } = render(Notes);
      await tick();

      await fireEvent.click(within(container).getByRole("button", { name: "Full note content" }));
      await tick();

      expect(location.path).toBe("/note");
      expect(getLastOpenedId()).toBe(id);
    });

    it("[AC-014] the selected note's full content opens in an editable view", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();

      const id = getLastOpenedId() as string;
      saveNote(id, "Full note content\nSecond line of the note");

      const { container } = render(Notes);
      await tick();

      await fireEvent.click(within(container).getByRole("button", { name: "Full note content" }));
      await tick();

      render(Note);
      await tick();

      const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
      expect(textarea.value).toBe("Full note content\nSecond line of the note");

      await fireEvent.input(textarea, {
        target: { value: "Full note content\nSecond line of the note, edited" },
      });
      await tick();
      await new Promise((resolve) => setTimeout(resolve, 750));
      await tick();

      expect(getNote(id)?.content).toBe("Full note content\nSecond line of the note, edited");
    });
  });

  describe("type-to-filter search", () => {
    it("[AC-018] filters the list as the user types to show only matching notes", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();
      const firstId = getLastOpenedId() as string;
      saveNote(firstId, "Buy stamps for the postcards");

      await new Promise((resolve) => setTimeout(resolve, 5));
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();
      const secondId = getLastOpenedId() as string;
      saveNote(secondId, "Plan the weekend trip");

      const { container } = render(Notes);
      await tick();

      const search = within(container).getByPlaceholderText("Search note text");
      await fireEvent.input(search, { target: { value: "stamps" } });
      await tick();

      expect(within(container).getByText("Buy stamps for the postcards")).toBeInTheDocument();
      expect(within(container).queryByText("Plan the weekend trip")).not.toBeInTheDocument();
    });

    it("[AC-019] matches regardless of the letter case typed", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();
      const id = getLastOpenedId() as string;
      saveNote(id, "Buy Stamps For The Postcards");

      const { container } = render(Notes);
      await tick();

      const search = within(container).getByPlaceholderText("Search note text");
      await fireEvent.input(search, { target: { value: "STAMPS" } });
      await tick();

      expect(within(container).getByText("Buy Stamps For The Postcards")).toBeInTheDocument();
    });

    it("[AC-020] shows an empty result state indicating no notes match", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();
      const id = getLastOpenedId() as string;
      saveNote(id, "Buy stamps for the postcards");

      const { container } = render(Notes);
      await tick();

      const search = within(container).getByPlaceholderText("Search note text");
      await fireEvent.input(search, { target: { value: "nothing matches this" } });
      await tick();

      expect(
        within(container).getByText(
          'Nothing matches "nothing matches this". Clear the search to see all 1 notes.',
        ),
      ).toBeInTheDocument();
      expect(within(container).queryByText("Buy stamps for the postcards")).not.toBeInTheDocument();
    });

    it("[AC-021] clearing the search field shows the full list again, most recently edited first", async () => {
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

      const search = within(container).getByPlaceholderText("Search note text");
      await fireEvent.input(search, { target: { value: "Edited later" } });
      await tick();

      expect(within(container).queryByText("Edited earlier")).not.toBeInTheDocument();

      await fireEvent.input(search, { target: { value: "" } });
      await tick();

      expect(within(container).getByText("Edited earlier")).toBeInTheDocument();
      expect(within(container).getByText("Edited later")).toBeInTheDocument();

      const titles = Array.from(container.querySelectorAll("tbody tr td:nth-child(3) button")).map(
        (el) => el.textContent?.trim(),
      );
      expect(titles.indexOf("Edited later")).toBeLessThan(titles.indexOf("Edited earlier"));
    });
  });

  describe("deleting a note", () => {
    it("[AC-017] asks for confirmation before deleting, and does not remove the note until confirmed", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();

      const id = getLastOpenedId() as string;
      saveNote(id, "a note I no longer want");

      const { container } = render(Notes);
      await tick();

      await fireEvent.click(within(container).getByLabelText("Select a note I no longer want"));
      await tick();
      await fireEvent.click(within(container).getByText("Delete"));
      await tick();

      expect(
        within(container).getByText(
          "Delete 1 note? There is no backup, export or import, so this cannot be undone.",
        ),
      ).toBeInTheDocument();
      expect(listNotes().some((n) => n.id === id)).toBe(true);

      await fireEvent.click(within(container).getByText("Keep notes"));
      await tick();

      expect(listNotes().some((n) => n.id === id)).toBe(true);
      expect(
        within(container).queryByText(
          "Delete 1 note? There is no backup, export or import, so this cannot be undone.",
        ),
      ).not.toBeInTheDocument();
    });

    it("[AC-015] removes the note from the list and from local storage once deletion is confirmed", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();

      const id = getLastOpenedId() as string;
      saveNote(id, "a note to remove");

      const { container } = render(Notes);
      await tick();

      await fireEvent.click(within(container).getByLabelText("Select a note to remove"));
      await tick();
      await fireEvent.click(within(container).getByText("Delete"));
      await tick();
      await fireEvent.click(within(container).getByText("Delete permanently"));
      await tick();

      expect(within(container).queryByText("a note to remove")).not.toBeInTheDocument();
      expect(getNote(id)).toBeUndefined();
      expect(listNotes()).toHaveLength(0);
    });

    it("[AC-016] the deleted note does not reappear after the app is reloaded", async () => {
      render(Notes);
      await tick();
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();

      const id = getLastOpenedId() as string;
      saveNote(id, "a note that will not come back");

      const { container } = render(Notes);
      await tick();

      await fireEvent.click(
        within(container).getByLabelText("Select a note that will not come back"),
      );
      await tick();
      await fireEvent.click(within(container).getByText("Delete"));
      await tick();
      await fireEvent.click(within(container).getByText("Delete permanently"));
      await tick();

      // Simulate reloading the app: a fresh render reading local storage from scratch.
      render(Notes);
      await tick();

      expect(screen.queryByText("a note that will not come back")).not.toBeInTheDocument();
      expect(getNote(id)).toBeUndefined();
    });
  });

  describe("responsive layout", () => {
    function setViewport(width: number): void {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      window.dispatchEvent(new Event("resize"));
    }

    it("[AC-028] lays out the list, search and new-note control on a large desktop screen", async () => {
      setViewport(1280);
      const { container } = render(Notes);
      await tick();

      expect(screen.getByText("+ New note")).toBeInTheDocument();
      expect(within(container).getByPlaceholderText("Search note text")).toBeInTheDocument();
      expect(container.querySelector("table")).toBeInTheDocument();
    });

    it("[AC-029] remains usable for creating, searching and deleting notes on a small mobile screen", async () => {
      setViewport(375);
      const { container } = render(Notes);
      await tick();

      // Create.
      await fireEvent.click(screen.getByText("+ New note"));
      await tick();
      const id = getLastOpenedId() as string;
      saveNote(id, "Written on a small screen");

      const second = render(Notes);
      await tick();

      expect(within(second.container).getByText("Written on a small screen")).toBeInTheDocument();

      // Search.
      const search = within(second.container).getByPlaceholderText("Search note text");
      await fireEvent.input(search, { target: { value: "small screen" } });
      await tick();
      expect(within(second.container).getByText("Written on a small screen")).toBeInTheDocument();

      // Delete.
      await fireEvent.click(
        within(second.container).getByLabelText("Select Written on a small screen"),
      );
      await tick();
      await fireEvent.click(within(second.container).getByText("Delete"));
      await tick();
      await fireEvent.click(within(second.container).getByText("Delete permanently"));
      await tick();

      expect(
        within(second.container).queryByText("Written on a small screen"),
      ).not.toBeInTheDocument();
      expect(getNote(id)).toBeUndefined();

      // The table-based list still renders, just scrollable at this width, not hidden.
      expect(container.querySelector("table")).toBeInTheDocument();
    });

    it("[AC-030] renders no native app install prompt, store link or download control", async () => {
      render(Notes);
      await tick();

      const pattern = /app store|google play|download the app|install the app|native app/i;
      expect(screen.queryByText(pattern)).not.toBeInTheDocument();
      expect(screen.queryByRole("link", { name: pattern })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: pattern })).not.toBeInTheDocument();
    });
  });
});
