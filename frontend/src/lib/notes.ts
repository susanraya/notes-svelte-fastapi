/**
 * Plain-text note storage for this browser only (AC-001, AC-002, AC-003).
 *
 * There is no backend endpoint for this story: notes are kept in `localStorage` on the
 * device, as the screens' copy says. Content is always coerced to plain text before it is
 * stored, so no rich-text formatting, markdown rendering, images or attachments ever reach
 * the saved note.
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

/**
 * Strips any markup so only plain text is ever accepted or stored (AC-003): no rich-text
 * formatting, no markdown rendering, no image or attachment markup survives a save.
 */
export function toPlainText(value: string): string {
  return value.replace(/<[^>]*>/g, "");
}

/** Notes on this device, most recently edited first. */
export function listNotes(): Note[] {
  return readAll().sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
}

export function getNote(id: string): Note | undefined {
  return readAll().find((n) => n.id === id);
}

/** Opens an empty editable note ready for plain text input (AC-001). */
export function createNote(): Note {
  const now = new Date().toISOString();
  const note: Note = { id: newId(), content: "", created_at: now, updated_at: now };
  writeAll([note, ...readAll()]);
  return note;
}

/** Saves plain text content so the note appears, updated, in the notes list (AC-002, AC-003). */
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

/**
 * Derives a note's title from its first line (AC-011), falling back to a sensible
 * placeholder when the note is empty or its first line is blank (AC-013).
 */
export function titleOf(content: string): string {
  const firstLine = (content.split("\n")[0] ?? "").trim();
  return firstLine ? firstLine.slice(0, 80) : "Untitled note";
}

/**
 * Derives a preview from the note's text beyond its first line, shown alongside the
 * title (AC-012). Empty when there is no content beyond the first line.
 */
export function previewOf(content: string): string {
  const rest = content.split("\n").slice(1).join(" ").trim();
  return rest.slice(0, 140);
}
