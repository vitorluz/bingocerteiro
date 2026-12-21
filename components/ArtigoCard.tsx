import Link from "next/link";
import type { Artigo, Category } from "@/lib/artigos";

export const CATEGORY_COLORS: Record<Category, string> = {
  Regras: "bg-col-b",
  Festas: "bg-col-i",
  Ideias: "bg-col-n",
  Curiosidades: "bg-col-o",
};

export function ArtigoCard({ artigo }: { artigo: Pick<Artigo, "slug" | "title" | "description" | "category" | "emoji" | "readingMinutes"> }) {
  return (
    <Link
      href={`/artigos/${artigo.slug}`}
      className="card p-5 flex flex-col gap-2 hover:-translate-y-1 hover:shadow-[8px_8px_0_#1f1235] transition-transform"
    >
      <div className="flex items-center justify-between">
        <span className="text-4xl">{artigo.emoji}</span>
        <span className={`${CATEGORY_COLORS[artigo.category]} text-white text-xs font-bold rounded-full px-3 py-1`}>
          {artigo.category}
        </span>
      </div>
      <h3 className="font-display font-bold text-xl leading-snug">{artigo.title}</h3>
      <p className="text-ink/70 text-sm line-clamp-3">{artigo.description}</p>
      <span className="text-xs text-ink/50 mt-auto">{artigo.readingMinutes} min de leitura</span>
    </Link>
  );
}
