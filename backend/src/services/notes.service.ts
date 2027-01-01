import { pool } from '../db/index.js';
import { AppError } from '../utils/AppError.js';

/** The name of a tag: Work, Study, Personal or one the user made (see tags.service.ts) */
export type Tag = string;

export interface NoteInput {
  title: string;
  content: string;
  tag: Tag;
}

export const NOTE_COLUMNS = 'id, title, content, tag, summary, pinned, created_at, updated_at';

/** All notes of one user, newest edit first. Optional search text and tag filter. */
export const listNotes = async (userId: number, search?: string, tag?: Tag) => {
  const conditions = ['user_id = $1'];
  const values: (number | string)[] = [userId];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(`(title ILIKE $${values.length} OR content ILIKE $${values.length})`);
  }
  if (tag) {
    values.push(tag);
    conditions.push(`tag = $${values.length}`);
  }

  const result = await pool.query(
    `SELECT ${NOTE_COLUMNS} FROM notes WHERE ${conditions.join(' AND ')} ORDER BY updated_at DESC`,
    values,
  );
  return result.rows;
};

/** One note. Checks the note belongs to this user; otherwise 404. */
export const getNote = async (userId: number, noteId: number) => {
  const result = await pool.query(
    `SELECT ${NOTE_COLUMNS} FROM notes WHERE id = $1 AND user_id = $2`,
    [noteId, userId],
  );
  if (result.rowCount === 0) throw new AppError(404, 'Note not found');
  return result.rows[0];
};

export const createNote = async (userId: number, note: NoteInput) => {
  const result = await pool.query(
    `INSERT INTO notes (user_id, title, content, tag) VALUES ($1, $2, $3, $4) RETURNING ${NOTE_COLUMNS}`,
    [userId, note.title, note.content, note.tag],
  );
  return result.rows[0];
};

/** Replaces the whole note (PUT). The old AI summary and embedding are cleared because the text changed. */
export const updateNote = async (userId: number, noteId: number, note: NoteInput) => {
  const result = await pool.query(
    `UPDATE notes SET title = $1, content = $2, tag = $3, summary = NULL, embedding = NULL, updated_at = NOW()
     WHERE id = $4 AND user_id = $5 RETURNING ${NOTE_COLUMNS}`,
    [note.title, note.content, note.tag, noteId, userId],
  );
  if (result.rowCount === 0) throw new AppError(404, 'Note not found');
  return result.rows[0];
};

/** Pin or unpin. The text stays the same, so the summary, the embedding and updated_at stay too. */
export const pinNote = async (userId: number, noteId: number, pinned: boolean) => {
  const result = await pool.query(
    `UPDATE notes SET pinned = $1 WHERE id = $2 AND user_id = $3 RETURNING ${NOTE_COLUMNS}`,
    [pinned, noteId, userId],
  );
  if (result.rowCount === 0) throw new AppError(404, 'Note not found');
  return result.rows[0];
};

export const deleteNote = async (userId: number, noteId: number) => {
  const result = await pool.query('DELETE FROM notes WHERE id = $1 AND user_id = $2', [noteId, userId]);
  if (result.rowCount === 0) throw new AppError(404, 'Note not found');
};

/**
 * Saves the AI summary so we don't call the AI again for the same text.
 * If the note was edited while the AI was working, the summary is old and is not saved.
 */
export const saveSummary = async (userId: number, noteId: number, content: string, summary: string) => {
  await pool.query('UPDATE notes SET summary = $1 WHERE id = $2 AND user_id = $3 AND content = $4', [
    summary,
    noteId,
    userId,
    content,
  ]);
};