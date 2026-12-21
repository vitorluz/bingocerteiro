import { CATEGORIES, getArtigos } from "@/lib/artigos";
import { SITE_NAME, SITE_URL } from "@/lib/site";

/** /llms.txt (https://llmstxt.org): resumo do site em Markdown para assistentes de IA. */
function build(): string {
  const artigos = getArtigos();
  const lines: string[] = [
    `# ${SITE_NAME}`,
    "",
    "> Bingo online grátis para festas, em tempo real: quem organiza cria a sala, mostra o QR code e todo mundo joga pelo celular. As cartelas se marcam sozinhas, sem cadastro e sem instalar nada.",
    "",
    "O site tem duas partes: o app de bingo (sorteio das pedras, cartelas no celular, conferência automática de vitória e modo telão para TV ou projetor) e artigos com regras, ideias para festas e curiosidades sobre o bingo. O conteúdo é em português do Brasil. O jogo é recreativo: o site é grátis, não vende cartelas e não permite apostas em dinheiro; prêmios, se houver, ficam por conta de quem organiza.",
    "",
    "## Páginas principais",
    "",
    `- [Início: criar ou entrar numa sala de bingo](${SITE_URL}/): crie uma sala e compartilhe o código ou o QR code com os jogadores`,
    `- [Artigos](${SITE_URL}/artigos): todos os guias e dicas sobre bingo`,
    `- [Sobre](${SITE_URL}/sobre): como o app nasceu numa festa de família`,
    "",
  ];

  for (const category of CATEGORIES) {
    const items = artigos.filter((a) => a.category === category);
    if (!items.length) continue;
    lines.push(`## Artigos: ${category}`, "");
    for (const a of items) lines.push(`- [${a.title}](${SITE_URL}/artigos/${a.slug}): ${a.description}`);
    lines.push("");
  }

  lines.push(
    "## Opcional",
    "",
    `- [Política de privacidade](${SITE_URL}/privacidade)`,
    `- [Termos de uso](${SITE_URL}/termos)`,
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    "",
  );
  return lines.join("\n");
}

export function GET() {
  return new Response(build(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
