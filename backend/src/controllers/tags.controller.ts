import { Request, Response } from 'express';
import * as tagsService from '../services/tags.service.js';
import { AppError } from '../utils/AppError.js';

const MAX_NAME = 20;

/** GET /api/tags  (only the tags the user made; Work, Study and Personal always exist) */
export const listTags = async (req: Request, res: Response) => {
  res.status(200).json({ tags: await tagsService.listTags(req.userId as number) });
};

/** POST /api/tags  body: { "name": "Gym", "color": "red" } */
export const createTag = async (req: Request, res: Response) => {
  const { name, color } = req.body ?? {};
  const cleanName = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
  if (!cleanName || cleanName.length > MAX_NAME) {
    throw new AppError(400, `Tag name is required (max ${MAX_NAME} characters)`);
  }
  if (!tagsService.TAG_COLORS.includes(color)) {
    throw new AppError(400, `Color must be one of: ${tagsService.TAG_COLORS.join(', ')}`);
  }
  const tag = await tagsService.createTag(req.userId as number, cleanName, color);
  res.status(201).json({ tag });
};

/** DELETE /api/tags/:id  (its notes move to Personal) */
export const deleteTag = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new AppError(400, 'Invalid tag id');
  await tagsService.deleteTag(req.userId as number, id);
  res.status(204).send();
};
