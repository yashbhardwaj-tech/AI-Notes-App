import { Router } from 'express';
import { createNote, deleteNote, getNote, listNotes, updateNote } from '../controllers/notes.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// Every notes API needs login
router.use(requireAuth);

router.get('/', listNotes);
router.get('/:id', getNote);
router.post('/', createNote);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);

export default router;
