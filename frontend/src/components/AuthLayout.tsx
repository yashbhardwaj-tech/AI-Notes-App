import type { ReactNode } from 'react';
import './AuthLayout.css';

const FEATURES = [
  { icon: '📝', text: 'Write and organise notes with tags' },
  { icon: '🔎', text: 'Find any note in seconds' },
  { icon: '✨', text: 'AI summaries in one click' },
  { icon: '💬', text: 'Ask questions about your notes' },
];

/** Two-column page for Login / Signup: app intro on the left, form on the right. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-layout">
      <section className="auth-intro">
        <h1>
          Your notes,
          <br />
          <span>made smarter.</span>
        </h1>
        <p>Write it down once. Let AI summarise it and answer your questions.</p>
        <ul>
          {FEATURES.map((f) => (
            <li key={f.text}>
              <span>{f.icon}</span>
              {f.text}
            </li>
          ))}
        </ul>
      </section>

      <section className="auth-form-wrap">{children}</section>
    </main>
  );
}
