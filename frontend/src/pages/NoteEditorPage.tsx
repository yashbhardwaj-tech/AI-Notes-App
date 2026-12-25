import { Link, useParams } from 'react-router-dom';
import { AiPanel } from '../components/AiPanel';
import { useNoteEditor } from '../hooks/useNoteEditor';
import { TAGS } from '../types';
import type { Tag } from '../types';
import './NoteEditorPage.css';

/** /notes/new creates a note, /notes/:id edits one. */
export function NoteEditorPage() {
  const { id } = useParams();
  const noteId = id ? Number(id) : null;
  const { form, updateField, savedNote, loading, saving, error, save, remove, hasUnsavedChanges } =
    useNoteEditor(noteId);

  if (loading) return <p className="page muted">Loading...</p>;
  if (noteId !== null && !savedNote) {
    return (
      <main className="page">
        <p className="error">{error || 'Note not found'}</p>
        <Link to="/">← Back to notes</Link>
      </main>
    );
  }

  return (
    <main className="page">
      <Link to="/" className="muted">
        ← Back to notes
      </Link>

      <section className="card editor">
        <input
          className="editor-title"
          placeholder="Title"
          value={form.title}
          onChange={(e) => updateField('title', e.target.value)}
          maxLength={200}
        />
        <select value={form.tag} onChange={(e) => updateField('tag', e.target.value as Tag)}>
          {TAGS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <textarea
          placeholder="Write your note..."
          value={form.content}
          onChange={(e) => updateField('content', e.target.value)}
        />

        {error && <p className="error">{error}</p>}
        <div className="editor-actions">
          <button onClick={save} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          {savedNote && (
            <button className="danger" onClick={remove}>
              Delete
            </button>
          )}
        </div>
      </section>

      {savedNote && (
        // New key after each save: the panel resets, because the backend cleared the old summary
        <AiPanel key={savedNote.updated_at} note={savedNote} hasUnsavedChanges={hasUnsavedChanges} />
      )}
    </main>
  );
}
