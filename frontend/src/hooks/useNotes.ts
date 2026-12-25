import { useEffect, useState } from 'react';
import { getNotes } from '../api/notes.api';
import type { Note, Tag } from '../types';
import { errorMessage } from '../utils/errorMessage';
import { useDebounce } from './useDebounce';

interface NotesResult {
  /** which search + tag this result is for */
  query: string;
  notes: Note[];
  error: string;
}

/** Notes list with search and tag filter. */
export function useNotes() {
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState<Tag | ''>('');
  const [result, setResult] = useState<NotesResult | null>(null);

  const debouncedSearch = useDebounce(search);
  const query = `${debouncedSearch}|${tag}`;

  useEffect(() => {
    let ignore = false; // stops an old, slow reply from overwriting a newer one
    getNotes(debouncedSearch, tag)
      .then(({ notes }) => !ignore && setResult({ query, notes, error: '' }))
      .catch((err) => !ignore && setResult({ query, notes: [], error: errorMessage(err) }));
    return () => {
      ignore = true;
    };
  }, [debouncedSearch, tag, query]);

  // Still loading if the last result is for an older search
  const loading = result?.query !== query;

  return {
    notes: result?.notes ?? [],
    error: result?.error ?? '',
    search,
    setSearch,
    tag,
    setTag,
    loading,
  };
}
