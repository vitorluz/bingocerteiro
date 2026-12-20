"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket-client";
import type { Pattern, PlayerPublic, Snapshot, TiebreakRoll, Winner } from "@/lib/bingo/types";

export interface LastBall {
  number: number;
  nickname: string | null;
}

export interface WinAnnouncement {
  winners: Winner[];
  pattern: Pattern;
  prizeName: string;
  tiebreak: TiebreakRoll[] | null;
}

export interface RoomState {
  snapshot: Snapshot | null;
  lastBall: LastBall | null;
  win: WinAnnouncement | null;
  connected: boolean;
  error: string | null;
}

/**
 * Assina os eventos da sala. O chamador decide como "entrar" (host/jogador/telão)
 * via `subscribe`, que é reexecutado em toda reconexão.
 */
export function useRoom(subscribe: () => Promise<Snapshot>) {
  const [state, setState] = useState<RoomState>({
    snapshot: null,
    lastBall: null,
    win: null,
    connected: false,
    error: null,
  });
  const subscribeRef = useRef(subscribe);
  useEffect(() => {
    subscribeRef.current = subscribe;
  }, [subscribe]);

  const applySnapshot = useCallback((snapshot: Snapshot) => {
    setState((s) => ({
      ...s,
      snapshot,
      error: null,
      lastBall:
        snapshot.drawn.length === 0
          ? null
          : s.lastBall && s.lastBall.number === snapshot.drawn[snapshot.drawn.length - 1]
            ? s.lastBall
            : { number: snapshot.drawn[snapshot.drawn.length - 1], nickname: null },
      win: snapshot.round?.status === "encerrada" && snapshot.round.winners.length
        ? {
            winners: snapshot.round.winners,
            pattern: snapshot.round.pattern,
            prizeName: snapshot.round.prizeName,
            tiebreak: snapshot.round.tiebreak,
          }
        : snapshot.round?.status === "em-andamento"
          ? null
          : s.win,
    }));
  }, []);

  useEffect(() => {
    const socket = getSocket();

    const doSubscribe = () => {
      subscribeRef
        .current()
        .then((snap) => {
          applySnapshot(snap);
          setState((s) => ({ ...s, connected: true }));
        })
        .catch((err: Error) => setState((s) => ({ ...s, connected: true, error: err.message })));
    };

    const onBall: Parameters<typeof socket.on<"ball:drawn">>[1] = ({ number, nickname, drawn }) => {
      setState((s) => ({
        ...s,
        lastBall: { number, nickname },
        snapshot: s.snapshot ? { ...s.snapshot, drawn } : s.snapshot,
      }));
    };
    const onWon: Parameters<typeof socket.on<"round:won">>[1] = (payload) => {
      setState((s) => ({ ...s, win: payload }));
    };
    const onPlayers = ({ players }: { players: PlayerPublic[] }) => {
      setState((s) => ({ ...s, snapshot: s.snapshot ? { ...s.snapshot, players } : s.snapshot }));
    };
    const onDisconnect = () => setState((s) => ({ ...s, connected: false }));

    socket.on("room:snapshot", applySnapshot);
    socket.on("ball:drawn", onBall);
    socket.on("round:won", onWon);
    socket.on("players:update", onPlayers);
    socket.on("connect", doSubscribe);
    socket.on("disconnect", onDisconnect);
    if (socket.connected) doSubscribe();

    return () => {
      socket.off("room:snapshot", applySnapshot);
      socket.off("ball:drawn", onBall);
      socket.off("round:won", onWon);
      socket.off("players:update", onPlayers);
      socket.off("connect", doSubscribe);
      socket.off("disconnect", onDisconnect);
    };
  }, [applySnapshot]);

  const dismissWin = useCallback(() => setState((s) => ({ ...s, win: null })), []);

  return { ...state, dismissWin, applySnapshot };
}
