import type { Card, Pattern } from "./types";

export type Rng = () => number;

export const TOTAL_BALLS = 75;
export const COLUMNS = ["B", "I", "N", "G", "O"] as const;

export function columnOf(n: number): (typeof COLUMNS)[number] {
  return COLUMNS[Math.min(4, Math.floor((n - 1) / 15))];
}

function pick<T>(arr: T[], rng: Rng): T {
  return arr[Math.floor(rng() * arr.length)];
}

/** Cartela 5x5: coluna c tem números de c*15+1 a c*15+15; centro livre = 0 */
export function generateCard(rng: Rng = Math.random): Card {
  const cols: number[][] = [];
  for (let c = 0; c < 5; c++) {
    const pool = Array.from({ length: 15 }, (_, i) => c * 15 + i + 1);
    const chosen: number[] = [];
    for (let r = 0; r < 5; r++) {
      const idx = Math.floor(rng() * pool.length);
      chosen.push(pool.splice(idx, 1)[0]);
    }
    cols.push(chosen);
  }
  const card: Card = Array.from({ length: 5 }, (_, r) => cols.map((col) => col[r]));
  card[2][2] = 0;
  return card;
}

export function isMarked(card: Card, r: number, c: number, drawn: ReadonlySet<number>): boolean {
  const v = card[r][c];
  return v === 0 || drawn.has(v);
}

export function checkPattern(card: Card, drawn: ReadonlySet<number>, pattern: Pattern): boolean {
  switch (pattern) {
    case "linha-horizontal":
      return card.some((_, r) => [0, 1, 2, 3, 4].every((c) => isMarked(card, r, c, drawn)));
    case "linha-vertical":
      return [0, 1, 2, 3, 4].some((c) => [0, 1, 2, 3, 4].every((r) => isMarked(card, r, c, drawn)));
    case "cartela-cheia":
      return card.every((_, r) => [0, 1, 2, 3, 4].every((c) => isMarked(card, r, c, drawn)));
  }
}

/** Menor número de pedras que ainda faltam para completar o padrão */
export function missingForPattern(card: Card, drawn: ReadonlySet<number>, pattern: Pattern): number {
  const rowMissing = (r: number) => [0, 1, 2, 3, 4].filter((c) => !isMarked(card, r, c, drawn)).length;
  const colMissing = (c: number) => [0, 1, 2, 3, 4].filter((r) => !isMarked(card, r, c, drawn)).length;
  switch (pattern) {
    case "linha-horizontal":
      return Math.min(...[0, 1, 2, 3, 4].map(rowMissing));
    case "linha-vertical":
      return Math.min(...[0, 1, 2, 3, 4].map(colMissing));
    case "cartela-cheia":
      return [0, 1, 2, 3, 4].reduce((acc, r) => acc + rowMissing(r), 0);
  }
}

export function drawNext(drawn: ReadonlyArray<number>, rng: Rng = Math.random): number | null {
  const taken = new Set(drawn);
  const remaining: number[] = [];
  for (let n = 1; n <= TOTAL_BALLS; n++) if (!taken.has(n)) remaining.push(n);
  if (remaining.length === 0) return null;
  return pick(remaining, rng);
}

export interface TieEntry<T> {
  item: T;
  roll: number;
}

/**
 * Cada empatado "tira uma pedra" (1-75); a maior vence.
 * Se os maiores empatarem no roll, só eles tiram de novo.
 */
export function resolveTie<T>(items: T[], rng: Rng = Math.random): { winner: T; rolls: TieEntry<T>[] } {
  if (items.length === 1) return { winner: items[0], rolls: [{ item: items[0], roll: 0 }] };
  const rolls: TieEntry<T>[] = items.map((item) => ({ item, roll: 1 + Math.floor(rng() * TOTAL_BALLS) }));
  const max = Math.max(...rolls.map((r) => r.roll));
  const top = rolls.filter((r) => r.roll === max).map((r) => r.item);
  if (top.length === 1) return { winner: top[0], rolls };
  const sub = resolveTie(top, rng);
  return { winner: sub.winner, rolls: [...rolls, ...sub.rolls] };
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function generateRoomCode(len = 4, rng: Rng = Math.random): string {
  let s = "";
  for (let i = 0; i < len; i++) s += CODE_ALPHABET[Math.floor(rng() * CODE_ALPHABET.length)];
  return s;
}
