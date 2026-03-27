import { projectId } from '/utils/supabase/info';

const LEGACY_FUNCTION_SLUG = 'make-server-b8b528b2';

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '');

const configuredBaseUrl = trimTrailingSlash(
  (import.meta.env.VITE_SUPABASE_FUNCTION_BASE_URL as string | undefined)?.trim() || '',
);
const configuredFunctionSlug =
  (import.meta.env.VITE_SUPABASE_FUNCTION_SLUG as string | undefined)?.trim() || LEGACY_FUNCTION_SLUG;
const configuredRoutePrefix =
  (import.meta.env.VITE_SUPABASE_FUNCTION_ROUTE_PREFIX as string | undefined)?.trim() || '';

const legacyBase = `https://${projectId}.supabase.co/functions/v1/${LEGACY_FUNCTION_SLUG}`;

const defaultBaseCandidates = [
  `https://${projectId}.supabase.co/functions/v1/${configuredFunctionSlug}`,
  configuredRoutePrefix
    ? `https://${projectId}.supabase.co/functions/v1/${configuredFunctionSlug}/${configuredRoutePrefix}`
    : legacyBase,
  legacyBase,
];

const functionBaseCandidates = (configuredBaseUrl ? [configuredBaseUrl] : defaultBaseCandidates).filter(
  (base, index, allBases) => base && allBases.indexOf(base) === index,
);

function stripLeadingPrefix(path: string, prefix: string) {
  if (!prefix || prefix === '/') return path;
  if (path === prefix) return '/';
  if (path.startsWith(`${prefix}/`)) return path.slice(prefix.length) || '/';
  return path;
}

const normalizeEndpoint = (endpoint: string) => {
  const withLeadingSlash = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const collapsed = withLeadingSlash.replace(/\/{2,}/g, '/');

  // Defensive: callers sometimes include the function slug or route prefix in the endpoint already.
  // Since baseUrl already includes the function slug (and may include a route prefix), strip these
  // to avoid URLs like /functions/v1/<slug>/<slug>/...
  const prefixesToStrip = [
    `/${configuredFunctionSlug}`,
    `/${LEGACY_FUNCTION_SLUG}`,
    configuredRoutePrefix ? `/${configuredRoutePrefix}` : '',
  ].filter(Boolean) as string[];

  const stripped = prefixesToStrip.reduce((acc, prefix) => stripLeadingPrefix(acc, prefix), collapsed);
  return stripped.startsWith('/') ? stripped : `/${stripped}`;
};

export function getFunctionApiUrl(endpoint: string, baseUrl = functionBaseCandidates[0]) {
  return `${baseUrl}${normalizeEndpoint(endpoint)}`;
}

export async function fetchFunctionApi(endpoint: string, init?: RequestInit) {
  const normalizedEndpoint = normalizeEndpoint(endpoint);
  let lastResponse: Response | null = null;
  let lastError: unknown = null;

  for (const baseUrl of functionBaseCandidates) {
    try {
      const response = await fetch(`${baseUrl}${normalizedEndpoint}`, init);
      if (response.status === 404 && functionBaseCandidates.length > 1) {
        lastResponse = response;
        continue;
      }
      return response;
    } catch (error) {
      lastError = error;
    }
  }

  if (lastResponse) {
    return lastResponse;
  }

  throw lastError ?? new Error('Could not reach Supabase Edge Function endpoint.');
}
