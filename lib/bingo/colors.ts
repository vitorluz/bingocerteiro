import { COLUMNS, columnOf } from "./engine";

export const COLUMN_COLORS: Record<(typeof COLUMNS)[number], { bg: string; text: string; ring: string; hex: string }> = {
  B: { bg: "bg-col-b", text: "text-col-b", ring: "ring-col-b", hex: "#2563eb" },
  I: { bg: "bg-col-i", text: "text-col-i", ring: "ring-col-i", hex: "#e11d48" },
  N: { bg: "bg-col-n", text: "text-col-n", ring: "ring-col-n", hex: "#16a34a" },
  G: { bg: "bg-col-g", text: "text-col-g", ring: "ring-col-g", hex: "#f59e0b" },
  O: { bg: "bg-col-o", text: "text-col-o", ring: "ring-col-o", hex: "#7c3aed" },
};

export function colorOf(n: number) {
  return COLUMN_COLORS[columnOf(n)];
}
