import { getErrorMessage, toApiError } from '@/utils/error.utils';
import { useCallback, useState } from 'react';

/**
 * Helper for pages that need a consistent API error message in UI state.
 */
export function useApiError() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const captureError = useCallback((error: unknown) => {
    setErrorMessage(getErrorMessage(error));
    return toApiError(error);
  }, []);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  return {
    errorMessage,
    captureError,
    clearError,
    setErrorMessage,
  };
}
