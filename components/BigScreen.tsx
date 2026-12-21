"use client";

import { useCallback } from "react";
import { useOrigin } from "@/hooks/useClientValue";
import { useRoom } from "@/hooks/useRoom";
import { request } from "@/lib/socket-client";
import { PATTERN_LABELS, ROOM_NOT_FOUND } from "@/lib/bingo/types";
import { RoomNotFound } from "./RoomNotFound";
import { Ball } from "./Ball";
import { DrawnGrid } from "./DrawnGrid";
import { QrCode } from "./QrCode";
import { WinnerOverlay } from "./WinnerOverlay";

export function BigScreen({ code }: { code: string }) {
  const origin = useOrigin();
  const subscribe = useCallback(() => request("room:watch", { code }), [code]);
  const room = useRoom(subscribe);
  const snap = room.snapshot;

  if (room.error === ROOM_NOT_FOUND && !snap) return <RoomNotFound code={code} />;
  if (room.error && !snap) {
    return <main className="flex-1 flex items-center justify-center text-2xl text-col-i">{room.error}</main>;
  }
  if (!snap) return <main className="flex-1 flex items-center justify-center text-ink/60">Conectando...</main>;

  const round = snap.round;
  const last = room.lastBall;

  return (
    <main className="flex-1 grid grid-rows-[auto_1fr_auto] p-8 gap-6 max-w-7xl mx-auto w-full">
      {room.win && <WinnerOverlay win={room.win} drawn={snap.drawn} onClose={room.dismissWin} />}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-bold">
            Bingo <span className="text-col-i">sem</span> <span className="text-col-b">engolir</span> <span className="text-col-n">barriga</span>
          </h1>
          <p className="text-2xl font-display text-ink/70 mt-1">
            🎁 {snap.prizeName}
            {round ? ` · ${PATTERN_LABELS[round.pattern]}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-ink/60 font-semibold">Entre pelo código</p>
            <p className="font-mono text-5xl font-black tracking-[.3em] text-col-i">{code}</p>
            <p className="text-ink/60 mt-1">{snap.players.filter((p) => p.connected).length} jogando</p>
          </div>
          {origin && <QrCode value={`${origin}/sala/${code}`} size={140} />}
        </div>
      </header>

      <section className="grid lg:grid-cols-[1fr_1fr] gap-8 items-center">
        <div className="flex items-center justify-center">
          <Ball number={last?.number ?? null} nickname={last?.nickname} size="xl" />
        </div>
        <div className="card p-6">
          <DrawnGrid drawn={snap.drawn} lastNumber={last?.number} />
        </div>
      </section>

      <footer className="flex items-center justify-between text-ink/60 font-semibold text-lg">
        <span>{snap.drawn.length}/75 pedras cantadas</span>
        <span>
          {!round ? "Aguardando a rodada começar" : round.status === "em-andamento" ? "Rodada em andamento" : "Rodada encerrada"}
        </span>
      </footer>
    </main>
  );
}
