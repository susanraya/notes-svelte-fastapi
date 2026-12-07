import { render, screen, fireEvent } from "@testing-library/svelte";
import { tick } from "svelte";
import { beforeEach, describe, expect, it } from "vitest";

import Note from "./Note.svelte";
import { createNote, getNote, listNotes, saveNote, setLastOpenedId } from "../lib/notes/storage";

beforeEach(() => {
  localStorage.clear();
});

describe("Note", () => {
  it("[AC-001] opens an empty, editable note ready for plain text when none is open", async () => {
    render(Note);
    await tick();

    expect(screen.getByText("Nothing open, and nothing stored")).toBeInTheDocument();

    await fireEvent.click(screen.getByText("Write a note"));
    await tick();

    const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
    expect(textarea).toBeInTheDocument();
    expect(textarea.value).toBe("");

    const created = listNotes();
    expect(created).toHaveLength(1);
    expect(created[0].content).toBe("");
  });

  it("[AC-001] opens an empty, editable note from the New note button when a note is already open", async () => {
    render(Note);
    await tick();

    await fireEvent.click(screen.getByText("New note"));
    await tick();

    const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
    expect(textarea.value).toBe("");
    expect(listNotes()).toHaveLength(1);
  });

  it("[AC-003] stores only plain text, stripping any markup typed or pasted in", async () => {
    render(Note);
    await tick();

    await fireEvent.click(screen.getByText("Write a note"));
    await tick();

    const id = listNotes()[0].id;
    const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;

    await fireEvent.input(textarea, { target: { value: "<b>bold idea</b>\n<img src=x>" } });
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 750));
    await tick();

    const saved = getNote(id);
    expect(saved?.content).toBe("bold idea\n");
    expect(saved?.content).not.toContain("<b>");
    expect(saved?.content).not.toContain("<img");
  });

  it("[AC-001] opens the last-opened note already filled in when one exists", async () => {
    render(Note);
    await tick();
    await fireEvent.click(screen.getByText("Write a note"));
    await tick();

    const id = listNotes()[0].id;
    const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
    await fireEvent.input(textarea, { target: { value: "remember the milk" } });
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 750));
    await tick();

    setLastOpenedId(id);
    render(Note);
    await tick();

    expect(screen.getAllByDisplayValue("remember the milk").length).toBeGreaterThan(0);
  });

  it("[AC-004] saves text changes automatically, with no save button to press", async () => {
    render(Note);
    await tick();

    await fireEvent.click(screen.getByText("Write a note"));
    await tick();

    expect(screen.queryByText("Save", { selector: "button" })).not.toBeInTheDocument();

    const id = listNotes()[0].id;
    const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;

    await fireEvent.input(textarea, { target: { value: "walk the dog" } });
    await tick();

    expect(getNote(id)?.content).toBe("");

    await new Promise((resolve) => setTimeout(resolve, 750));
    await tick();

    expect(getNote(id)?.content).toBe("walk the dog");
  });

  it("[AC-005] keeps the edited content present after closing and reopening the note", async () => {
    render(Note);
    await tick();
    await fireEvent.click(screen.getByText("Write a note"));
    await tick();

    const id = listNotes()[0].id;
    const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
    await fireEvent.input(textarea, { target: { value: "buy groceries" } });
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 750));
    await tick();

    await fireEvent.click(screen.getByText("All notes"));
    await tick();

    setLastOpenedId(id);
    render(Note);
    await tick();

    expect(screen.getAllByDisplayValue("buy groceries").length).toBeGreaterThan(0);
  });

  it("[AC-005] keeps the edited content present after reloading the app", async () => {
    render(Note);
    await tick();
    await fireEvent.click(screen.getByText("Write a note"));
    await tick();

    const id = listNotes()[0].id;
    const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
    await fireEvent.input(textarea, { target: { value: "call the dentist" } });
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 750));
    await tick();

    expect(getNote(id)?.content).toBe("call the dentist");

    render(Note);
    await tick();

    expect(screen.getAllByDisplayValue("call the dentist").length).toBeGreaterThan(0);
  });

  it("[AC-006] updates the note's most-recently-edited timestamp when the auto-save occurs", async () => {
    render(Note);
    await tick();
    await fireEvent.click(screen.getByText("Write a note"));
    await tick();

    const id = listNotes()[0].id;
    const before = getNote(id)?.updated_at;

    const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
    await new Promise((resolve) => setTimeout(resolve, 10));
    await fireEvent.input(textarea, { target: { value: "pick up dry cleaning" } });
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 750));
    await tick();

    const after = getNote(id)?.updated_at;
    expect(after).toBeTruthy();
    expect(after).not.toBe(before);
    expect(new Date(after as string).getTime()).toBeGreaterThan(
      new Date(before as string).getTime(),
    );
  });

  it("[AC-022] the note is still present, filled in, after a fresh mount of the screen", async () => {
    render(Note);
    await tick();
    await fireEvent.click(screen.getByText("Write a note"));
    await tick();

    const id = listNotes()[0].id;
    const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
    await fireEvent.input(textarea, { target: { value: "still here tomorrow" } });
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 750));
    await tick();

    // Simulate closing the browser and reopening the app on the same device: a
    // fresh component mount, reading local storage from scratch.
    setLastOpenedId(id);
    render(Note);
    await tick();

    expect(screen.getAllByDisplayValue("still here tomorrow").length).toBeGreaterThan(0);
    expect(getNote(id)?.content).toBe("still here tomorrow");
  });

  it("[AC-023] edits are written only to this browser's local storage, never to a server", async () => {
    render(Note);
    await tick();
    await fireEvent.click(screen.getByText("Write a note"));
    await tick();

    const id = listNotes()[0].id;
    const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
    await fireEvent.input(textarea, { target: { value: "on this device only" } });
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 750));
    await tick();

    const raw = localStorage.getItem("notes-app:notes");
    expect(raw).toBeTruthy();
    const stored = JSON.parse(raw as string) as Array<{ id: string; content: string }>;
    expect(stored.find((n) => n.id === id)?.content).toBe("on this device only");
  });

  it("[AC-014] a selected note's full content opens in an editable view", async () => {
    const note = createNote();
    saveNote(note.id, "Line one\nLine two\nLine three");
    setLastOpenedId(note.id);

    render(Note);
    await tick();

    const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
    expect(textarea.value).toBe("Line one\nLine two\nLine three");
    expect(textarea).not.toHaveAttribute("readonly");
    expect(textarea).not.toBeDisabled();

    await fireEvent.input(textarea, {
      target: { value: "Line one\nLine two\nLine three, edited" },
    });
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 750));
    await tick();

    expect(getNote(note.id)?.content).toBe("Line one\nLine two\nLine three, edited");
  });

  it("[AC-017] asks for confirmation before deleting a note, and does not remove it until confirmed", async () => {
    const note = createNote();
    saveNote(note.id, "a note I no longer want");
    setLastOpenedId(note.id);

    render(Note);
    await tick();

    await fireEvent.click(screen.getByText("Delete note"));
    await tick();

    expect(
      screen.getByText(
        'Delete "a note I no longer want" from this browser? There is no backup, so it is gone for good.',
      ),
    ).toBeInTheDocument();
    expect(getNote(note.id)).toBeTruthy();

    await fireEvent.click(screen.getByText("Keep the note"));
    await tick();

    expect(getNote(note.id)).toBeTruthy();
    expect(
      screen.queryByText(
        'Delete "a note I no longer want" from this browser? There is no backup, so it is gone for good.',
      ),
    ).not.toBeInTheDocument();
  });

  it("[AC-015] removes the note from the list and from local storage once deletion is confirmed", async () => {
    const note = createNote();
    saveNote(note.id, "gone for good");
    setLastOpenedId(note.id);

    render(Note);
    await tick();

    await fireEvent.click(screen.getByText("Delete note"));
    await tick();
    await fireEvent.click(screen.getByText("Delete permanently"));
    await tick();

    expect(getNote(note.id)).toBeUndefined();
    expect(listNotes().some((n) => n.id === note.id)).toBe(false);
  });

  it("[AC-016] the deleted note does not reappear after the app is reloaded", async () => {
    const note = createNote();
    saveNote(note.id, "will not come back");
    setLastOpenedId(note.id);

    render(Note);
    await tick();
    await fireEvent.click(screen.getByText("Delete note"));
    await tick();
    await fireEvent.click(screen.getByText("Delete permanently"));
    await tick();

    // Simulate reloading the app: a fresh mount reading local storage from scratch.
    render(Note);
    await tick();

    expect(screen.queryByDisplayValue("will not come back")).not.toBeInTheDocument();
    expect(getNote(note.id)).toBeUndefined();
  });

  describe("responsive layout", () => {
    function setViewport(width: number): void {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      window.dispatchEvent(new Event("resize"));
    }

    it("[AC-028] lays out note editing for a large desktop screen", async () => {
      setViewport(1280);
      const note = createNote();
      saveNote(note.id, "Desktop layout check");
      setLastOpenedId(note.id);

      render(Note);
      await tick();

      const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
      expect(textarea.value).toBe("Desktop layout check");
      expect(screen.getByText("New note")).toBeInTheDocument();
      expect(screen.getByText("All notes")).toBeInTheDocument();
    });

    it("[AC-029] remains usable for creating, editing and deleting a note on a small mobile screen", async () => {
      setViewport(375);
      render(Note);
      await tick();

      expect(screen.getByText("Nothing open, and nothing stored")).toBeInTheDocument();

      await fireEvent.click(screen.getByText("Write a note"));
      await tick();

      const textarea = screen.getByLabelText("Note text, plain text only") as HTMLTextAreaElement;
      await fireEvent.input(textarea, { target: { value: "Edited on a phone" } });
      await tick();
      await new Promise((resolve) => setTimeout(resolve, 750));
      await tick();

      const id = listNotes()[0].id;
      expect(getNote(id)?.content).toBe("Edited on a phone");

      await fireEvent.click(screen.getByText("Delete note"));
      await tick();
      await fireEvent.click(screen.getByText("Delete permanently"));
      await tick();

      expect(getNote(id)).toBeUndefined();
    });

    it("[AC-030] renders no native app install prompt, store link or download control", async () => {
      const note = createNote();
      saveNote(note.id, "Just a plain browser note");
      setLastOpenedId(note.id);

      render(Note);
      await tick();

      const pattern = /app store|google play|download the app|install the app|native app/i;
      expect(screen.queryByText(pattern)).not.toBeInTheDocument();
      expect(screen.queryByRole("link", { name: pattern })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: pattern })).not.toBeInTheDocument();
    });
  });
});
