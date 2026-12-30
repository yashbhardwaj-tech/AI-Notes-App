import { Link, useParams } from 'react-router-dom';
import { AiPanel } from '../components/AiPanel';
import { TagChips } from '../components/TagChips';
import { useNoteEditor } from '../hooks/useNoteEditor';
import { useSaveShortcut } from '../hooks/useSaveShortcut';
import type { Tag } from '../types';
import './NoteEditorPage.css';

/** /notes/new creates a note, /notes/:id edits one. */
export function NoteEditorPage() {
  const { id } = useParams();
  const noteId = id ? Number(id) : null;
  const { form, updateField, savedNote, loading, saving, error, save, remove, hasUnsavedChanges } =
    useNoteEditor(noteId);
  useSaveShortcut(() => void save());

  if (loading) {
    return (
      <div className="full-center" aria-label="Loading">
        <div className="spinner" />
      </div>
    );
  }
  if (noteId !== null && !savedNote) {
    return (
      <main className="page">
        <p className="error">{error || 'Note not found'}</p>
        <p>
          <Link to="/" className="editor-back">
            <span className="editor-back-arrow" aria-hidden="true">
              ←
            </span>
            All notes
          </Link>
        </p>
      </main>
    );
  }

  const words = form.content.trim() ? form.content.trim().split(/\s+/).length : 0;
  const status = saving ? 'Saving…' : savedNote === null ? 'New note' : hasUnsavedChanges ? 'Unsaved changes' : 'Saved';

  return (
    <main className="page editor-page">
      <div className="editor-topbar">
        <Link to="/" className="editor-back">
          <span className="editor-back-arrow" aria-hidden="true">
            ←
          </span>
          All notes
        </Link>
        <div className="editor-actions">
          <span className={`editor-status ${hasUnsavedChanges ? 'unsaved' : ''}`}>{status}</span>
          {savedNote && (
            <button className="danger" onClick={remove}>
              Delete
            </button>
          )}
          <button onClick={save} disabled={saving} title="Ctrl + S">
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>

      <div className="editor-layout">
        <section className="card editor">
          <input
            className="editor-title"
            placeholder="Note title"
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            maxLength={200}
            autoFocus={noteId === null}
          />
          <TagChips value={form.tag} onChange={(t) => updateField('tag', t as Tag)} />
          <textarea
            className="editor-content"
            placeholder="Start writing…"
            value={form.content}
            onChange={(e) => updateField('content', e.target.value)}
          />
          {error && <p className="error">{error}</p>}
          <div className="editor-footer muted">
            <span>
              {words} {words === 1 ? 'word' : 'words'}
            </span>
            <span>Ctrl + S to save</span>
          </div>
        </section>

        <aside>
          {savedNote ? (
            // New key after each save: the panel resets, because the backend cleared the old summary
            <AiPanel key={savedNote.updated_at} note={savedNote} hasUnsavedChanges={hasUnsavedChanges} />
          ) : (
            <section className="card editor-ai-locked">
              <span>✨</span>
              <h2>AI Assistant</h2>
              <p className="muted">Save this note to get an AI summary and ask questions about it.</p>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}
