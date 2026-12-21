"use client";

import Link from "next/link";
import { RoomCodeForm } from "./RoomCodeForm";

export function RoomNotFound({ code }: { code: string }) {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 gap-6 text-center">
      <span className="text-7xl animate-wiggle">🤷</span>
      <div>
        <h1 className="text-4xl font-bold">Sala não encontrada</h1>
        <p className="text-ink/70 mt-2 max-w-sm">
          Não existe sala com o código <span className="font-mono font-bold text-col-i tracking-widest">{code}</span>. Ela pode
          ter acabado ou o código foi digitado errado.
        </p>
      </div>
      <div className="w-full max-w-sm card p-5 grid gap-3 text-left">
        <p className="font-display font-bold text-xl text-col-b">Tentar outro código</p>
        <RoomCodeForm />
      </div>
      <Link href="/" className="btn bg-col-g text-ink px-6 py-3 text-lg">
        ← Voltar ao início
      </Link>
    </main>
  );
}

export function RoomChecking() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 gap-3">
      <span className="text-5xl animate-float">🎱</span>
      <p className="font-display text-xl text-ink/60">Procurando a sala...</p>
    </main>
  );
}
