'use client';

import { useEffect } from 'react';
import '@/components/errors/error-state.css';
import AppErrorState from '@/components/errors/AppErrorState';
import DatabaseUnavailable from '@/components/errors/DatabaseUnavailable';
import { getAppErrorPresentation } from '@/lib/errors/appErrorPresentation';
import { isDbConnectionError } from '@/lib/db/connectionError';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  if (isDbConnectionError(error)) {
    return <DatabaseUnavailable onRetry={reset} />;
  }

  return (
    <AppErrorState presentation={getAppErrorPresentation(error)} onRetry={reset} />
  );
}
