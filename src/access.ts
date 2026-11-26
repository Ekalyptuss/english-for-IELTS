export function parsePrivateOrigin(value: string | undefined): string | undefined {
  if (value === undefined || value === '') return undefined;
  if (!URL.canParse(value)) throw new Error('PRIVATE_ORIGIN harus berupa alamat HTTPS lengkap.');
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('PRIVATE_ORIGIN harus berupa origin HTTPS tanpa path, kredensial, query, atau fragment.');
  }
  return url.origin;
}

export function requiresAccessKey(isLoopback: boolean, privateOrigin: string | undefined): boolean {
  return !isLoopback || privateOrigin !== undefined;
}

export function isAllowedOrigin(requestUrl: URL, origin: string | undefined, privateOrigin: string | undefined): boolean {
  if (origin === undefined) return true;
  // Serve may preserve the public Host or replace it with the loopback upstream.
  if (privateOrigin && origin === privateOrigin) return true;
  return origin === requestUrl.origin
    && (!privateOrigin || requestUrl.hostname !== new URL(privateOrigin).hostname);
}
