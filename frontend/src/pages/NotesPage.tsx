import { Link } from 'react-router-dom';
import { NoteCard, NoteCardSkeleton } from '../components/NoteCard';
import { TagChips } from '../components/TagChips';
import { useAuth } from '../context/useAuth';
import { useNotes } from '../hooks/useNotes';
import './NotesPage.css';

/** Dashboard: all my notes, with search and tag filter. */
export function NotesPage() {
  const { user } = useAuth();
  const { notes, search, setSearch, tag, setTag, loading, error } = useNotes();
  const filtering = Boolean(search || tag);
  const showSkeletons = loading && notes.length === 0;

  return (
    <main className="page">
      <div className="notes-header">
        <div>
          <h1>Hi {user?.name.split(' ')[0]} 👋</h1>
          <p className="muted">
            {loading ? 'Loading your notes…' : `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}${filtering ? ' found' : ''}`}
          </p>
        </div>
        <Link to="/notes/new" className="btn notes-new-btn">
          <span aria-hidden="true">＋</span> New note
        </Link>
      </div>

      <div className="notes-toolbar">
        <div className="notes-search">
          <span aria-hidden="true">🔎</span>
          <input
            type="search"
            placeholder="Search by title or text…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search notes"
          />
        </div>
        <TagChips value={tag} onChange={setTag} showAll />
      </div>

      {error && <p className="error">{error}</p>}

      {!loading && !error && notes.length === 0 && (
        <div className="notes-empty">
          <div className="notes-empty-icon">{filtering ? '🔍' : '📝'}</div>
          <h2>{filtering ? 'No matching notes' : 'No notes yet'}</h2>
          <p className="muted">
            {filtering ? 'Try another word or tag.' : 'Write your first note, then let AI summarise it for you.'}
          </p>
          {!filtering && (
            <Link to="/notes/new" className="btn">
              Create your first note
            </Link>
          )}
        </div>
      )}

      <div className="notes-grid">
        {showSkeletons
          ? Array.from({ length: 6 }, (_, i) => <NoteCardSkeleton key={i} />)
          : notes.map((note) => <NoteCard key={note.id} note={note} />)}
      </div>
    </main>
  );
}
