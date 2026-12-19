'use client';

import { useCallback, useEffect, useState } from 'react';
import type { AdminResult } from '@/lib/admin/types';

// Carrega dados de uma ação do servidor e permite recarregar
export function useLoad<T>(fn: () => Promise<AdminResult<T>>, key: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fn()
      .then((r) => {
        if (!alive) return;
        if (r.ok) {
          setData(r.data);
          setError('');
        } else {
          setError(r.message);
        }
        setLoading(false);
      })
      .catch(() => {
        if (alive) {
          setError('Erro de ligação. Tente novamente.');
          setLoading(false);
        }
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, loading, reload };
}
