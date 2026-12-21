import Link from "next/link";
import { ArtigoCard } from "@/components/ArtigoCard";
import { CreateRoomForm } from "@/components/CreateRoomForm";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { getArtigos } from "@/lib/artigos";
import { homeSchema } from "@/lib/schema";
import { HOME_DESCRIPTION, HOME_TITLE } from "@/lib/site";

const BALLS = [
  { n: 7, c: "#2563eb", d: "0s" },
  { n: 22, c: "#e11d48", d: "0.4s" },
  { n: 33, c: "#16a34a", d: "0.8s" },
  { n: 51, c: "#f59e0b", d: "1.2s" },
  { n: 69, c: "#7c3aed", d: "1.6s" },
];

const DESTAQUES = [
  "como-jogar-bingo",
  "apelidos-das-pedras-do-bingo",
  "bingo-de-natal",
  "premios-para-bingo",
  "bingo-em-festa-de-familia",
  "bingo-pelo-celular",
];

export default function Home() {
  const artigos = getArtigos();
  const destaques = DESTAQUES.map((slug) => artigos.find((a) => a.slug === slug)).filter((a) => a !== undefined);
  return (
    <div className="flex-1 flex flex-col">
      <JsonLd data={homeSchema(HOME_TITLE, HOME_DESCRIPTION)} />
      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 pt-8 pb-6 sm:pt-14 gap-7 sm:gap-10">
        <div className="text-center flex flex-col items-center gap-3 sm:gap-4">
          <div className="flex gap-1.5 sm:gap-2">
            {BALLS.map((b) => (
              <span
                key={b.n}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-[3px] border-ink flex items-center justify-center font-display font-bold text-white sm:text-lg shadow-[3px_3px_0_#1f1235] animate-float"
                style={{ background: b.c, animationDelay: b.d }}
              >
                {b.n}
              </span>
            ))}
          </div>
          <h1 className="text-[2.6rem] sm:text-6xl font-bold tracking-tight leading-[1.05]">
            Bingo <span className="text-col-i">sem</span> <span className="text-col-b">engolir</span>{" "}
            <span className="text-col-n">barriga</span>
          </h1>
          <p className="text-ink/70 max-w-md text-base sm:text-lg">
            Crie a sala, mostre o QR code e todo mundo joga pelo celular. A cartela se marca sozinha e o app canta a pedra.
          </p>
        </div>

        <CreateRoomForm />

        <ul className="text-ink/70 text-sm grid gap-1.5 max-w-md">
          <li>🎒 Sacuda o saco para sortear a pedra</li>
          <li>📣 Linha, coluna ou cartela cheia, você escolhe a regra</li>
          <li>⚖️ Empatou? Cada um tira uma pedra, a maior leva</li>
          <li>
            📓 Nasceu num bingo de família.{" "}
            <Link href="/sobre" className="font-semibold text-col-b underline underline-offset-2">
              Conheça a história
            </Link>
          </li>
        </ul>

        {destaques.length > 0 && (
          <section className="w-full max-w-4xl mt-2">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-4">
              <h2 className="text-2xl sm:text-3xl font-bold">Dicas para o seu bingo</h2>
              <Link href="/artigos" className="font-semibold text-col-b hover:underline">
                Ver todos os artigos →
              </Link>
            </div>
            <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {destaques.map((a) => (
                <ArtigoCard key={a.slug} artigo={a} />
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
