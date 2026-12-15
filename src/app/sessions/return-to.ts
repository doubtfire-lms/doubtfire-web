export const RETURN_TO_KEY = 'ontrackReturnTo';

export function safeReturnTo(value: string | null | undefined): string | undefined {
  return value?.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
    ? value
    : undefined;
}

export function currentReturnTo(): string | undefined {
  const url = new URL(window.location.href);
  if (url.pathname === '/sign_in' || url.pathname === '/timeout') {
    return safeReturnTo(url.searchParams.get('returnTo'));
  }

  return safeReturnTo(`${url.pathname}${url.search}${url.hash}`);
}

export function signInUrl(returnTo?: string): string {
  const destination = safeReturnTo(returnTo);
  return destination ? `/sign_in?returnTo=${encodeURIComponent(destination)}` : '/sign_in';
}
