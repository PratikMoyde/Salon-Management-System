import { getErrorMessage } from '@/utils/error.utils';
import { useCallback, useEffect, useState } from 'react';

interface UseAsyncResourceResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

/**
 * Loads server data for a page. Callers own empty-state rendering.
 * `loader` should be a stable function (module-level API) or memoized.
 */
export function useAsyncResource<T>(loader: () => Promise<T>): UseAsyncResourceResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const result = await loader();
        if (cancelled) return;
        setData(result);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setData(null);
        setError(getErrorMessage(err));
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loader, requestId]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setRequestId((value) => value + 1);
  }, []);

  return { data, loading, error, reload };
}
