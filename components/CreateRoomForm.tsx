"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { request } from "@/lib/socket-client";

export function CreateRoomForm() {
  const router = useRouter();
  const [prize, setPrize] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setBusy(true);
    setError(null);
    try {
      const res = await request("host:create", { prizeName: prize });
      localStorage.setItem(`bingo:host:${res.code}`, res.hostToken);
      router.push(`/host/${res.code}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-md grid gap-6">
      <form
        className="grid gap-3 card p-5 bg-white"
        onSubmit={(e) => {
          e.preventDefault();
          void create();
        }}
      >
        <label className="font-display font-bold text-xl text-col-i">🎤 Sou o anfitrião</label>
        <input
          value={prize}
          onChange={(e) => setPrize(e.target.value)}
          placeholder="Nome do prêmio (ex: Panetone da vovó)"
          className="input text-lg"
          maxLength={60}
        />
        <button disabled={busy} className="btn bg-col-g text-ink text-lg py-3">
          {busy ? "Criando..." : "Criar sala e gerar QR code"}
        </button>
        {error && <p className="text-col-i text-sm">{error}</p>}
      </form>

      <form
        className="grid gap-3 card p-5 bg-white"
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim()) router.push(`/sala/${code.trim().toUpperCase()}`);
        }}
      >
        <label className="font-display font-bold text-xl text-col-b">🙋 Quero jogar</label>
        <div className="flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="CÓDIGO"
            className="input flex-1 text-lg uppercase tracking-[.3em] font-mono"
            maxLength={6}
          />
          <button className="btn bg-col-b text-white px-5">Entrar</button>
        </div>
      </form>
    </div>
  );
}
