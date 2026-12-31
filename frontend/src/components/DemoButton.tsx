import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { errorMessage } from '../utils/errorMessage';

/** "Try the demo": opens a fresh account with sample notes, no signup needed. */
export function DemoButton() {
  const { demo } = useAuth();
  const navigate = useNavigate();
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');

  const handleClick = async () => {
    setOpening(true);
    setError('');
    try {
      await demo(() => navigate('/chat')); // straight to the AI chat, the best first look
    } catch (err) {
      setError(errorMessage(err));
      setOpening(false);
    }
  };

  return (
    <div className="auth-demo">
      <span className="auth-or">or</span>
      <button type="button" className="auth-demo-btn" disabled={opening} onClick={() => void handleClick()}>
        {opening ? 'Opening the demo…' : 'Try the demo, no signup'}
      </button>
      <p className="auth-demo-hint">A fresh account with sample notes. It opens the AI chat.</p>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
