import urlJoin from 'url-join';

export function joinUrl(...parts: ReadonlyArray<string | null | undefined>): string {
  const filtered = parts.filter((part): part is string => Boolean(part && part.length > 0));
  if (filtered.length === 0) {
    return '';
  }

  return urlJoin(...filtered);
}

export function sanitizeReturnTo(raw: string | null | undefined, fallback = '/'): string {
  if (!raw) {
    return fallback;
  }

  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }

  return trimmed;
}
