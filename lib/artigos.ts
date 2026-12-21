import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { marked, type Tokens } from "marked";

export const CATEGORIES = ["Regras", "Festas", "Ideias", "Curiosidades"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Faq {
  question: string;
  answer: string;
}

export interface Artigo {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  date: string;
  category: Category;
  emoji: string;
  html: string;
  words: number;
  readingMinutes: number;
  faqs: Faq[];
}

const DIR = path.join(process.cwd(), "content", "artigos");

function parseFrontmatter(raw: string, file: string): { data: Record<string, string>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`Artigo sem frontmatter: ${file}`);
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*"?(.*?)"?\s*$/);
    if (kv) data[kv[1]] = kv[2];
  }
  return { data, body: m[2] };
}

function plain(tokens: Tokens.Generic[] | undefined): string {
  return (tokens ?? [])
    .map((t) => ("tokens" in t && t.tokens ? plain(t.tokens as Tokens.Generic[]) : (t as { text?: string }).text ?? ""))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

/** Extrai as perguntas (###) da seção "Perguntas frequentes" para o JSON-LD FAQPage. */
function extractFaqs(body: string): Faq[] {
  const tokens = marked.lexer(body);
  const faqs: Faq[] = [];
  let inFaq = false;
  let current: Faq | null = null;
  for (const t of tokens) {
    if (t.type === "heading" && t.depth === 2) {
      inFaq = /perguntas frequentes/i.test(t.text);
      continue;
    }
    if (!inFaq) continue;
    if (t.type === "heading" && t.depth === 3) {
      if (current?.answer) faqs.push(current);
      current = { question: plain((t as Tokens.Heading).tokens as Tokens.Generic[]), answer: "" };
    } else if (current && (t.type === "paragraph" || t.type === "list")) {
      const text = t.type === "paragraph" ? plain((t as Tokens.Paragraph).tokens as Tokens.Generic[]) : t.raw.trim();
      current.answer = [current.answer, text].filter(Boolean).join(" ");
    }
  }
  if (current?.answer) faqs.push(current);
  return faqs;
}

function load(): Artigo[] {
  const files = readdirSync(DIR).filter((f) => f.endsWith(".md"));
  return files
    .map((file) => {
      const raw = readFileSync(path.join(DIR, file), "utf8");
      const { data, body } = parseFrontmatter(raw, file);
      const category = (CATEGORIES as readonly string[]).includes(data.category) ? (data.category as Category) : "Ideias";
      const words = body.split(/\s+/).filter(Boolean).length;
      return {
        slug: file.replace(/\.md$/, ""),
        title: data.title ?? file,
        description: data.description ?? "",
        keywords: (data.keywords ?? "").split(",").map((k) => k.trim()).filter(Boolean),
        date: data.date ?? "2026-12-20",
        category,
        emoji: data.emoji ?? "🎱",
        html: marked.parse(body, { async: false, gfm: true }) as string,
        words,
        readingMinutes: Math.max(1, Math.round(words / 200)),
        faqs: extractFaqs(body),
      } satisfies Artigo;
    })
    .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
}

// Lido uma vez no carregamento do módulo: entra no HTML estático do build.
const ARTIGOS = load();

export function getArtigos(): Artigo[] {
  return ARTIGOS;
}

export function getArtigo(slug: string): Artigo | undefined {
  return ARTIGOS.find((a) => a.slug === slug);
}

export function getRelacionados(artigo: Artigo, n = 3): Artigo[] {
  const same = ARTIGOS.filter((a) => a.slug !== artigo.slug && a.category === artigo.category);
  const others = ARTIGOS.filter((a) => a.slug !== artigo.slug && a.category !== artigo.category);
  return [...same, ...others].slice(0, n);
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}
