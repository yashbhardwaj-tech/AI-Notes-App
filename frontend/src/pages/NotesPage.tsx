import { Link } from 'react-router-dom';
import { NoteCard } from '../components/NoteCard';
import { useNotes } from '../hooks/useNotes';
import { TAGS } from '../types';
import type { Tag } from '../types';
import './NotesPage.css';

/** Dashboard: all my notes, with search and tag filter. */
export function NotesPage() {
  const { notes, search, setSearch, tag, setTag, loading, error } = useNotes();

  return (
    <main className="page">
      <div className="notes-header">
        <h1>My Notes</h1>
        <Link to="/notes/new">
          <button>+ New Note</button>
        </Link>
      </div>

      <div className="notes-filters">
        <input placeholder="Search notes..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={tag} onChange={(e) => setTag(e.target.value as Tag | '')}>
          <option value="">All tags</option>
          {TAGS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && !error && notes.length === 0 && (
        <p className="muted">{search || tag ? 'No notes match your search.' : 'No notes yet. Create your first one!'}</p>
      )}

      <div className="notes-grid">
        {notes.map((note) => (
          <NoteCard key={note.id} note={note} />
        ))}
      </div>
    </main>
  );
}
