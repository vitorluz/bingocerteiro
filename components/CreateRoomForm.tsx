"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { request } from "@/lib/socket-client";
import { RoomCodeForm } from "./RoomCodeForm";

export function CreateRoomForm() {
  const router = useRouter();
  const [prize, setPrize] = useState("");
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
    <div className="w-full max-w-md grid gap-5 sm:gap-6">
      <form
        className="grid gap-3 card p-4 sm:p-5 bg-white min-w-0"
        onSubmit={(e) => {
          e.preventDefault();
          void create();
        }}
      >
        <label htmlFor="premio" className="font-display font-bold text-xl text-col-i">
          🎤 Sou o anfitrião
        </label>
        <p className="text-sm text-ink/60 -mt-2">Qual é o prêmio da primeira rodada?</p>
        <input
          id="premio"
          value={prize}
          onChange={(e) => setPrize(e.target.value)}
          placeholder="Ex: Panetone da vovó"
          className="input text-lg w-full min-w-0"
          maxLength={60}
        />
        <button disabled={busy} className="btn bg-col-g text-ink text-lg py-3">
          {busy ? "Criando..." : "Criar sala e gerar QR code"}
        </button>
        {error && <p className="text-col-i text-sm">{error}</p>}
      </form>

      <div className="grid gap-3 card p-4 sm:p-5 bg-white min-w-0">
        <label className="font-display font-bold text-xl text-col-b">🙋 Quero jogar</label>
        <RoomCodeForm />
      </div>
    </div>
  );
}
