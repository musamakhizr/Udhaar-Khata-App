import { useMemo } from 'react';

import { makeAccounts } from '../domain/khata';
import { useToday } from '../kit/useToday';
import { useData } from '../store';

export function useKhata() {
  const { data, change } = useData();
  const today = useToday();
  const accounts = useMemo(() => makeAccounts(data.people, data.entries), [data]);
  return { accounts, shop: data.shop, today, change };
}
