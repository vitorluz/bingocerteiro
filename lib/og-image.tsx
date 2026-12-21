import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { Artigo, Category } from "@/lib/artigos";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

const INK = "#1f1235";
const CREAM = "#fff7e6";

/** Mesmas cores de CATEGORY_COLORS (ArtigoCard), em hex porque o Satori não lê as variáveis do CSS. */
const CATEGORY_HEX: Record<Category, string> = {
  Regras: "#2563eb",
  Festas: "#e11d48",
  Ideias: "#16a34a",
  Curiosidades: "#7c3aed",
};

const BALLS = [
  { n: 7, c: "#2563eb" },
  { n: 23, c: "#e11d48" },
  { n: 33, c: "#16a34a" },
  { n: 51, c: "#f59e0b" },
  { n: 69, c: "#7c3aed" },
];

// Leitura síncrona no carregamento do módulo, como em lib/artigos.ts.
const font = (file: string) => readFileSync(path.join(process.cwd(), "assets", "fonts", file));
const FONTS = [
  { name: "Fredoka", data: font("Fredoka-Medium.ttf"), weight: 500 as const, style: "normal" as const },
  { name: "Fredoka", data: font("Fredoka-Bold.ttf"), weight: 700 as const, style: "normal" as const },
];

export function renderArtigoImage(artigo: Artigo): ImageResponse {
  const accent = CATEGORY_HEX[artigo.category];
  const url = `${SITE_URL.replace(/^https?:\/\//, "")}/artigos/${artigo.slug}`;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          background: CREAM,
          color: INK,
          fontFamily: "Fredoka",
          fontWeight: 500,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 100,
            padding: "0 60px",
            background: accent,
            color: "#fff",
          }}
        >
          <span style={{ fontSize: 36, fontWeight: 700 }}>{SITE_NAME}</span>
          <div style={{ display: "flex", gap: 8 }}>
            {BALLS.map((b) => (
              <div
                key={b.n}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  border: "3px solid #fff",
                  background: b.c,
                  fontSize: 26,
                  fontWeight: 700,
                }}
              >
                {b.n}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "center", padding: "0 60px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 18 }}>
            <span style={{ fontSize: 60 }}>{artigo.emoji}</span>
            <span
              style={{
                padding: "6px 22px",
                borderRadius: 30,
                background: accent,
                color: "#fff",
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {artigo.category}
            </span>
          </div>
          <div style={{ display: "flex", fontSize: 66, fontWeight: 700, lineHeight: 1.1, marginBottom: 20 }}>
            {artigo.title}
          </div>
          <div style={{ display: "flex", fontSize: 30, lineHeight: 1.35, color: "#5b4f70" }}>{artigo.description}</div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 74,
            padding: "0 60px",
            background: INK,
            color: "#fbbf24",
            fontSize: 28,
          }}
        >
          {url}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: FONTS },
  );
}
