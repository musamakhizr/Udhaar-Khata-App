import { useCallback, useRef, useState } from 'react';

/**
 * Runs database work one job at a time, in the order it was asked for, so quick taps
 * cannot overtake each other. A failure is kept in `problem` for the screen to show.
 */
export function useWriteQueue() {
  const [problem, setProblem] = useState<string | null>(null);
  const tail = useRef<Promise<void>>(Promise.resolve());

  const enqueue = useCallback((job: () => Promise<void>) => {
    tail.current = tail.current.then(job).catch((error: unknown) => {
      console.error(error);
      setProblem('Your last change could not be saved. Please close the app and open it again.');
    });
  }, []);

  return { enqueue, problem };
}
