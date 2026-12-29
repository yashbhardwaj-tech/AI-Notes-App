import { useEffect, useRef } from 'react';

/** Ctrl+S (Cmd+S on Mac) runs onSave instead of the browser's "Save page". */
export function useSaveShortcut(onSave: () => void) {
  // Keep the latest onSave in a ref, so the listener is added only once
  const saveRef = useRef(onSave);
  useEffect(() => {
    saveRef.current = onSave;
  });

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey); // cleanup when leaving the page
  }, []);
}
