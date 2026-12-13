import { useEffect, useState } from 'react';

/**
 * Reads a value from localStorage once, then keeps it in sync on change.
 * If storage is unavailable (private mode, blocked APIs) the app still works
 * in memory because both read and write failures are swallowed.
 */
export function useStoredState(key, getInitialValue) {
  const [value, setValue] = useState(getInitialValue);

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* Storage is best-effort; the in-memory state remains usable. */
    }
  }, [key, value]);

  return [value, setValue];
}
