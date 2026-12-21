import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArtigoCard, CATEGORY_COLORS } from "@/components/ArtigoCard";
import { JsonLd } from "@/components/JsonLd";
import { formatDate, getArtigo, getArtigos, getRelacionados } from "@/lib/artigos";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return getArtigos().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/artigos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const artigo = getArtigo(slug);
  if (!artigo) notFound();
  const url = `/artigos/${artigo.slug}`;
  const image = { url: `${url}/image1`, width: 1200, height: 630, alt: artigo.title };
  return {
    title: artigo.title,
    description: artigo.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: artigo.title,
      description: artigo.description,
      siteName: SITE_NAME,
      locale: "pt_BR",
      publishedTime: artigo.date,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: artigo.title, description: artigo.description, images: [image] },
  };
}

export default function ArtigoPage({ params }: PageProps<"/artigos/[slug]">) {
  return (
    <Suspense fallback={<ArtigoSkeleton />}>
      {params.then(({ slug }) => (
        <ArtigoConteudo slug={slug} />
      ))}
    </Suspense>
  );
}

function ArtigoSkeleton() {
  return (
    <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 pb-10 pt-12">
      <div className="card p-6 sm:p-10 animate-pulse">
        <div className="h-12 w-12 rounded-full bg-ink/10 mb-4" />
        <div className="h-10 w-3/4 rounded-xl bg-ink/10 mb-6" />
        <div className="space-y-3">
          <div className="h-4 rounded bg-ink/10" />
          <div className="h-4 rounded bg-ink/10" />
          <div className="h-4 w-5/6 rounded bg-ink/10" />
        </div>
      </div>
    </main>
  );
}

function ArtigoConteudo({ slug }: { slug: string }) {
  const artigo = getArtigo(slug);
  if (!artigo) notFound();
  const url = `${SITE_URL}/artigos/${artigo.slug}`;
  const relacionados = getRelacionados(artigo);

  return (
    <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 pb-10">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: artigo.title,
            description: artigo.description,
            image: `${url}/image1`,
            datePublished: artigo.date,
            dateModified: artigo.date,
            inLanguage: "pt-BR",
            mainEntityOfPage: url,
            author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
            publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
              { "@type": "ListItem", position: 2, name: "Artigos", item: `${SITE_URL}/artigos` },
              { "@type": "ListItem", position: 3, name: artigo.title, item: url },
            ],
          },
          ...(artigo.faqs.length
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: artigo.faqs.map((f) => ({
                    "@type": "Question",
                    name: f.question,
                    acceptedAnswer: { "@type": "Answer", text: f.answer },
                  })),
                },
              ]
            : []),
        ]}
      />

      <nav aria-label="Trilha" className="text-sm text-ink/60 py-4">
        <Link href="/" className="hover:underline">Início</Link> ›{" "}
        <Link href="/artigos" className="hover:underline">Artigos</Link> ›{" "}
        <span className="text-ink/80">{artigo.category}</span>
      </nav>

      <article className="card p-6 sm:p-10">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-5xl">{artigo.emoji}</span>
            <span className={`${CATEGORY_COLORS[artigo.category]} text-white text-xs font-bold rounded-full px-3 py-1`}>
              {artigo.category}
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight">{artigo.title}</h1>
          <p className="text-ink/60 text-sm mt-3">
            <time dateTime={artigo.date}>{formatDate(artigo.date)}</time> · {artigo.readingMinutes} min de leitura
          </p>
        </header>
        <div className="prose-bingo" dangerouslySetInnerHTML={{ __html: artigo.html }} />
      </article>

      {/* Visível na página para o Google Imagens indexar, não só na meta tag. */}
      <figure className="card p-4 sm:p-6 mt-8">
        <h2 className="text-2xl font-bold mb-3">Compartilhe este artigo</h2>
        {/* eslint-disable-next-line @next/next/no-img-element -- PNG já sai pronto em 1200x630 */}
        <img
          src={`/artigos/${artigo.slug}/image1`}
          alt={`${artigo.title} | ${SITE_NAME}`}
          width={1200}
          height={630}
          loading="lazy"
          className="w-full h-auto rounded-xl border-2 border-ink"
        />
        <figcaption className="text-ink/60 text-sm mt-2">{artigo.title}</figcaption>
      </figure>

      <aside className="card bg-col-g p-6 sm:p-8 mt-8 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
        <span className="text-6xl animate-wiggle">🎒</span>
        <div className="flex-1">
          <p className="font-display font-bold text-2xl">Bora jogar agora?</p>
          <p className="text-ink/80">Crie uma sala, mostre o QR code e todo mundo joga pelo celular. Grátis e sem cadastro.</p>
        </div>
        <Link href="/" className="btn bg-ink text-col-g px-6 py-3 text-lg whitespace-nowrap">
          Criar sala grátis
        </Link>
      </aside>

      {relacionados.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold mb-4">Leia também</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {relacionados.map((a) => (
              <ArtigoCard key={a.slug} artigo={a} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
