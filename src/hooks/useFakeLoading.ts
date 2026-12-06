import { useEffect, useState } from 'react';

/** Simulates a network round-trip on first mount so skeletons are exercised without a backend. */
export function useFakeLoading(ms = 450) {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const id = setTimeout(() => setLoading(false), ms); return () => clearTimeout(id); }, [ms]);
  return loading;
}
