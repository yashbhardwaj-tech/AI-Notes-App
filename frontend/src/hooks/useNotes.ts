import { useEffect, useState } from 'react';
import { getNotes } from '../api/notes.api';
import { notesCache } from '../api/notesCache';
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
      .catch(
        (err) =>
          !ignore &&
          setResult({
            query,
            notes: (!debouncedSearch.trim() && notesCache.getList(tag)) || [],
            error: errorMessage(err),
          }),
      );
    return () => {
      ignore = true;
    };
  }, [debouncedSearch, tag, query]);

  // Until the reply comes, show the cached list for this filter (if there is one)
  const fresh = result?.query === query;
  const cached = fresh || debouncedSearch.trim() ? undefined : notesCache.getList(tag);
  const loading = !fresh && !cached;

  return {
    notes: cached ?? result?.notes ?? [],
    error: cached ? '' : (result?.error ?? ''),
    search,
    setSearch,
    tag,
    setTag,
    loading,
  };
}
