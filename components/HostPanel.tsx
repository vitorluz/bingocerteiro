"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useLocalStorage, useOrigin } from "@/hooks/useClientValue";
import { useRoom } from "@/hooks/useRoom";
import { useShake } from "@/hooks/useShake";
import { request } from "@/lib/socket-client";
import { PATTERN_LABELS, ROOM_NOT_FOUND, type Pattern } from "@/lib/bingo/types";
import { RoomNotFound } from "./RoomNotFound";
import { Ball } from "./Ball";
import { DrawnGrid } from "./DrawnGrid";
import { QrCode } from "./QrCode";
import { WinnerOverlay } from "./WinnerOverlay";

const AUTO_OPTIONS: { label: string; value: number | null }[] = [
  { label: "Manual (só sacudindo)", value: null },
  { label: "A cada 10 s", value: 10 },
  { label: "A cada 30 s", value: 30 },
  { label: "A cada 1 min", value: 60 },
  { label: "A cada 2 min", value: 120 },
  { label: "A cada 5 min", value: 300 },
];

export function HostPanel({ code }: { code: string }) {
  const [hostToken] = useLocalStorage(`bingo:host:${code}`);
  const origin = useOrigin();

  const subscribe = useCallback(() => {
    if (!hostToken) return Promise.reject(new Error("Você não é o anfitrião desta sala neste aparelho."));
    return request("host:auth", { code, hostToken });
  }, [code, hostToken]);

  const room = useRoom(subscribe);
  const snap = room.snapshot;
  const round = snap?.round ?? null;
  const inProgress = round?.status === "em-andamento";

  const [pattern, setPattern] = useState<Pattern>("linha-horizontal");
  const [prizeInput, setPrizeInput] = useState<string | null>(null);
  const [exclude, setExclude] = useState(true);
  const [auto, setAuto] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const prize = prizeInput ?? snap?.prizeName ?? "";
  const act = useCallback(
    async (fn: () => Promise<unknown>) => {
      setBusy(true);
      setActionError(null);
      try {
        await fn();
      } catch (e) {
        setActionError((e as Error).message);
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  const draw = useCallback(() => {
    if (!hostToken || !inProgress || busy) return;
    setShaking(true);
    setTimeout(() => setShaking(false), 600);
    void act(() => request("host:draw", { code, hostToken }));
  }, [hostToken, inProgress, busy, act, code]);

  const shake = useShake(draw);

  if (hostToken === undefined) return null;
  if (room.error === ROOM_NOT_FOUND && !snap) return <RoomNotFound code={code} />;
  if (!hostToken || (room.error && !snap)) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-3xl font-bold">Sala {code}</p>
        <p className="text-ink/70 max-w-sm">{room.error ?? "Este aparelho não criou essa sala, então não pode comandá-la."}</p>
        <Link href={`/sala/${code}`} className="btn bg-col-g text-ink px-5 py-3">
          Entrar como jogador
        </Link>
      </main>
    );
  }

  const joinUrl = `${origin}/sala/${code}`;
  const last = room.lastBall;
  const players = snap?.players ?? [];
  const connectedCount = players.filter((p) => p.connected).length;

  return (
    <main className="flex-1 p-4 sm:p-6 grid gap-6 lg:grid-cols-[360px_1fr] max-w-6xl mx-auto w-full">
      {room.win && (
        <WinnerOverlay win={room.win} drawn={snap?.drawn ?? []} onClose={room.dismissWin} />
      )}

      {/* Coluna esquerda: QR + jogadores */}
      <aside className="grid gap-4 content-start">
        <div className="card p-5 flex flex-col items-center gap-3">
          <p className="font-display font-semibold text-ink/70">📱 Aponte a câmera para entrar</p>
          {origin && <QrCode value={joinUrl} />}
          <p className="font-mono text-5xl font-black tracking-[.3em] text-col-i">{code}</p>
          <p className="text-ink/50 text-xs break-all text-center">{joinUrl}</p>
          <Link href={`/sala/${code}/telao`} target="_blank" className="btn bg-white text-ink text-sm px-4 py-2">
            📺 Abrir telão para a TV
          </Link>
        </div>

        <div className="card p-5">
          <div className="flex items-baseline justify-between mb-2">
            <h2 className="font-bold text-2xl">Jogadores</h2>
            <span className="font-display text-col-n font-bold text-xl">
              {connectedCount}/{players.length}
            </span>
          </div>
          {players.length === 0 ? (
            <p className="text-ink/50 text-sm">Ninguém entrou ainda.</p>
          ) : (
            <ul className="flex flex-wrap gap-1.5 max-h-48 overflow-auto">
              {players.map((p) => (
                <li
                  key={p.id}
                  className={[
                    "rounded-full px-3 py-1 text-sm",
                    p.connected ? "bg-col-b/10 text-ink border-2 border-col-b/40" : "bg-ink/5 text-ink/40 line-through border-2 border-transparent",
                  ].join(" ")}
                >
                  {p.wonBefore && "🏆 "}
                  {p.name}
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className={`text-xs font-semibold ${room.connected ? "text-col-n" : "text-col-i"}`}>
          {room.connected ? "● Conectado" : "● Reconectando..."}
        </p>
      </aside>

      {/* Coluna direita: jogo */}
      <section className="grid gap-4 content-start">
        {!inProgress ? (
          <form
            className="card p-5 grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!hostToken) return;
              void act(() =>
                request("host:startRound", {
                  code,
                  hostToken,
                  pattern,
                  prizeName: prize,
                  excludePastWinners: exclude,
                  autoDrawSeconds: auto,
                }),
              );
            }}
          >
            <h2 className="font-bold text-3xl text-col-i">{round ? "🎲 Próxima rodada" : "🎲 Primeira rodada"}</h2>
            <label className="grid gap-1">
              <span className="text-sm font-semibold text-ink/70">🎁 Prêmio</span>
              <input
                value={prize}
                onChange={(e) => setPrizeInput(e.target.value)}
                className="input"
                maxLength={60}
              />
            </label>
            <fieldset className="grid gap-2">
              <legend className="text-sm font-semibold text-ink/70 mb-1">🏁 Como ganha?</legend>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(PATTERN_LABELS) as Pattern[]).map((p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setPattern(p)}
                    className={[
                      "btn px-3 py-3 text-sm",
                      pattern === p ? "bg-col-n text-white" : "bg-white text-ink",
                    ].join(" ")}
                  >
                    {PATTERN_LABELS[p]}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="grid gap-1">
              <span className="text-sm font-semibold text-ink/70">⏱ Tempo de canto</span>
              <select
                value={auto ?? ""}
                onChange={(e) => setAuto(e.target.value === "" ? null : Number(e.target.value))}
                className="input"
              >
                {AUTO_OPTIONS.map((o) => (
                  <option key={o.label} value={o.value ?? ""}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={exclude} onChange={(e) => setExclude(e.target.checked)} className="w-5 h-5 accent-col-n" />
              <span>Quem já ganhou não participa</span>
            </label>
            <button
              disabled={busy || players.length === 0}
              className="btn bg-col-g text-ink text-xl py-3"
            >
              {players.length === 0 ? "Aguardando jogadores..." : "Começar rodada"}
            </button>
            {actionError && <p className="text-col-i text-sm">{actionError}</p>}
          </form>
        ) : (
          <div className="card p-5 grid gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-ink/60">Rodada {round.id} · {PATTERN_LABELS[round.pattern]}</p>
                <p className="font-display font-bold text-2xl">🎁 {round.prizeName}</p>
              </div>
              <p className="text-ink/60 text-sm font-semibold">
                {snap?.drawn.length ?? 0}/75 pedras
              </p>
            </div>

            <Ball number={last?.number ?? null} nickname={last?.nickname} />

            <button
              onClick={draw}
              disabled={busy}
              className={[
                "btn bg-col-i text-white text-3xl py-6",
                shaking ? "animate-shake" : "animate-wiggle",
              ].join(" ")}
            >
              🎒 Sacudir o saco
            </button>

            <div className="flex flex-wrap gap-2 items-center justify-between text-sm">
              {shake.supported && (
                <button
                  type="button"
                  onClick={() => (shake.enabled ? shake.disable() : void shake.enable())}
                  className={`btn px-4 py-2 ${shake.enabled ? "bg-col-n text-white" : "bg-white text-ink"}`}
                >
                  📳 Balançar o celular {shake.enabled ? "ligado" : "desligado"}
                </button>
              )}
              {round.autoDrawSeconds && hostToken && (
                <button
                  type="button"
                  onClick={() => void act(() => request("host:toggleAuto", { code, hostToken, enabled: !round.autoDrawEnabled }))}
                  className={`btn px-4 py-2 ${round.autoDrawEnabled ? "bg-col-g text-ink" : "bg-white text-ink"}`}
                >
                  ⏱ Automático a cada {round.autoDrawSeconds}s: {round.autoDrawEnabled ? "ligado" : "pausado"}
                </button>
              )}
              <button
                type="button"
                onClick={() => hostToken && confirm("Encerrar a rodada sem vencedor?") && void act(() => request("host:endRound", { code, hostToken }))}
                className="btn bg-white text-ink/60 px-4 py-2"
              >
                Encerrar rodada
              </button>
            </div>
            {actionError && <p className="text-col-i text-sm">{actionError}</p>}
          </div>
        )}

        <div className="card p-5">
          <h2 className="font-bold text-2xl mb-3">Pedras cantadas</h2>
          <DrawnGrid drawn={snap?.drawn ?? []} lastNumber={last?.number} />
        </div>
      </section>
    </main>
  );
}
