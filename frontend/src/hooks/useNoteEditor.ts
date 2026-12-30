import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createNote, deleteNote, getNote, updateNote } from '../api/notes.api';
import { notesCache } from '../api/notesCache';
import type { Note, NoteInput } from '../types';
import { errorMessage } from '../utils/errorMessage';

const EMPTY_NOTE: NoteInput = { title: '', content: '', tag: 'Personal' };

const toForm = ({ title, content, tag }: Note): NoteInput => ({ title, content, tag });

const sameText = (a: NoteInput, b: NoteInput) => a.title === b.title && a.content === b.content && a.tag === b.tag;

/** Create (noteId = null) or edit an existing note. */
export function useNoteEditor(noteId: number | null) {
  const navigate = useNavigate();
  // The cached note shows at once; the effect below then refreshes it
  const [cached] = useState(() => (noteId === null ? undefined : notesCache.getNote(noteId)));
  const [form, setForm] = useState<NoteInput>(cached ? toForm(cached) : EMPTY_NOTE);
  const [savedNote, setSavedNote] = useState<Note | null>(cached ?? null);
  const [loading, setLoading] = useState(noteId !== null && !cached);
  const saveStarted = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (noteId === null) return;
    let ignore = false;
    getNote(noteId)
      .then(({ note }) => {
        if (ignore || saveStarted.current) return; // a save is newer than this reply
        setSavedNote(note);
        // Never replace what the user typed while the refresh was running
        setForm((current) => (!cached || sameText(current, cached) ? toForm(note) : current));
      })
      .catch((err) => !ignore && setError(errorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [noteId, cached]);

  const updateField = <K extends keyof NoteInput>(field: K, value: NoteInput[K]) =>
    setForm((current) => ({ ...current, [field]: value }));

  const save = async () => {
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    saveStarted.current = true;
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
  const hasUnsavedChanges = savedNote !== null && !sameText(form, savedNote);

  return { form, updateField, savedNote, loading, saving, error, save, remove, hasUnsavedChanges };
}
