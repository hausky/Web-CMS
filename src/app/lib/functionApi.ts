const API_PREFIX = '/api';

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '');

function normalizeEndpoint(endpoint: string) {
  const withLeadingSlash = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const collapsed = withLeadingSlash.replace(/\/{2,}/g, '/');
  if (collapsed === API_PREFIX) {
    return '/';
  }
  if (collapsed.startsWith(`${API_PREFIX}/`)) {
    return collapsed.slice(API_PREFIX.length);
  }
  return collapsed;
}

export function getFunctionApiUrl(endpoint: string) {
  const configuredBase = trimTrailingSlash(
    (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || API_PREFIX,
  );
  return `${configuredBase}${normalizeEndpoint(endpoint)}`;
}

export async function fetchFunctionApi(endpoint: string, init?: RequestInit) {
  return fetch(getFunctionApiUrl(endpoint), {
    credentials: 'same-origin',
    ...init,
  });
}
