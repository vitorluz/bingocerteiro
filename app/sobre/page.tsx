import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { aboutSchema } from "@/lib/schema";
import { OG_IMAGE, SITE_NAME } from "@/lib/site";

export const ensureStatic = "navigation";

const TITLE = "Sobre: um bingo que nasceu numa festa de família";
const DESCRIPTION =
  "O Bingo sem engolir barriga foi idealizado observando uma família jogando bingo no papel. Tudo foi anotado e virou um app grátis para confraternizações.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "sobre o Bingo sem engolir barriga",
    "app de bingo grátis",
    "bingo de família",
    "bingo para confraternização",
    "engolir barriga no bingo",
  ],
  alternates: { canonical: "/sobre" },
  openGraph: { type: "website", url: "/sobre", siteName: SITE_NAME, locale: "pt_BR", images: [OG_IMAGE] },
};

const ANOTACOES: { nota: string; virou: string; cor: string }[] = [
  { nota: "Qrcode", virou: "Ninguém baixa nada: aponta a câmera e já está dentro da sala.", cor: "#2563eb" },
  {
    nota: "Cantando pedra atualiza as cartelas",
    virou: "A pedra aparece em todos os celulares na mesma hora, e a cartela se marca sozinha.",
    cor: "#e11d48",
  },
  { nota: "Milho", virou: "O espaço livre do centro da cartela é um milho, em homenagem a quem marcava com grão.", cor: "#f59e0b" },
  { nota: "Bingo sem engolir barriga", virou: "Com a marcação automática, ninguém deixa passar pedra por distração.", cor: "#16a34a" },
  { nota: "Nome do prêmio", virou: "Cada rodada mostra o prêmio em jogo, do panetone à cesta de Natal.", cor: "#7c3aed" },
  {
    nota: "Opção da rodada: linha horizontal, vertical, cartela cheia",
    virou: "O anfitrião escolhe a regra antes de cada rodada começar.",
    cor: "#2563eb",
  },
  { nota: "Quem ganhou não participa", virou: "Uma opção deixa os vencedores de fora da próxima, para o prêmio girar.", cor: "#e11d48" },
  { nota: "Empate, sorteia a maior pedra", virou: "Se dois completam juntos, cada um tira uma pedra e a maior leva.", cor: "#f59e0b" },
  { nota: "51 - boa ideia", virou: "As pedras são cantadas com os apelidos que todo mundo conhece.", cor: "#16a34a" },
  { nota: "Tempo de canto da pedra, ex: 5 minutos", virou: "O sorteio automático canta sozinho no intervalo escolhido.", cor: "#7c3aed" },
  { nota: "Atualização em tempo real das cartelas deixando marcada", virou: "Quem fecha e abre o celular volta com a mesma cartela marcada.", cor: "#2563eb" },
  {
    nota: "Opção interativa para sacudir/balançar o saco kkkk",
    virou: "O botão de sacudir o saco treme, e dá até para balançar o celular para sortear.",
    cor: "#e11d48",
  },
];

export default function SobrePage() {
  return (
    <div className="flex-1 flex flex-col">
      <JsonLd data={aboutSchema(TITLE, DESCRIPTION)} />
      <SiteHeader />
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pb-6">
        <section className="text-center py-6 sm:py-10 flex flex-col items-center gap-3">
          <span className="text-6xl animate-float">👨‍👩‍👧‍👦</span>
          <h1 className="text-4xl sm:text-6xl font-bold leading-tight">
            Nasceu numa <span className="text-col-i">festa</span> de <span className="text-col-b">família</span>
          </h1>
          <p className="text-ink/70 text-lg max-w-xl">
            O Bingo sem engolir barriga foi idealizado observando uma família jogando bingo. Cada detalhe foi anotado e
            pensado para qualquer confraternização que jogue bingo.
          </p>
        </section>

        <section className="card p-6 sm:p-8 grid gap-4 text-[1.05rem] leading-relaxed">
          <h2 className="text-2xl sm:text-3xl font-bold">Como tudo começou</h2>
          <p>
            Era dezembro, casa cheia, e teve bingo do jeito de sempre: cartela de papel, milho para marcar e alguém
            tirando as pedras do saco e cantando em voz alta.
          </p>
          <p>
            Foi divertido, como todo bingo de família é. Mas também deu para ver os tropeços de sempre. Alguém se
            distraía e deixava passar uma pedra, o famoso <strong>engolir barriga</strong>. Duas pessoas gritavam bingo
            quase juntas e ninguém sabia quem tinha sido primeiro. E entre uma rodada e outra, a turma perguntava qual era
            o prêmio e quem ainda podia jogar.
          </p>
          <p>
            Enquanto a festa rolava, cada ideia foi parar no bloco de notas do celular. A lista abaixo é a anotação daquela
            noite, do jeitinho que foi escrita, e o que cada linha virou no app.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">📓 O caderno da festa</h2>
          <ol className="card bg-[#fffdf5] overflow-hidden">
            {ANOTACOES.map((a, i) => (
              <li
                key={a.nota}
                className="grid grid-cols-[auto_1fr] gap-3 sm:gap-4 px-4 sm:px-6 py-4 border-b-2 border-dashed border-ink/10 last:border-b-0"
              >
                <span
                  className="mt-0.5 w-8 h-8 rounded-full border-2 border-ink text-white font-display font-bold flex items-center justify-center text-sm shrink-0"
                  style={{ background: a.cor }}
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-ink text-[0.95rem] break-words">&ldquo;{a.nota}&rdquo;</p>
                  <p className="text-ink/70 text-sm mt-1">
                    <span className="font-bold text-col-n">✓</span> {a.virou}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="card p-6 sm:p-8 mt-8 grid gap-4 text-[1.05rem] leading-relaxed">
          <h2 className="text-2xl sm:text-3xl font-bold">Feito para confraternizar</h2>
          <p>
            O app foi pensado para a mesa da família, mas serve para toda confraternização que joga bingo: Natal, fim de
            ano da empresa, chá de bebê, chá de panela, aniversário, festa junina e encontro de amigos.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            <li>🆓 Grátis e sem cadastro</li>
            <li>📱 Roda no navegador do celular</li>
            <li>📺 Modo telão para a TV da sala</li>
            <li>👵 Simples para crianças e avós</li>
          </ul>
          <p>
            O papel continua lindo, e o saquinho de pedras também. A ideia aqui é tirar a parte chata da conferência e
            deixar a turma livre para o que importa: torcer, rir e implicar com quem está precisando de uma pedra só.
          </p>
        </section>

        <section className="card bg-col-g p-6 sm:p-10 mt-8 text-center flex flex-col items-center gap-4">
          <span className="text-6xl animate-tada">🎉</span>
          <p className="font-display font-bold text-3xl sm:text-4xl">Divirtam-se!</p>
          <p className="text-ink/80 max-w-md">
            Junte a turma, escolha o prêmio e mostre o QR code. O resto o saco de pedras resolve.
          </p>
          <Link href="/" className="btn bg-ink text-col-g px-8 py-3 text-lg">
            Criar sala grátis
          </Link>
          <Link href="/artigos" className="text-sm font-semibold underline underline-offset-2">
            Ou leia dicas para organizar o seu bingo
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
