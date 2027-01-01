import { Request, Response } from 'express';
import * as notesService from '../services/notes.service.js';
import { NoteInput, Tag } from '../services/notes.service.js';
import * as tagsService from '../services/tags.service.js';
import { AppError } from '../utils/AppError.js';
import * as aiService from '../services/ai.service.js';
import * as searchService from '../services/search.service.js';

/** Reads the optional ?tag= filter. A tag nobody made simply finds no notes. */
const readTagFilter = (req: Request): Tag | undefined => {
  const { tag } = req.query;
  if (tag !== undefined && typeof tag !== 'string') throw new AppError(400, 'Tag must be text');
  return tag;
};

/** Reads :id from the URL. "abc" or "0" gives 400. */
const readNoteId = (req: Request) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new AppError(400, 'Invalid note id');
  return id;
};

/** Checks the body of create/edit. Title is required, the user must have the tag. */
const readNoteInput = async (req: Request): Promise<NoteInput> => {
  const { title, content = '', tag = 'Personal' } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim() || title.length > 200) {
    throw new AppError(400, 'Title is required (max 200 characters)');
  }
  if (typeof content !== 'string') throw new AppError(400, 'Content must be text');
  if (typeof tag !== 'string' || !(await tagsService.hasTag(req.userId as number, tag))) {
    throw new AppError(400, 'This tag does not exist. Choose another one');
  }
  return { title: title.trim(), content, tag };
};

/** GET /api/notes?search=react&tag=Study */
export const listNotes = async (req: Request, res: Response) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const notes = await notesService.listNotes(req.userId as number, search || undefined, readTagFilter(req));
  res.status(200).json({ notes });
};

/** GET /api/notes/semantic-search?q=food&tag=Study  (search by meaning) */
export const semanticSearch = async (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!q || q.length > 200) throw new AppError(400, 'Search text is required (max 200 characters)');
  const notes = await searchService.semanticSearch(req.userId as number, q, readTagFilter(req));
  res.status(200).json({ notes });
};

/** GET /api/notes/:id */
export const getNote = async (req: Request, res: Response) => {
  const note = await notesService.getNote(req.userId as number, readNoteId(req));
  res.status(200).json({ note });
};

/** POST /api/notes */
export const createNote = async (req: Request, res: Response) => {
  const note = await notesService.createNote(req.userId as number, await readNoteInput(req));
  res.status(201).json({ note });
  // In the background, so saving doesn't wait for the AI
  void searchService.refreshEmbedding(note);
};

/** PUT /api/notes/:id */
export const updateNote = async (req: Request, res: Response) => {
  const note = await notesService.updateNote(req.userId as number, readNoteId(req), await readNoteInput(req));
  res.status(200).json({ note });
  void searchService.refreshEmbedding(note); // text changed: new meaning
};

/** PUT /api/notes/:id/pin  body: { "pinned": true } */
export const pinNote = async (req: Request, res: Response) => {
  const { pinned } = req.body ?? {};
  if (typeof pinned !== 'boolean') throw new AppError(400, 'Pinned must be true or false');
  const note = await notesService.pinNote(req.userId as number, readNoteId(req), pinned);
  res.status(200).json({ note });
};

/** DELETE /api/notes/:id */
export const deleteNote = async (req: Request, res: Response) => {
  await notesService.deleteNote(req.userId as number, readNoteId(req));
  res.status(204).send();
};

/** POST /api/notes/:id/summary */
export const summariseNote = async (req: Request, res: Response) => {
  const userId = req.userId as number;
  const noteId = readNoteId(req);
  const note = await notesService.getNote(userId, noteId); // also checks it's your note

  if (note.summary) {
    res.status(200).json({ summary: note.summary, cached: true }); // saved one, no AI call
    return;
  }
  if (!note.content.trim()) throw new AppError(400, 'Add some text to the note first');

  const summary = await aiService.summarise(note.content);
  await notesService.saveSummary(userId, noteId, note.content, summary);
  res.status(200).json({ summary, cached: false });
};

/** POST /api/notes/:id/ask  body: { "question": "..." } */
export const askNote = async (req: Request, res: Response) => {
  const { question } = req.body ?? {};
  if (typeof question !== 'string' || !question.trim() || question.length > 500) {
    throw new AppError(400, 'Question is required (max 500 characters)');
  }
  const note = await notesService.getNote(req.userId as number, readNoteId(req));
  if (!note.content.trim()) throw new AppError(400, 'Add some text to the note first');

  const answer = await aiService.answerQuestion(note.content, question.trim());
  res.status(200).json({ answer });
};