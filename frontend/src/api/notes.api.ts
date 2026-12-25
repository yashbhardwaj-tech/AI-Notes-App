import { apiRequest } from './client';
import type { Note, NoteInput, Tag } from '../types';

/** GET /notes?search=...&tag=... */
export const getNotes = (search: string, tag: Tag | '') => {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (tag) params.set('tag', tag);
  const query = params.toString();
  return apiRequest<{ notes: Note[] }>(`/notes${query ? `?${query}` : ''}`);
};

export const getNote = (id: number) => apiRequest<{ note: Note }>(`/notes/${id}`);

export const createNote = (note: NoteInput) =>
  apiRequest<{ note: Note }>('/notes', { method: 'POST', body: JSON.stringify(note) });

export const updateNote = (id: number, note: NoteInput) =>
  apiRequest<{ note: Note }>(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(note) });

export const deleteNote = (id: number) => apiRequest<void>(`/notes/${id}`, { method: 'DELETE' });

export const summariseNote = (id: number) =>
  apiRequest<{ summary: string; cached: boolean }>(`/notes/${id}/summary`, { method: 'POST' });

export const askNote = (id: number, question: string) =>
  apiRequest<{ answer: string }>(`/notes/${id}/ask`, {
    method: 'POST',
    body: JSON.stringify({ question }),
  });
