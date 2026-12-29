import { Link } from 'react-router-dom';
import type { Note } from '../types';
import { timeAgo } from '../utils/timeAgo';
import './NoteCard.css';

export function NoteCard({ note }: { note: Note }) {
  return (
    <Link to={`/notes/${note.id}`} className={`card note-card note-card-${note.tag.toLowerCase()}`}>
      <div className="note-card-top">
        <span className={`tag tag-${note.tag.toLowerCase()}`}>{note.tag}</span>
        {note.summary && (
          <span className="note-card-ai" title="AI summary ready">
            ✨ AI
          </span>
        )}
      </div>
      <h3>{note.title}</h3>
      <p className="note-card-preview">{note.content || 'No content yet'}</p>
      <small className="muted">Edited {timeAgo(note.updated_at)}</small>
    </Link>
  );
}

/** Grey placeholder card shown while notes load. */
export function NoteCardSkeleton() {
  return (
    <div className="card note-card" aria-hidden="true">
      <div className="skeleton" style={{ width: 70, height: 20 }} />
      <div className="skeleton" style={{ width: '70%', height: 20 }} />
      <div className="skeleton" style={{ height: 52 }} />
      <div className="skeleton" style={{ width: 110, height: 14 }} />
    </div>
  );
}
