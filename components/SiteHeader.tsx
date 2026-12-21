import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
      <Link href="/" className="font-display font-bold text-lg sm:text-xl leading-tight">
        🌽 Bingo <span className="text-col-i">sem engolir barriga</span>
      </Link>
      <nav className="flex items-center gap-3 text-sm">
        <Link href="/artigos" className="font-semibold hover:underline hidden sm:inline">
          Artigos
        </Link>
        <Link href="/sobre" className="font-semibold hover:underline hidden sm:inline">
          Sobre
        </Link>
        <Link href="/" className="btn bg-col-g text-ink px-4 py-2 whitespace-nowrap">
          Jogar
        </Link>
      </nav>
    </header>
  );
}
