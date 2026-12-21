import { isoDateTime, LEGAL_UPDATED_AT, OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import type { Artigo } from "@/lib/artigos";

type Node = Record<string, unknown>;

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const APP_ID = `${SITE_URL}/#app`;

const ORGANIZATION: Node = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/icons/web-app-manifest-512x512.png`, width: 512, height: 512 },
};

const WEBSITE: Node = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: "pt-BR",
  publisher: { "@id": ORG_ID },
};

/** Toda página leva a organização e o site, para os `@id` resolverem dentro do próprio JSON-LD. */
function graph(...nodes: Node[]): Node {
  return { "@context": "https://schema.org", "@graph": [ORGANIZATION, WEBSITE, ...nodes] };
}

interface PageInfo {
  type?: "WebPage" | "AboutPage" | "CollectionPage";
  path: string;
  name: string;
  description: string;
  /** Trilha entre "Início" e a página atual. */
  parents?: { name: string; path: string }[];
  extra?: Node;
}

function pageNodes({ type = "WebPage", path, name, description, parents = [], extra }: PageInfo): Node[] {
  const url = `${SITE_URL}${path}`;
  const page: Node = {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "pt-BR",
    isPartOf: { "@id": WEBSITE_ID },
    ...extra,
  };
  if (path === "/") return [page];
  const trail = [{ name: "Início", path: "/" }, ...parents, { name, path }];
  return [
    { ...page, breadcrumb: { "@id": `${url}#breadcrumb` } },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: trail.map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: t.name,
        item: `${SITE_URL}${t.path}`,
      })),
    },
  ];
}

export function homeSchema(name: string, description: string): Node {
  return graph(
    ...pageNodes({ path: "/", name, description, extra: { about: { "@id": APP_ID }, mainEntity: { "@id": APP_ID } } }),
    {
      "@type": "WebApplication",
      "@id": APP_ID,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description,
      image: `${SITE_URL}${OG_IMAGE.url}`,
      applicationCategory: "GameApplication",
      operatingSystem: "Any",
      browserRequirements: "Requer JavaScript",
      inLanguage: "pt-BR",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
      featureList: [
        "Entrada na sala por QR code ou código",
        "Cartelas marcadas automaticamente em tempo real",
        "Vitória por linha horizontal, vertical ou cartela cheia",
        "Desempate pela maior pedra",
        "Modo telão para TV ou projetor",
      ],
      publisher: { "@id": ORG_ID },
    },
  );
}

export function aboutSchema(name: string, description: string): Node {
  return graph(...pageNodes({ type: "AboutPage", path: "/sobre", name, description, extra: { about: { "@id": ORG_ID } } }));
}

export function legalSchema(path: string, name: string, description: string): Node {
  return graph(...pageNodes({ path, name, description, extra: { dateModified: isoDateTime(LEGAL_UPDATED_AT) } }));
}

export function artigosSchema(name: string, description: string, artigos: Artigo[]): Node {
  return graph(
    ...pageNodes({
      type: "CollectionPage",
      path: "/artigos",
      name,
      description,
      extra: {
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: artigos.length,
          itemListElement: artigos.map((a, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: a.title,
            url: `${SITE_URL}/artigos/${a.slug}`,
          })),
        },
      },
    }),
  );
}

export function artigoSchema(artigo: Artigo): Node {
  const path = `/artigos/${artigo.slug}`;
  const url = `${SITE_URL}${path}`;
  const nodes = pageNodes({
    path,
    name: artigo.title,
    description: artigo.description,
    parents: [{ name: "Artigos", path: "/artigos" }],
  });
  nodes.push({
    "@type": "Article",
    "@id": `${url}#article`,
    headline: artigo.title,
    description: artigo.description,
    image: { "@type": "ImageObject", url: `${url}/image1`, width: 1200, height: 630 },
    datePublished: isoDateTime(artigo.date),
    dateModified: isoDateTime(artigo.date),
    inLanguage: "pt-BR",
    articleSection: artigo.category,
    keywords: artigo.keywords,
    wordCount: artigo.words,
    isAccessibleForFree: true,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    author: { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME, url: `${SITE_URL}/` },
    publisher: { "@id": ORG_ID },
  });
  if (artigo.faqs.length) {
    nodes.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      inLanguage: "pt-BR",
      mainEntity: artigo.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }
  return graph(...nodes);
}
