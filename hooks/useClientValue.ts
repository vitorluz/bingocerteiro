"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
function emit() {
  for (const l of listeners) l();
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

/**
 * Lê uma chave do localStorage sem causar mismatch de hidratação:
 * no servidor (e no primeiro render do cliente) retorna `undefined`.
 */
export function useLocalStorage(key: string): [string | null | undefined, (value: string | null) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => undefined,
  );
  const set = useCallback(
    (v: string | null) => {
      if (v === null) localStorage.removeItem(key);
      else localStorage.setItem(key, v);
      emit();
    },
    [key],
  );
  return [value, set];
}

const noop = () => () => {};

/** window.location.origin no cliente, "" no servidor */
export function useOrigin(): string {
  return useSyncExternalStore(noop, () => window.location.origin, () => "");
}

export function useIsSupported(check: () => boolean): boolean {
  return useSyncExternalStore(noop, check, () => false);
}
