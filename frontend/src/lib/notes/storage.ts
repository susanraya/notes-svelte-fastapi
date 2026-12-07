/**
 * Local-only note storage (AC-022, AC-023, NFR-001).
 *
 * Every note lives in this browser's `localStorage`, on this device, and nowhere else.
 * There is no backend endpoint for this story and this module never calls one: no
 * `fetch`, no `axios`, no API client. Closing the browser and reopening the app on the
 * same device and browser later reads the same `localStorage` entry back, so notes are
 * still present (AC-022). Nothing written here is sent to a server, saved to the cloud,
 * or made available on any other device or browser (AC-023).
 */

export type Note = {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
};

const STORAGE_KEY = "notes-app:notes";
const LAST_OPENED_KEY = "notes-app:last-opened-id";

function hasStorage(): boolean {
  return typeof localStorage !== "undefined";
}

function isNote(value: unknown): value is Note {
  if (!value || typeof value !== "object") return false;
  const n = value as Record<string, unknown>;
  return (
    typeof n.id === "string" &&
    typeof n.content === "string" &&
    typeof n.created_at === "string" &&
    typeof n.updated_at === "string"
  );
}

function readAll(): Note[] {
  if (!hasStorage()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isNote) : [];
  } catch {
    return [];
  }
}

function writeAll(notes: Note[]): void {
  if (!hasStorage()) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/** Strips any markup so only plain text is ever stored. */
export function toPlainText(value: string): string {
  return value.replace(/<[^>]*>/g, "");
}

/** Notes on this device, most recently edited first (AC-022, AC-023). */
export function listNotes(): Note[] {
  return readAll().sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
}

/** Reads a single note from this device's local storage (AC-022, AC-023). */
export function getNote(id: string): Note | undefined {
  return readAll().find((n) => n.id === id);
}

/** Creates an empty note and persists it to local storage straight away (AC-022, AC-023). */
export function createNote(): Note {
  const now = new Date().toISOString();
  const note: Note = { id: newId(), content: "", created_at: now, updated_at: now };
  writeAll([note, ...readAll()]);
  return note;
}

/** Updates an existing note's content in local storage only (AC-022, AC-023). */
export function saveNote(id: string, content: string): Note | null {
  const notes = readAll();
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return null;
  const updated: Note = {
    ...notes[index],
    content: toPlainText(content),
    updated_at: new Date().toISOString(),
  };
  notes[index] = updated;
  writeAll(notes);
  return updated;
}

/** Removes a note from local storage for good; no backend call is ever made (AC-023). */
export function deleteNote(id: string): void {
  writeAll(readAll().filter((n) => n.id !== id));
  if (getLastOpenedId() === id) setLastOpenedId(null);
}

/** Which note the Note screen should open, since routes here carry no note id. */
export function getLastOpenedId(): string | null {
  if (!hasStorage()) return null;
  return localStorage.getItem(LAST_OPENED_KEY);
}

export function setLastOpenedId(id: string | null): void {
  if (!hasStorage()) return;
  if (id) localStorage.setItem(LAST_OPENED_KEY, id);
  else localStorage.removeItem(LAST_OPENED_KEY);
}
