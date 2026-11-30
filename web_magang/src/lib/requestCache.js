const responseCache = new Map();
const pendingRequests = new Map();

export function readResponseCache(key) {
  return responseCache.get(key);
}

export function clearResponseCache() {
  responseCache.clear();
  pendingRequests.clear();
}

export function invalidateResponseCache(key) {
  responseCache.delete(key);
}

export function fetchWithCache(key, fetcher) {
  const pending = pendingRequests.get(key);

  if (pending) return pending;

  const request = fetcher()
    .then((data) => {
      responseCache.set(key, data);
      return data;
    })
    .finally(() => {
      pendingRequests.delete(key);
    });

  pendingRequests.set(key, request);

  return request;
}
