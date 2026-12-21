import { JsonLd } from "./JsonLd";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { formatDate } from "@/lib/artigos";
import { CONTACT_EMAIL, LEGAL_UPDATED_AT } from "@/lib/site";

interface LegalPageProps {
  title: string;
  emoji: string;
  schema: unknown;
  children: React.ReactNode;
}

export function LegalPage({ title, emoji, schema, children }: LegalPageProps) {
  return (
    <div className="flex-1 flex flex-col">
      <JsonLd data={schema} />
      <SiteHeader />
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pb-6">
        <article className="card p-6 sm:p-10 mt-2">
          <header className="mb-8">
            <span className="text-5xl">{emoji}</span>
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight mt-3">{title}</h1>
            <p className="text-ink/60 text-sm mt-3">
              Última atualização: <time dateTime={LEGAL_UPDATED_AT}>{formatDate(LEGAL_UPDATED_AT)}</time>
            </p>
          </header>
          <div className="prose-bingo">{children}</div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ContactEmail() {
  if (!CONTACT_EMAIL) return <strong>pelo e-mail de contato do site</strong>;
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}
