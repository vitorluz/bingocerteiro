"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useIsSupported } from "./useClientValue";

type Permissioned = typeof DeviceMotionEvent & { requestPermission?: () => Promise<"granted" | "denied"> };

/**
 * Detecta o gesto de sacudir o celular. No iOS é preciso pedir permissão
 * a partir de um clique; `enable()` faz isso.
 */
export function useShake(onShake: () => void, { threshold = 18, cooldownMs = 1200 } = {}) {
  const supported = useIsSupported(() => "DeviceMotionEvent" in window);
  const [enabled, setEnabled] = useState(false);
  const cb = useRef(onShake);
  const last = useRef(0);

  useEffect(() => {
    cb.current = onShake;
  }, [onShake]);

  useEffect(() => {
    if (!enabled) return;
    const handler = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const mag = Math.sqrt((a.x ?? 0) ** 2 + (a.y ?? 0) ** 2 + (a.z ?? 0) ** 2) - 9.81;
      const now = Date.now();
      if (Math.abs(mag) > threshold && now - last.current > cooldownMs) {
        last.current = now;
        cb.current();
      }
    };
    window.addEventListener("devicemotion", handler);
    return () => window.removeEventListener("devicemotion", handler);
  }, [enabled, threshold, cooldownMs]);

  const enable = useCallback(async () => {
    const DME = (window as unknown as { DeviceMotionEvent?: Permissioned }).DeviceMotionEvent;
    if (!DME) return false;
    if (typeof DME.requestPermission === "function") {
      try {
        const res = await DME.requestPermission();
        if (res !== "granted") return false;
      } catch {
        return false;
      }
    }
    setEnabled(true);
    return true;
  }, []);

  const disable = useCallback(() => setEnabled(false), []);

  return { supported, enabled, enable, disable };
}
