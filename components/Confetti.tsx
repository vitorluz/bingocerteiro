"use client";

const COLORS = ["#2563eb", "#e11d48", "#16a34a", "#f59e0b", "#7c3aed", "#f472b6"];

export function Confetti({ count = 60 }: { count?: number }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const left = (i * 37) % 100;
        const delay = ((i * 13) % 30) / 10;
        const duration = 2.6 + ((i * 7) % 20) / 10;
        const color = COLORS[i % COLORS.length];
        const w = 8 + (i % 3) * 4;
        return (
          <span
            key={i}
            className="absolute top-0 block animate-confetti"
            style={{
              left: `${left}%`,
              width: w,
              height: w * 1.6,
              background: color,
              borderRadius: i % 2 ? "50%" : 2,
              animationDelay: `${delay}s`,
              animationDuration: `${duration}s`,
            }}
          />
        );
      })}
    </div>
  );
}
