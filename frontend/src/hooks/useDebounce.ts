import { useEffect, useState } from 'react';

/** Returns the value only after the user stops changing it for `delay` ms. */
export function useDebounce<T>(value: T, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // user typed again: cancel the old timer
  }, [value, delay]);

  return debounced;
}
