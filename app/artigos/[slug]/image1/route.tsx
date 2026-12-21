import { cacheLife } from "next/cache";
import { getArtigo, getArtigos } from "@/lib/artigos";
import { renderArtigoImage } from "@/lib/og-image";

export function generateStaticParams() {
  return getArtigos().map((a) => ({ slug: a.slug }));
}

async function getPng(slug: string): Promise<ArrayBuffer | null> {
  "use cache";
  cacheLife("max");
  const artigo = getArtigo(slug);
  return artigo ? renderArtigoImage(artigo).arrayBuffer() : null;
}

export async function GET(_req: Request, { params }: RouteContext<"/artigos/[slug]/image1">) {
  const { slug } = await params;
  // Confere antes do cache para que slugs inventados não ocupem memória.
  const png = getArtigo(slug) ? await getPng(slug) : null;
  if (!png) return new Response("Not found", { status: 404 });
  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400, s-maxage=2592000",
    },
  });
}
