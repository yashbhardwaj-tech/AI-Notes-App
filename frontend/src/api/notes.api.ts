import { ApiError, apiRequest } from './client';
import { notesCache } from './notesCache';
import type { Note, NoteInput, Tag } from '../types';

/** GET /notes?search=...&tag=... */
export const getNotes = async (search: string, tag: Tag | '') => {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (tag) params.set('tag', tag);
  const query = params.toString();
  const version = notesCache.version();
  const result = await apiRequest<{ notes: Note[] }>(`/notes${query ? `?${query}` : ''}`);
  notesCache.storeList(search, tag, result.notes, version);
  return result;
};

export const getNote = async (id: number) => {
  const version = notesCache.version();
  try {
    const result = await apiRequest<{ note: Note }>(`/notes/${id}`);
    notesCache.storeNote(result.note, version);
    return result;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notesCache.removed(id); // deleted somewhere else
    throw err;
  }
};

export const createNote = async (note: NoteInput) => {
  const result = await apiRequest<{ note: Note }>('/notes', { method: 'POST', body: JSON.stringify(note) });
  notesCache.saved(result.note);
  return result;
};

export const updateNote = async (id: number, note: NoteInput) => {
  const result = await apiRequest<{ note: Note }>(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(note) });
  notesCache.saved(result.note);
  return result;
};

export const deleteNote = async (id: number) => {
  await apiRequest<void>(`/notes/${id}`, { method: 'DELETE' });
  notesCache.removed(id);
};

export const summariseNote = async (id: number) => {
  const before = notesCache.getNote(id);
  const result = await apiRequest<{ summary: string; cached: boolean }>(`/notes/${id}/summary`, { method: 'POST' });
  notesCache.summarised(before, result.summary);
  return result;
};

export const askNote = (id: number, question: string) =>
  apiRequest<{ answer: string }>(`/notes/${id}/ask`, {
    method: 'POST',
    body: JSON.stringify({ question }),
  });
