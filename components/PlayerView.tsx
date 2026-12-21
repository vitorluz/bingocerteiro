"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useLocalStorage } from "@/hooks/useClientValue";
import { useRoom } from "@/hooks/useRoom";
import { request } from "@/lib/socket-client";
import { missingForPattern } from "@/lib/bingo/engine";
import { colorOf } from "@/lib/bingo/colors";
import { PATTERN_LABELS, ROOM_NOT_FOUND } from "@/lib/bingo/types";
import { useRoomExists } from "@/hooks/useRoomExists";
import { RoomChecking, RoomNotFound } from "./RoomNotFound";
import { Ball } from "./Ball";
import { BingoCard } from "./BingoCard";
import { WinnerOverlay } from "./WinnerOverlay";

export function PlayerView({ code }: { code: string }) {
  const storageKey = `bingo:player:${code}`;
  const [playerId, setPlayerId] = useLocalStorage(storageKey);
  const [name, setName] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [roomGone, setRoomGone] = useState(false);

  // só assina a sala depois de ter um playerId (reconexão) ou após o join inicial
  const subscribe = useCallback(async () => {
    if (!playerId) return Promise.reject(new Error("__needs_join__"));
    const res = await request("room:join", { code, name: "", playerId });
    return res.snapshot;
  }, [code, playerId]);

  const room = useRoom(subscribe);
  const existence = useRoomExists(code);

  async function join() {
    if (!name.trim()) return;
    setJoining(true);
    setJoinError(null);
    try {
      const res = await request("room:join", { code, name });
      room.applySnapshot(res.snapshot);
      setPlayerId(res.playerId);
    } catch (e) {
      const msg = (e as Error).message;
      if (msg === ROOM_NOT_FOUND) setRoomGone(true);
      else setJoinError(msg);
    } finally {
      setJoining(false);
    }
  }

  if (playerId === undefined) return null;
  if (existence === "missing" || roomGone || room.error === ROOM_NOT_FOUND) return <RoomNotFound code={code} />;
  if (existence === "checking" && !room.snapshot) return <RoomChecking />;

  const snap = room.snapshot;
  const needsJoin = !playerId || (room.error && room.error !== "__needs_join__" && !snap);

  if (needsJoin || !snap) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
        <div className="text-center">
          <p className="text-ink/60 text-sm font-semibold">Sala</p>
          <p className="font-mono text-5xl font-black tracking-[.3em] text-col-i">{code}</p>
        </div>
        {room.error && room.error !== "__needs_join__" ? (
          <p className="text-col-i text-center font-semibold">{room.error}</p>
        ) : playerId && !snap ? (
          <p className="text-ink/60">Conectando...</p>
        ) : null}
        {(!playerId || (room.error && room.error !== "__needs_join__")) && (
          <form
            className="w-full max-w-sm grid gap-3 card p-5"
            onSubmit={(e) => {
              e.preventDefault();
              void join();
            }}
          >
            <label className="font-display font-bold text-xl text-col-b">Como te chamam?</label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              maxLength={24}
              className="input text-lg"
            />
            <button disabled={joining || !name.trim()} className="btn bg-col-g text-ink text-lg py-3">
              {joining ? "Entrando..." : "Pegar minha cartela"}
            </button>
            {joinError && <p className="text-col-i text-sm">{joinError}</p>}
          </form>
        )}
        <Link href="/" className="text-sm font-semibold text-ink/60 hover:text-ink hover:underline">
          ← Voltar ao início
        </Link>
      </main>
    );
  }

  const round = snap.round;
  const last = room.lastBall;
  const me = snap.players.find((p) => p.id === playerId);
  const iWonThis = room.win?.winners.some((w) => w.playerId === playerId) ?? false;
  const excluded = round?.excludePastWinners && me?.wonBefore && !round.winners.some((w) => w.playerId === playerId);
  const missing = snap.card && round ? missingForPattern(snap.card, new Set(snap.drawn), round.pattern) : null;

  return (
    <main className="flex-1 flex flex-col items-center p-4 gap-4 max-w-md mx-auto w-full">
      {room.win && <WinnerOverlay win={room.win} drawn={snap.drawn} isMe={iWonThis} onClose={room.dismissWin} />}

      <header className="w-full flex items-center justify-between">
        <div>
          <p className="text-ink/60 text-xs font-semibold">Sala {code}</p>
          <p className="font-display font-bold text-lg">{me?.name ?? "Você"}{me?.wonBefore ? " 🏆" : ""}</p>
        </div>
        <div className="text-right">
          <p className="text-ink/60 text-xs font-semibold">Prêmio</p>
          <p className="font-display font-bold text-col-i">🎁 {snap.prizeName}</p>
        </div>
      </header>

      {!round ? (
        <div className="card p-6 text-center w-full">
          <p className="text-5xl mb-2 animate-float inline-block">🪑</p>
          <p className="font-display font-bold text-2xl">Você está dentro!</p>
          <p className="text-ink/60 text-sm">Aguardando o anfitrião começar a rodada.</p>
        </div>
      ) : (
        <>
          <div className="w-full flex items-center justify-between text-sm">
            <span className="rounded-full bg-col-b text-white font-semibold px-3 py-1">{PATTERN_LABELS[round.pattern]}</span>
            {round.status === "em-andamento" ? (
              excluded ? (
                <span className="text-ink/60">Você já ganhou, só assistindo 😎</span>
              ) : missing !== null ? (
                <span className={`font-display font-bold ${missing <= 1 ? "text-col-i animate-tada inline-block" : "text-col-n"}`}>
                  {missing === 0 ? "BINGO!" : missing === 1 ? "Falta 1 pedra!" : `Faltam ${missing} pedras`}
                </span>
              ) : null
            ) : (
              <span className="text-ink/60">Rodada encerrada</span>
            )}
          </div>

          <Ball number={last?.number ?? null} nickname={last?.nickname} size="md" />
        </>
      )}

      {snap.card && <BingoCard card={snap.card} drawn={snap.drawn} lastNumber={last?.number} />}

      {snap.drawn.length > 0 && (
        <div className="w-full">
          <p className="text-xs text-ink/60 font-semibold mb-1">Últimas pedras</p>
          <div className="flex gap-1.5 flex-wrap">
            {[...snap.drawn].reverse().slice(0, 12).map((n) => (
              <span key={n} className="rounded-full border-2 border-ink text-white w-9 h-9 flex items-center justify-center text-sm font-bold" style={{ background: colorOf(n).hex }}>
                {n}
              </span>
            ))}
          </div>
        </div>
      )}

      <p className={`text-xs font-semibold mt-auto ${room.connected ? "text-col-n" : "text-col-i"}`}>
        {room.connected ? "● Ao vivo" : "● Reconectando..."}
      </p>
    </main>
  );
}
