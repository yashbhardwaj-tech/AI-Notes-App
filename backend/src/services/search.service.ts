import { pool } from '../db/index.js';
import { embed, embedMany } from './ai.service.js';
import { NOTE_COLUMNS, Tag } from './notes.service.js';

/**
 * Which search results are good enough to show (tuned by testing with real notes):
 * 1. MIN_SIMILARITY: below this, the meaning is too far ("cricket" vs a gym note).
 * 2. MAX_GAP_FROM_BEST: a result must also be close to the best match, so a strong
 *    match ("food" -> pizza 0.67) doesn't come with weak ones (budget 0.60).
 */
const MIN_SIMILARITY = 0.6;
const MAX_GAP_FROM_BEST = 0.05;
const MAX_RESULTS = 10;
const BATCH_SIZE = 50;

interface NoteText {
  id: number;
  title: string;
  content: string;
}

/** pgvector reads a vector as text like '[0.12,-0.5,...]' */
const toVector = (values: number[]) => `[${values.join(',')}]`;

/** What we embed: the title + text together, so both count for the meaning. */
const noteText = (note: NoteText) => `${note.title}\n\n${note.content}`;

/**
 * Makes and saves the embeddings of some notes, in batches (one AI call per 50 notes).
 * "AND title/content = ..." skips a note that was edited meanwhile (its meaning is old).
 */
export const embedNotes = async (notes: NoteText[]) => {
  for (let i = 0; i < notes.length; i += BATCH_SIZE) {
    const batch = notes.slice(i, i + BATCH_SIZE);
    const vectors = await embedMany(batch.map(noteText), 'RETRIEVAL_DOCUMENT');
    await Promise.all(
      batch.map((note, j) =>
        pool.query('UPDATE notes SET embedding = $1::vector WHERE id = $2 AND title = $3 AND content = $4', [
          toVector(vectors[j]),
          note.id,
          note.title,
          note.content,
        ]),
      ),
    );
  }
};

/**
 * For one saved note. Never throws: the note itself is already saved,
 * so if the AI fails, only search misses it until the next server start.
 */
export const refreshEmbedding = async (note: NoteText) => {
  try {
    await embedNotes([note]);
  } catch (error) {
    console.error(`Could not create the embedding of note ${note.id}:`, error);
  }
};

/**
 * Backfill: makes embeddings for notes that don't have one yet
 * (notes saved before this feature, or when the AI was down). Runs on server start.
 */
export const backfillEmbeddings = async () => {
  try {
    const { rows } = await pool.query<NoteText>(
      'SELECT id, title, content FROM notes WHERE embedding IS NULL ORDER BY id LIMIT 500',
    );
    await embedNotes(rows);
    if (rows.length) console.log(`Embeddings created for ${rows.length} notes`);
  } catch (error) {
    console.error('Backfill of embeddings failed, will try again on the next start:', error);
  }
};

export interface ScoredNote {
  id: number;
  title: string;
  content: string;
  tag: Tag;
  similarity: number;
}

/**
 * The user's notes closest in MEANING to the text, best first.
 * <=> is pgvector's cosine distance (0 = same meaning), so similarity = 1 - distance.
 * Used by semantic search and by the chat (RAG).
 */
export const closestNotes = async (userId: number, text: string, limit: number, tag?: Tag) => {
  const values: (string | number)[] = [toVector(await embed(text, 'RETRIEVAL_QUERY')), userId];
  let tagFilter = '';
  if (tag) {
    values.push(tag);
    tagFilter = 'AND tag = $3';
  }
  const result = await pool.query<ScoredNote>(
    `SELECT ${NOTE_COLUMNS}, 1 - (embedding <=> $1::vector) AS similarity
     FROM notes
     WHERE user_id = $2 AND embedding IS NOT NULL ${tagFilter}
     ORDER BY embedding <=> $1::vector
     LIMIT ${Number(limit)}`,
    values,
  );
  return result.rows;
};

/** Semantic search: only the results close enough in meaning (see the 2 rules above). */
export const semanticSearch = async (userId: number, query: string, tag?: Tag) => {
  const notes = await closestNotes(userId, query, MAX_RESULTS, tag);
  const best = notes[0]?.similarity ?? 0; // sorted, so the first is the best
  return notes.filter(
    (note) => note.similarity >= MIN_SIMILARITY && note.similarity >= best - MAX_GAP_FROM_BEST,
  );
};
