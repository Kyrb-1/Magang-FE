import { useCallback, useEffect, useState } from "react";
import { fetchWithCache, invalidateResponseCache, readResponseCache } from "../lib/requestCache";

export default function useApiResource(fetcher, { key } = {}) {
  const resourceKey = key ?? fetcher;
  const [snapshot, setSnapshot] = useState(() => {
    const cached = readResponseCache(resourceKey);
    return { key: cached === undefined ? null : resourceKey, data: cached ?? null, error: null };
  });
  const [settled, setSettled] = useState({ key: null, revision: -1 });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;

    const settle = () => {
      if (active) setSettled({ key: resourceKey, revision });
    };

    fetchWithCache(resourceKey, fetcher)
      .then((data) => {
        if (!active) return;

        setSnapshot({ key: resourceKey, data, error: null });
        settle();
      })
      .catch((error) => {
        if (!active) return;

        setSnapshot((current) => ({
          key: resourceKey,
          data: current.key === resourceKey ? current.data : null,
          error,
        }));
        settle();
      });

    return () => {
      active = false;
    };
  }, [resourceKey, fetcher, revision]);

  const reload = useCallback(() => {
    invalidateResponseCache(resourceKey);
    setRevision((current) => current + 1);
  }, [resourceKey]);

  const isCurrent = settled.key === resourceKey && settled.revision === revision;
  const hasCurrentData = snapshot.key === resourceKey && snapshot.data !== null;

  return {
    data: snapshot.data,
    error: snapshot.error,
    loading: snapshot.key !== resourceKey || (!isCurrent && !hasCurrentData),
    refreshing: !isCurrent && hasCurrentData,
    reload,
  };
}
