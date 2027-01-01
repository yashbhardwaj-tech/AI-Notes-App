import { pool } from '../db/index.js';
import { AppError } from '../utils/AppError.js';

/** Every user has these, and they can't be removed. */
export const FIXED_TAGS = ['Work', 'Study', 'Personal'];

/** Notes go here when their tag is removed */
const FALLBACK_TAG = 'Personal';

/** The colours a user can choose. The website decides how each one looks in light and dark mode. */
export const TAG_COLORS = ['red', 'orange', 'olive', 'teal', 'purple', 'pink', 'brown', 'grey'];

const TAG_COLUMNS = 'id, name, color';
const UNIQUE_VIOLATION = '23505'; // PostgreSQL error code

/** The tags a user made, oldest first. */
export const listTags = async (userId: number) => {
  const result = await pool.query(`SELECT ${TAG_COLUMNS} FROM tags WHERE user_id = $1 ORDER BY id`, [userId]);
  return result.rows;
};

/** Can this user put this tag on a note? */
export const hasTag = async (userId: number, name: string) => {
  if (FIXED_TAGS.includes(name)) return true;
  const result = await pool.query('SELECT 1 FROM tags WHERE user_id = $1 AND name = $2', [userId, name]);
  return result.rows.length > 0;
};

export const createTag = async (userId: number, name: string, color: string) => {
  const alreadyThere = new AppError(409, `You already have a tag called ${name}`);
  if (FIXED_TAGS.some((tag) => tag.toLowerCase() === name.toLowerCase())) throw alreadyThere;
  try {
    const result = await pool.query(
      `INSERT INTO tags (user_id, name, color) VALUES ($1, $2, $3) RETURNING ${TAG_COLUMNS}`,
      [userId, name, color],
    );
    return result.rows[0];
  } catch (error) {
    if ((error as { code?: string }).code === UNIQUE_VIOLATION) throw alreadyThere;
    throw error;
  }
};

/** Removes a tag and moves its notes to Personal. One statement, so both happen or neither does. */
export const deleteTag = async (userId: number, tagId: number) => {
  const result = await pool.query(
    `WITH removed AS (DELETE FROM tags WHERE id = $1 AND user_id = $2 RETURNING name),
          moved AS (UPDATE notes SET tag = $3 WHERE user_id = $2 AND tag IN (SELECT name FROM removed))
     SELECT name FROM removed`,
    [tagId, userId, FALLBACK_TAG],
  );
  if (result.rows.length === 0) throw new AppError(404, 'Tag not found');
};
