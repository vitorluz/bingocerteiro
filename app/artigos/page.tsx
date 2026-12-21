import type { Metadata } from "next";
import { ArtigoCard } from "@/components/ArtigoCard";
import { JsonLd } from "@/components/JsonLd";
import { CATEGORIES, getArtigos } from "@/lib/artigos";
import { artigosSchema } from "@/lib/schema";
import { OG_IMAGE, SITE_NAME } from "@/lib/site";

const TITLE = "Artigos sobre bingo: regras, ideias e festas";
const DESCRIPTION =
  "Regras do bingo, apelidos das pedras, ideias de prêmios e como organizar bingo no Natal, chá de bebê, festa de família e na empresa.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "artigos sobre bingo",
    "regras do bingo",
    "como organizar um bingo",
    "ideias para bingo",
    "prêmios para bingo",
    "apelidos das pedras do bingo",
    "bingo para festas",
  ],
  alternates: { canonical: "/artigos" },
  openGraph: { type: "website", url: "/artigos", siteName: SITE_NAME, locale: "pt_BR", images: [OG_IMAGE] },
};

export default function ArtigosPage() {
  const artigos = getArtigos();
  return (
    <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 pb-10">
      <JsonLd data={artigosSchema(TITLE, DESCRIPTION, artigos)} />
      <div className="py-8 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold">
          Tudo sobre <span className="text-col-b">bingo</span>
        </h1>
        <p className="text-ink/70 mt-3 max-w-xl mx-auto text-lg">
          Regras, apelidos das pedras, ideias de prêmios e roteiros para cada tipo de festa.
        </p>
      </div>
      {CATEGORIES.map((cat) => {
        const list = artigos.filter((a) => a.category === cat);
        if (list.length === 0) return null;
        return (
          <section key={cat} className="mb-10">
            <h2 className="text-2xl font-bold mb-4">{cat}</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {list.map((a) => (
                <ArtigoCard key={a.slug} artigo={a} />
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
