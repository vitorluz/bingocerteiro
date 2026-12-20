"use client";

import { COLUMNS } from "@/lib/bingo/engine";
import { COLUMN_COLORS } from "@/lib/bingo/colors";

interface Props {
  drawn: ReadonlyArray<number>;
  lastNumber?: number | null;
}

export function DrawnGrid({ drawn, lastNumber }: Props) {
  const set = new Set(drawn);
  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1">
      {COLUMNS.map((letter, c) => (
        <div key={letter} className="contents">
          <div className={`${COLUMN_COLORS[letter].bg} text-white rounded-lg w-7 flex items-center justify-center font-display font-bold text-lg`}>
            {letter}
          </div>
          <div className="grid grid-cols-15 gap-1">
            {Array.from({ length: 15 }, (_, i) => c * 15 + i + 1).map((n) => (
              <div
                key={n}
                className={[
                  "aspect-square rounded-full flex items-center justify-center text-[11px] sm:text-xs font-bold border-2",
                  set.has(n) ? "text-white border-ink" : "bg-white text-ink/30 border-ink/10",
                  n === lastNumber ? "animate-pop ring-4 ring-ink/20 scale-110" : "",
                ].join(" ")}
                style={set.has(n) ? { background: COLUMN_COLORS[letter].hex } : undefined}
              >
                {n}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
