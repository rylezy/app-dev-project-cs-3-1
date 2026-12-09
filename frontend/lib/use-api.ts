"use client";
import { useCallback, useEffect, useState } from "react";
import { api, describe } from "./api";
export function useApi<T>(url: string | null) {
  const [revision, setRevision] = useState(0);
  const key = `${url}:${revision}`;
  const [result, setResult] = useState<{ key: string; data?: T; error?: string }>({ key: "" });
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    api<T>(url, { signal: controller.signal }).then(data => setResult({ key, data })).catch(error => {
      if (!controller.signal.aborted) setResult({ key, error: describe(error) });
    });
    return () => controller.abort();
  }, [url, key]);
  const reload = useCallback(() => setRevision(n => n + 1), []);
  return { data: result.key === key ? result.data : undefined, error: result.key === key ? result.error : undefined, loading: !!url && result.key !== key, reload };
}

export function useClock() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const update = () => setNow(Date.now());
    const first = setTimeout(update, 0);
    const timer = setInterval(update, 1000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, []);
  return now;
}
