import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAi } from '../hooks/useAi';
import type { Note } from '../types';
import './AiPanel.css';

interface AiPanelProps {
  note: Note;
  hasUnsavedChanges: boolean;
}

/** AI Summary + Ask AI for a saved note. */
export function AiPanel({ note, hasUnsavedChanges }: AiPanelProps) {
  const { summary, answer, thinking, error, makeSummary, ask } = useAi(note);
  const [question, setQuestion] = useState('');

  const handleAsk = (event: FormEvent) => {
    event.preventDefault();
    void ask(question);
  };

  return (
    <section className="card ai-panel">
      <h2>✨ AI</h2>
      {hasUnsavedChanges && <p className="muted">Save your changes first. The AI reads the saved note.</p>}

      <button onClick={makeSummary} disabled={thinking !== null || hasUnsavedChanges}>
        {thinking === 'summary' ? 'Summarising...' : 'AI Summary'}
      </button>
      {summary && <div className="ai-result">{summary}</div>}

      <form className="ai-ask" onSubmit={handleAsk}>
        <input
          placeholder="Ask a question about this note..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={500}
        />
        <button type="submit" disabled={thinking !== null || hasUnsavedChanges || !question.trim()}>
          {thinking === 'ask' ? 'Thinking...' : 'Ask AI'}
        </button>
      </form>
      {answer && <div className="ai-result">{answer}</div>}

      {error && <p className="error">{error}</p>}
    </section>
  );
}
