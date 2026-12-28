import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { dayOf } from './logic/calendar';

/** Today. It changes when the app is opened again after midnight. */
export function useToday() {
  const [today, setToday] = useState(() => dayOf(new Date()));
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(dayOf(new Date()));
    });
    return () => listener.remove();
  }, []);
  return today;
}
