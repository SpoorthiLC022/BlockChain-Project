import { useState, useCallback } from 'react';

/**
 * Custom hook that persists state to localStorage.
 * 
 * Extracts the duplicated pendingSyncData/localStorage pattern from
 * Dashboard.jsx and GenerateQR.jsx into a single reusable hook.
 * 
 * @param {string} key - The localStorage key to persist under
 * @param {*} defaultValue - The default value if nothing is stored
 * @returns {[*, Function]} - [value, setValue] tuple (setValue also persists to localStorage)
 */
export default function usePersistentState(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) {
        return JSON.parse(stored);
      }
    } catch {
      // Gracefully handle corrupted localStorage data
      console.warn(`Failed to parse localStorage key "${key}". Using default value.`);
    }
    return defaultValue;
  });

  const setPersistentValue = useCallback((newValue) => {
    setValue((prev) => {
      const resolved = typeof newValue === 'function' ? newValue(prev) : newValue;
      try {
        if (resolved === null || resolved === undefined) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, JSON.stringify(resolved));
        }
      } catch {
        console.warn(`Failed to persist state to localStorage key "${key}".`);
      }
      return resolved;
    });
  }, [key]);

  return [value, setPersistentValue];
}
