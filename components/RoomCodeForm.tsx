"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { request } from "@/lib/socket-client";
import { ROOM_CODE_RE, ROOM_NOT_FOUND } from "@/lib/bingo/types";

/** Campo de código que só navega se a sala existir. */
export function RoomCodeForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    const c = code.trim().toUpperCase();
    if (!c) return;
    setError(null);
    if (!ROOM_CODE_RE.test(c)) {
      setError(ROOM_NOT_FOUND);
      return;
    }
    setBusy(true);
    try {
      const { exists } = await request("room:exists", { code: c });
      if (!exists) {
        setError(ROOM_NOT_FOUND);
        return;
      }
      router.push(`/sala/${c}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="grid gap-2 min-w-0"
      onSubmit={(e) => {
        e.preventDefault();
        void go();
      }}
    >
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError(null);
          }}
          placeholder="CÓDIGO"
          aria-label="Código da sala"
          className="input w-0 flex-1 min-w-0 text-lg uppercase tracking-[.3em] font-mono"
          maxLength={4}
        />
        <button disabled={busy || !code.trim()} className="btn bg-col-b text-white px-5">
          {busy ? "..." : "Entrar"}
        </button>
      </div>
      {error && <p className="text-col-i text-sm font-semibold">{error}</p>}
    </form>
  );
}
