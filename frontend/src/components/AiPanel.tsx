import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAi } from '../hooks/useAi';
import type { Note } from '../types';
import { cleanAiText } from '../utils/cleanAiText';
import './AiPanel.css';

const SUGGESTIONS = ['What are the key points?', 'Explain this simply', 'Make a to-do list from this'];

interface AiPanelProps {
  note: Note;
  hasUnsavedChanges: boolean;
}

/** AI Summary + Ask AI for a saved note. */
export function AiPanel({ note, hasUnsavedChanges }: AiPanelProps) {
  const { summary, answer, thinking, error, makeSummary, ask } = useAi(note);
  const [question, setQuestion] = useState('');
  const busy = thinking !== null || hasUnsavedChanges;

  const handleAsk = (event: FormEvent) => {
    event.preventDefault();
    void ask(question);
  };

  const askSuggestion = (text: string) => {
    setQuestion(text);
    void ask(text);
  };

  return (
    <section className="card ai-panel">
      <header className="ai-header">
        <span className="ai-icon">✨</span>
        <div>
          <h2>AI Assistant</h2>
          <p className="muted">Answers come only from this note.</p>
        </div>
      </header>

      {hasUnsavedChanges && <p className="ai-warning">Save your changes first. The AI reads the saved note.</p>}

      <button className="ai-summary-btn" onClick={makeSummary} disabled={busy}>
        {thinking === 'summary' ? 'Summarising…' : summary ? 'Summary ready ✓' : 'Summarise this note'}
      </button>
      {thinking === 'summary' && <ThinkingDots />}
      {summary && (
        <div className="ai-result">
          <span className="ai-result-label">Summary</span>
          {cleanAiText(summary)}
        </div>
      )}

      <div className="ai-divider" />

      <form className="ai-ask" onSubmit={handleAsk}>
        <input
          placeholder="Ask anything about this note…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={500}
        />
        <button type="submit" disabled={busy || !question.trim()}>
          {thinking === 'ask' ? '…' : 'Ask'}
        </button>
      </form>

      <div className="ai-suggestions">
        {SUGGESTIONS.map((text) => (
          <button key={text} type="button" className="ai-suggestion" disabled={busy} onClick={() => askSuggestion(text)}>
            {text}
          </button>
        ))}
      </div>

      {thinking === 'ask' && <ThinkingDots />}
      {answer && (
        <div className="ai-result">
          <span className="ai-result-label">Answer</span>
          {cleanAiText(answer)}
        </div>
      )}

      {error && <p className="error">{error}</p>}
    </section>
  );
}

function ThinkingDots() {
  return (
    <div className="ai-thinking" aria-label="AI is thinking">
      <span />
      <span />
      <span />
    </div>
  );
}
