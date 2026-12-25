import { useState } from 'react';
import { askNote, summariseNote } from '../api/notes.api';
import type { Note } from '../types';
import { errorMessage } from '../utils/errorMessage';

/**
 * AI Summary and Ask AI for one saved note.
 * The panel is re-created after each save (key = updated_at), so state starts fresh.
 */
export function useAi(note: Note) {
  const [summary, setSummary] = useState(note.summary);
  const [answer, setAnswer] = useState('');
  const [thinking, setThinking] = useState<'summary' | 'ask' | null>(null);
  const [error, setError] = useState('');

  const makeSummary = async () => {
    setThinking('summary');
    setError('');
    try {
      const result = await summariseNote(note.id);
      setSummary(result.summary);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setThinking(null);
    }
  };

  const ask = async (question: string) => {
    if (!question.trim()) return;
    setThinking('ask');
    setError('');
    try {
      const result = await askNote(note.id, question);
      setAnswer(result.answer);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setThinking(null);
    }
  };

  return { summary, answer, thinking, error, makeSummary, ask };
}
