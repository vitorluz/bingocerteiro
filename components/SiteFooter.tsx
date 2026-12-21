import Link from "next/link";
import { CookieSettingsLink } from "./ConsentBanner";

export function SiteFooter() {
  return (
    <footer className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 mt-6 border-t-2 border-dashed border-ink/15 text-sm text-ink/60 flex flex-col sm:flex-row gap-3 items-center justify-between">
      <span>🌽 Bingo sem engolir barriga · grátis, sem cadastro</span>
      <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 font-semibold">
        <Link href="/" className="hover:text-ink hover:underline">Jogar</Link>
        <Link href="/artigos" className="hover:text-ink hover:underline">Artigos</Link>
        <Link href="/sobre" className="hover:text-ink hover:underline">Sobre</Link>
        <Link href="/privacidade" className="hover:text-ink hover:underline">Privacidade</Link>
        <Link href="/termos" className="hover:text-ink hover:underline">Termos</Link>
        <CookieSettingsLink className="font-semibold hover:text-ink hover:underline" />
      </nav>
    </footer>
  );
}
