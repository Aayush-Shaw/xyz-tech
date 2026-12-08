"use client";

import { useCallback, useEffect, useState } from "react";

type LoadState<T> = {
  forLoad: () => Promise<T>;
  forKey: number;
  data: T | null;
  error: string | null;
};

export function useLoad<T>(load: () => Promise<T>): {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  reload: () => void;
} {
  const [state, setState] = useState<LoadState<T> | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let isCancelled = false;

    load()
      .then((result) => {
        if (isCancelled) {
          return;
        }
        setState({
          forLoad: load,
          forKey: reloadKey,
          data: result,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (isCancelled) {
          return;
        }
        const message = err instanceof Error ? err.message : "Failed to load data.";
        setState({
          forLoad: load,
          forKey: reloadKey,
          data: null,
          error: message,
        });
      });

    return () => {
      isCancelled = true;
    };
  }, [load, reloadKey]);

  const isSettled = state !== null && state.forLoad === load && state.forKey === reloadKey;

  return {
    data: isSettled ? state.data : null,
    isLoading: !isSettled,
    error: isSettled ? state.error : null,
    reload,
  };
}
