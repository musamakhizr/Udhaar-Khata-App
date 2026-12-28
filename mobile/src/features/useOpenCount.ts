import { useState } from 'react';

/** Counts how often a sheet was opened. As a key it gives every opening a new, empty form. */
export function useOpenCount(open: boolean): number {
  const [count, setCount] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setCount(count + 1);
  }
  return count;
}
