import { Router } from 'express';
import { createTag, deleteTag, listTags } from '../controllers/tags.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', listTags);
router.post('/', createTag);
router.delete('/:id', deleteTag);

export default router;
