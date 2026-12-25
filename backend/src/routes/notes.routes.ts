import { Router } from 'express';
import { createNote, deleteNote, getNote, listNotes, updateNote,askNote, summariseNote } from '../controllers/notes.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// Every notes API needs login
router.use(requireAuth);

router.get('/', listNotes);
router.get('/:id', getNote);
router.post('/', createNote);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);
router.post('/:id/summary', summariseNote);
router.post('/:id/ask', askNote);

export default router;
