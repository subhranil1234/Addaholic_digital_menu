import { useEffect, useState } from 'react';
import { parseTableFromSearch } from '../utils/tableParam';

export function useTableNumber(): string | null {
  const [table, setTable] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return parseTableFromSearch(window.location.search);
  });

  useEffect(() => {
    const sync = () => {
      setTable(parseTableFromSearch(window.location.search));
    };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  return table;
}
