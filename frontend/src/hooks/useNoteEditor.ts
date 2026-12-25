import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createNote, deleteNote, getNote, updateNote } from '../api/notes.api';
import type { Note, NoteInput } from '../types';
import { errorMessage } from '../utils/errorMessage';

const EMPTY_NOTE: NoteInput = { title: '', content: '', tag: 'Personal' };

/** Create (noteId = null) or edit an existing note. */
export function useNoteEditor(noteId: number | null) {
  const navigate = useNavigate();
  const [form, setForm] = useState<NoteInput>(EMPTY_NOTE);
  const [savedNote, setSavedNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(noteId !== null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (noteId === null) return;
    getNote(noteId)
      .then(({ note }) => {
        setSavedNote(note);
        setForm({ title: note.title, content: note.content, tag: note.tag });
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [noteId]);

  const updateField = <K extends keyof NoteInput>(field: K, value: NoteInput[K]) =>
    setForm((current) => ({ ...current, [field]: value }));

  const save = async () => {
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (noteId === null) {
        const { note } = await createNote(form);
        navigate(`/notes/${note.id}`, { replace: true }); // now it has an id
      } else {
        const { note } = await updateNote(noteId, form);
        setSavedNote(note); // summary is cleared by the backend after an edit
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (noteId === null || !window.confirm('Delete this note?')) return;
    try {
      await deleteNote(noteId);
      navigate('/');
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  /** The AI works on the saved text, so we warn if there are unsaved edits. */
  const hasUnsavedChanges =
    savedNote !== null &&
    (form.title !== savedNote.title || form.content !== savedNote.content || form.tag !== savedNote.tag);

  return { form, updateField, savedNote, loading, saving, error, save, remove, hasUnsavedChanges };
}
