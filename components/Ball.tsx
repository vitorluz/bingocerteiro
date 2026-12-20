"use client";

import { columnOf } from "@/lib/bingo/engine";
import { colorOf } from "@/lib/bingo/colors";

interface Props {
  number: number | null;
  nickname?: string | null;
  size?: "md" | "lg" | "xl";
}

const SIZES = {
  md: { ball: "w-28 h-28", num: "text-5xl", letter: "text-sm", nick: "text-lg", inner: "w-20 h-20" },
  lg: { ball: "w-44 h-44", num: "text-7xl", letter: "text-xl", nick: "text-2xl", inner: "w-32 h-32" },
  xl: { ball: "w-80 h-80", num: "text-[10rem]", letter: "text-4xl", nick: "text-5xl", inner: "w-60 h-60" },
};

export function Ball({ number, nickname, size = "lg" }: Props) {
  const s = SIZES[size];
  if (number === null) {
    return (
      <div className="flex flex-col items-center gap-3">
        <div className={`${s.ball} rounded-full border-4 border-dashed border-ink/30 flex items-center justify-center animate-float`}>
          <span className="text-5xl">🎒</span>
        </div>
        <p className={`${s.nick} font-display text-ink/60`}>Nenhuma pedra ainda</p>
      </div>
    );
  }
  const color = colorOf(number);
  return (
    <div className="flex flex-col items-center gap-3">
      <div
        key={number}
        className={`${s.ball} animate-ball-in rounded-full flex items-center justify-center shadow-[8px_8px_0_#1f1235] border-4 border-ink`}
        style={{ background: `radial-gradient(circle at 35% 30%, #ffffff66, transparent 40%), ${color.hex}` }}
      >
        <div className={`${s.inner} rounded-full bg-white flex flex-col items-center justify-center font-display font-bold text-ink`}>
          <span className={`${s.letter} -mb-1 ${color.text}`}>{columnOf(number)}</span>
          <span className={`${s.num} leading-none`}>{number}</span>
        </div>
      </div>
      <p className={`${s.nick} font-display font-semibold text-ink text-center min-h-[1.5em]`}>
        {nickname ? `${number}, ${nickname}!` : ""}
      </p>
    </div>
  );
}
