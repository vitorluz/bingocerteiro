"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrCode({ value, size = 220 }: { value: string; size?: number }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, { width: size * 2, margin: 1, color: { dark: "#1f1235", light: "#ffffff" } }).then(
      (url) => alive && setSrc(url),
    );
    return () => {
      alive = false;
    };
  }, [value, size]);
  if (!src) return <div style={{ width: size, height: size }} className="bg-white rounded-2xl animate-pulse border-[3px] border-ink" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} width={size} height={size} alt={`QR code para ${value}`} className="rounded-2xl bg-white p-2 border-[3px] border-ink shadow-[4px_4px_0_#1f1235]" />;
}
