import { Link } from 'react-router-dom';
import type { Note } from '../types';
import './NoteCard.css';

const PREVIEW_LENGTH = 120;

export function NoteCard({ note }: { note: Note }) {
  const preview =
    note.content.length > PREVIEW_LENGTH ? `${note.content.slice(0, PREVIEW_LENGTH)}...` : note.content;

  return (
    <Link to={`/notes/${note.id}`} className="card note-card">
      <div className="note-card-top">
        <h3>{note.title}</h3>
        <span className={`tag tag-${note.tag.toLowerCase()}`}>{note.tag}</span>
      </div>
      <p className="muted">{preview || 'No content yet'}</p>
      <small className="muted">Edited {new Date(note.updated_at).toLocaleString()}</small>
    </Link>
  );
}
