export type AppErrorIcon = 'network' | 'session' | 'missing' | 'refresh' | 'generic';

export type AppErrorPresentation = {
  category: string;
  title: string;
  message: string;
  detail?: string;
  reference?: string;
  icon: AppErrorIcon;
};

function errorText(error: Error & { digest?: string }): string {
  return error.message?.trim() ?? '';
}

function isSafeDetail(message: string): boolean {
  if (!message || message.length > 140) return false;
  if (message.includes('\n')) return false;
  const lower = message.toLowerCase();
  if (lower.includes(' at ') || lower.includes('node_modules') || lower.includes('prisma')) {
    return false;
  }
  return true;
}

export function getAppErrorPresentation(error: Error & { digest?: string }): AppErrorPresentation {
  const raw = errorText(error);
  const msg = raw.toLowerCase();

  if (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('load failed') ||
    msg.includes('econnrefused') ||
    msg.includes('etimedout')
  ) {
    return {
      category: 'Connection issue',
      title: 'Unable to reach the server',
      message:
        'We could not load this page because the connection was interrupted. Check your internet connection, then try again.',
      icon: 'network',
      reference: error.digest,
    };
  }

  if (msg.includes('loading chunk') || msg.includes('chunkloaderror') || msg.includes('dynamically imported module')) {
    return {
      category: 'Application update',
      title: 'This page needs a refresh',
      message:
        'A newer version of the application may be available. Reloading the page should restore access.',
      icon: 'refresh',
      reference: error.digest,
    };
  }

  if (
    msg.includes('unauthorized') ||
    msg.includes('unauthenticated') ||
    msg.includes('session') ||
    msg.includes('401')
  ) {
    return {
      category: 'Session expired',
      title: 'Please sign in again',
      message: 'Your session is no longer active. Sign in to continue working in your workspace.',
      icon: 'session',
      reference: error.digest,
    };
  }

  if (msg.includes('not found') || msg.includes('404')) {
    return {
      category: 'Unavailable',
      title: 'This content could not be found',
      message:
        'The page or record you requested is missing or may have been moved. Return home or try again.',
      icon: 'missing',
      reference: error.digest,
    };
  }

  const detail = isSafeDetail(raw) ? raw : undefined;

  return {
    category: 'Page could not load',
    title: detail ? 'Something blocked this screen' : 'We hit an unexpected problem',
    message: detail
      ? 'The issue below may help explain what went wrong. You can retry loading the page or return home.'
      : 'An error occurred while loading this page. Retrying usually fixes temporary issues.',
    detail,
    icon: 'generic',
    reference: error.digest,
  };
}
