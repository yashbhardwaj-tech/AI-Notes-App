import { afterAll, describe, expect, it, vi } from 'vitest';
import { pool } from '../src/db/index.js';
import { DEMO_NOTES } from '../src/data/demoNotes.js';
import { api, auth } from './helpers.js';

afterAll(() => pool.end());

describe('demo account', () => {
  it('opens a new account with sample notes, ready for AI search', async () => {
    const res = await api().post('/api/auth/demo');
    expect(res.status).toBe(201);
    expect(res.body.user.name).toBe('Demo User');

    const notes = await api().get('/api/notes').set(auth(res.body.token));
    expect(notes.body.notes).toHaveLength(DEMO_NOTES.length);

    await vi.waitFor(async () => {
      const { rows } = await pool.query('SELECT count(embedding)::int AS ready FROM notes WHERE user_id = $1', [
        res.body.user.id,
      ]);
      expect(rows[0].ready).toBe(DEMO_NOTES.length);
    });
  });

  it('gives every visitor their own account', async () => {
    const a = await api().post('/api/auth/demo');
    const b = await api().post('/api/auth/demo');
    expect(a.body.user.id).not.toBe(b.body.user.id);
  });
});
