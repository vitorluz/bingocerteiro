"use client";

import { COLUMNS } from "@/lib/bingo/engine";
import { COLUMN_COLORS } from "@/lib/bingo/colors";
import type { Card } from "@/lib/bingo/types";

interface Props {
  card: Card;
  drawn: ReadonlyArray<number>;
  lastNumber?: number | null;
  size?: "sm" | "lg";
}

export function BingoCard({ card, drawn, lastNumber, size = "lg" }: Props) {
  const drawnSet = new Set(drawn);
  const cell = size === "lg" ? "text-2xl sm:text-3xl" : "text-sm";
  return (
    <div className="w-full max-w-md select-none card p-3 sm:p-4">
      <div className="grid grid-cols-5 gap-1.5 mb-1.5">
        {COLUMNS.map((l) => (
          <div
            key={l}
            className={`${COLUMN_COLORS[l].bg} text-white rounded-xl text-center font-display font-bold text-xl sm:text-2xl py-1`}
          >
            {l}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {card.map((row, r) =>
          row.map((v, c) => {
            const free = v === 0;
            const marked = free || drawnSet.has(v);
            const isLast = v === lastNumber;
            return (
              <div
                key={`${r}-${c}`}
                className={[
                  "relative aspect-square rounded-xl flex items-center justify-center font-display font-bold border-2 border-ink/15",
                  cell,
                  marked ? "bg-cream text-ink/40" : "bg-white text-ink",
                ].join(" ")}
              >
                {free ? <span className="text-xl sm:text-2xl">🌽</span> : v}
                {marked && !free && (
                  <span
                    className={[
                      "absolute inset-1 rounded-full flex items-center justify-center text-ink shadow-[inset_0_-3px_0_rgba(0,0,0,.2)]",
                      isLast ? "animate-stamp" : "",
                    ].join(" ")}
                    style={{ background: COLUMN_COLORS[COLUMNS[c]].hex + "cc" }}
                  >
                    <span className="text-white drop-shadow">{v}</span>
                  </span>
                )}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
