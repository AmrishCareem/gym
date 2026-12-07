declare global {
  interface Window {
    __IRONLOG_BASE__?: string;
  }
}

export function getAppBase(): string {
  const raw =
    typeof window !== 'undefined' ? (window.__IRONLOG_BASE__ ?? '') : '';
  return raw.replace(/\/+$/, '');
}

export function apiUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${getAppBase()}${clean}`;
}

export function assetUrl(path: string): string {
  if (!path) return path;
  if (
    path.startsWith('data:') ||
    path.startsWith('http://') ||
    path.startsWith('https://')
  ) {
    return path;
  }
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${getAppBase()}${clean}`;
}
