import type { Note, Tag } from '../types';

/**
 * Notes kept in memory, so pages open instantly and refresh in the background.
 * Lists are cached per tag ('' = all notes). Search results are not cached.
 */
const lists = new Map<Tag | '', Note[]>();
const notes = new Map<number, Note>();

// Goes up on every change. A reply to a request sent before the change is old, so we don't store it.
let version = 0;

export const notesCache = {
  version: () => version,
  getList: (tag: Tag | '') => lists.get(tag),
  getNote: (id: number) => notes.get(id),

  /** Store a GET /notes reply. */
  storeList(search: string, tag: Tag | '', list: Note[], requestVersion: number) {
    if (requestVersion !== version) return;
    if (!search.trim()) lists.set(tag, list);
    list.forEach((note) => notes.set(note.id, note));
  },

  /** Store a GET /notes/:id reply. */
  storeNote(note: Note, requestVersion: number) {
    if (requestVersion === version) notes.set(note.id, note);
  },

  /** After create or edit: the note is now the newest one. */
  saved(note: Note) {
    version++;
    notes.set(note.id, note);
    const all = lists.get('');
    lists.clear(); // the tag may have changed, so the tag lists are loaded again
    if (all) lists.set('', [note, ...all.filter((n) => n.id !== note.id)]);
  },

  /** After an AI summary. Skipped if the note was edited in the meantime. */
  summarised(before: Note | undefined, summary: string) {
    if (!before || notes.get(before.id)?.updated_at !== before.updated_at) return;
    version++;
    const note = { ...before, summary };
    notes.set(note.id, note);
    lists.forEach((list, tag) => lists.set(tag, list.map((n) => (n.id === note.id ? note : n))));
  },

  removed(id: number) {
    version++;
    notes.delete(id);
    lists.forEach((list, tag) => lists.set(tag, list.filter((n) => n.id !== id)));
  },

  /** On login and logout: never show one user's notes to another. */
  clear() {
    version++;
    lists.clear();
    notes.clear();
  },
};
