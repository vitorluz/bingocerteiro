"use client";

import { BingoCard } from "./BingoCard";
import { Confetti } from "./Confetti";
import { PATTERN_LABELS } from "@/lib/bingo/types";
import type { WinAnnouncement } from "@/hooks/useRoom";

interface Props {
  win: WinAnnouncement;
  drawn: ReadonlyArray<number>;
  isMe?: boolean;
  onClose: () => void;
}

export function WinnerOverlay({ win, drawn, isMe, onClose }: Props) {
  const winner = win.winners[0];
  return (
    <div className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <Confetti />
      <div
        className="animate-pop relative z-[70] w-full max-w-md card bg-col-g p-6 flex flex-col items-center gap-4 max-h-[95vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-7xl animate-tada">🎉</p>
        <h2 className="text-5xl font-bold tracking-tight text-center text-ink drop-shadow-[3px_3px_0_#fff]">
          {isMe ? "BINGO! Você ganhou!" : "BINGO!"}
        </h2>
        <p className="text-xl font-semibold text-center text-ink">
          <span className="font-display text-2xl">{winner.name}</span> levou{" "}
          <span className="underline decoration-4 decoration-col-i">{win.prizeName}</span>
        </p>
        <p className="text-sm bg-white/70 rounded-full px-3 py-1 text-ink">{PATTERN_LABELS[win.pattern]}</p>
        {win.tiebreak && (
          <div className="w-full rounded-2xl bg-white/80 p-3 text-sm text-ink">
            <p className="font-bold mb-1">⚖️ Empate! Cada um tirou uma pedra, a maior venceu:</p>
            <ul className="grid grid-cols-2 gap-x-4">
              {win.tiebreak.map((t, i) => (
                <li key={i} className="flex justify-between">
                  <span>{t.name}</span>
                  <span className="font-mono font-bold">{t.roll}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="scale-90 origin-top -mb-6">
          <BingoCard card={winner.card} drawn={drawn} size="sm" />
        </div>
        <button onClick={onClose} className="btn bg-ink text-col-g px-8 py-3 text-lg">
          Fechar
        </button>
      </div>
    </div>
  );
}
