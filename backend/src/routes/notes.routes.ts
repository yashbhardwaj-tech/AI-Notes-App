import { Router } from 'express';
import {
  askNote,
  createNote,
  deleteNote,
  getNote,
  listNotes,
  pinNote,
  semanticSearch,
  summariseNote,
  updateNote,
} from '../controllers/notes.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { aiLimiter, searchLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

// Every notes API needs login
router.use(requireAuth);

router.get('/', listNotes);
// Must be above '/:id', or Express would read "semantic-search" as a note id
router.get('/semantic-search', searchLimiter, semanticSearch);
router.get('/:id', getNote);
router.post('/', createNote);
router.put('/:id', updateNote);
router.put('/:id/pin', pinNote);
router.delete('/:id', deleteNote);
// AI calls cost money: limited per user
router.post('/:id/summary', aiLimiter, summariseNote);
router.post('/:id/ask', aiLimiter, askNote);

export default router;
