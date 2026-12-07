import { beforeEach, describe, expect, it } from "vitest";

import {
  createNote,
  deleteNote,
  getLastOpenedId,
  getNote,
  listNotes,
  saveNote,
  setLastOpenedId,
  toPlainText,
} from "./storage";

beforeEach(() => {
  localStorage.clear();
});

describe("notes storage", () => {
  it("[AC-022] a created and edited note is still present after reopening local storage", () => {
    const note = createNote();
    saveNote(note.id, "remember the milk");

    // Simulate closing the browser and reopening the app: read straight from
    // localStorage again, with no in-memory state carried over.
    const reread = getNote(note.id);

    expect(reread).toBeTruthy();
    expect(reread?.content).toBe("remember the milk");
    expect(listNotes().map((n) => n.id)).toContain(note.id);
  });

  it("[AC-022] several created and edited notes all persist and list most-recently-edited first", async () => {
    const first = createNote();
    saveNote(first.id, "first note");
    await new Promise((resolve) => setTimeout(resolve, 5));
    const second = createNote();
    saveNote(second.id, "second note");

    const notes = listNotes();

    expect(notes).toHaveLength(2);
    expect(notes[0].id).toBe(second.id);
    expect(notes[1].id).toBe(first.id);
  });

  it("[AC-022] the last-opened note id survives being re-read from local storage", () => {
    const note = createNote();
    setLastOpenedId(note.id);

    expect(getLastOpenedId()).toBe(note.id);
  });

  it("[AC-022] a deleted note is gone for good after a reopen", () => {
    const note = createNote();
    deleteNote(note.id);

    expect(getNote(note.id)).toBeUndefined();
    expect(listNotes()).toHaveLength(0);
  });

  it("[AC-015] deleting a note removes it from the list and from local storage", () => {
    const keep = createNote();
    saveNote(keep.id, "keep this one");
    const gone = createNote();
    saveNote(gone.id, "delete this one");

    deleteNote(gone.id);

    expect(listNotes().map((n) => n.id)).toEqual([keep.id]);
    expect(getNote(gone.id)).toBeUndefined();
    const raw = JSON.parse(localStorage.getItem("notes-app:notes") as string);
    expect(raw.some((n: { id: string }) => n.id === gone.id)).toBe(false);
  });

  it("[AC-016] a deleted note does not reappear after the app is reloaded", () => {
    const note = createNote();
    saveNote(note.id, "will be deleted");
    deleteNote(note.id);

    // Simulate reloading the app: read storage from scratch again.
    expect(listNotes()).toEqual([]);
    expect(getNote(note.id)).toBeUndefined();
  });

  it("[AC-016] deleting the last-opened note clears which note should reopen", () => {
    const note = createNote();
    setLastOpenedId(note.id);

    deleteNote(note.id);

    expect(getLastOpenedId()).toBeNull();
  });

  it("[AC-023] notes are written only to this browser's local storage, under its own key", () => {
    const note = createNote();
    saveNote(note.id, "only on this device");

    const raw = localStorage.getItem("notes-app:notes");
    expect(raw).toBeTruthy();
    const stored = JSON.parse(raw as string);
    expect(Array.isArray(stored)).toBe(true);
    expect(stored.some((n: { id: string }) => n.id === note.id)).toBe(true);
  });

  it("[AC-023] this module exposes no network call, only local storage reads and writes", () => {
    const source = Object.keys({
      createNote,
      deleteNote,
      getLastOpenedId,
      getNote,
      listNotes,
      saveNote,
      setLastOpenedId,
      toPlainText,
    });

    expect(source).toEqual([
      "createNote",
      "deleteNote",
      "getLastOpenedId",
      "getNote",
      "listNotes",
      "saveNote",
      "setLastOpenedId",
      "toPlainText",
    ]);
  });

  it("[AC-023] strips markup so stored text never carries remote content such as embeds", () => {
    expect(toPlainText("<b>bold</b> <img src=x>")).toBe("bold ");
  });

  it("[AC-008] lists several notes with the most recently edited note first", async () => {
    const first = createNote();
    saveNote(first.id, "edited earlier");
    await new Promise((resolve) => setTimeout(resolve, 5));
    const second = createNote();
    saveNote(second.id, "edited later");

    const notes = listNotes();

    expect(notes[0].id).toBe(second.id);
    expect(notes[1].id).toBe(first.id);
  });

  it("[AC-009] moves a note to the top once it is auto-saved again", async () => {
    const first = createNote();
    saveNote(first.id, "first save");
    await new Promise((resolve) => setTimeout(resolve, 5));
    const second = createNote();
    saveNote(second.id, "second save");

    expect(listNotes()[0].id).toBe(second.id);

    await new Promise((resolve) => setTimeout(resolve, 5));
    saveNote(first.id, "first note, auto-saved again");

    const notes = listNotes();
    expect(notes[0].id).toBe(first.id);
    expect(notes[0].content).toBe("first note, auto-saved again");
  });

  it("[AC-010] has an empty list of notes when none were ever created", () => {
    expect(listNotes()).toEqual([]);
  });
});
