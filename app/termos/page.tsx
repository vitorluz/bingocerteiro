import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmail, LegalPage } from "@/components/LegalPage";
import { legalSchema } from "@/lib/schema";
import { SITE_NAME } from "@/lib/site";

export const ensureStatic = "navigation";

const TITLE = "Termos de uso";
const DESCRIPTION =
  "Regras para usar o Bingo sem engolir barriga: serviço grátis, salas temporárias, proibição de apostas em dinheiro, prêmios por conta do anfitrião e limites de responsabilidade.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "termos de uso",
    "regras de uso do bingo online",
    "bingo recreativo",
    "bingo sem apostas",
    "condições de uso",
  ],
  alternates: { canonical: "/termos" },
};

export default function TermosPage() {
  return (
    <LegalPage schema={legalSchema("/termos", TITLE, DESCRIPTION)} title="Termos de uso" emoji="📜">
      <p>
        Estes termos valem para quem usa o {SITE_NAME}, seja criando uma sala, jogando ou lendo os artigos. Ao usar o
        site, você concorda com eles e com a <Link href="/privacidade">política de privacidade</Link>.
      </p>

      <h2>1. O que é o serviço</h2>
      <p>
        O {SITE_NAME} é um app gratuito para jogar bingo pelo celular em festas e confraternizações. O anfitrião cria uma
        sala, os convidados entram pelo QR code ou pelo código, e o app sorteia as pedras e confere as cartelas.
      </p>
      <p>
        Não há cadastro. As salas são temporárias e deixam de existir quando ficam 2 horas sem ninguém ou quando o
        servidor reinicia.
      </p>

      <h2>2. Bingo é diversão, não aposta</h2>
      <p>
        O site é feito para jogo recreativo entre família e amigos. No Brasil, jogos de azar com apostas em dinheiro são
        proibidos pela Lei de Contravenções Penais. É proibido usar o site para:
      </p>
      <ul>
        <li>cobrar para participar, vender cartelas ou receber apostas em dinheiro;</li>
        <li>prometer prêmios em dinheiro em troca de pagamento;</li>
        <li>qualquer atividade que dependa de autorização legal que você não tenha.</li>
      </ul>
      <p>Quem quiser fazer um evento beneficente com venda de cartelas deve consultar as regras locais antes.</p>

      <h2>3. Prêmios</h2>
      <p>
        Os prêmios são definidos, comprados e entregues pelo anfitrião. O site só mostra o nome do prêmio e indica quem
        venceu a rodada. Não fornecemos, garantimos nem intermediamos prêmios.
      </p>

      <h2>4. Regras de convivência</h2>
      <p>Ao usar o site, você se compromete a:</p>
      <ul>
        <li>não usar nomes ou prêmios ofensivos, discriminatórios ou que exponham outras pessoas;</li>
        <li>não tentar invadir, sobrecarregar ou automatizar o sistema, nem atrapalhar salas de outras pessoas;</li>
        <li>não se passar por outra pessoa para tirar vantagem no jogo.</li>
      </ul>
      <p>Podemos encerrar salas ou bloquear acessos que violem estes termos.</p>

      <h2>5. Sorteio e disponibilidade</h2>
      <p>
        As pedras são sorteadas ao acaso pelo servidor, e o vencedor é conferido automaticamente pela regra escolhida para
        a rodada. Em caso de empate, cada um tira uma pedra e a maior vence.
      </p>
      <p>
        O serviço é oferecido no estado em que se encontra. Ele pode ficar fora do ar, ficar lento ou perder uma sala por
        falha de internet, manutenção ou reinício do servidor. Se algo der errado no meio da festa, o anfitrião decide como
        continuar a brincadeira.
      </p>

      <h2>6. Conteúdo do site</h2>
      <p>
        O nome, o visual, o código e os textos do site são protegidos. Você pode compartilhar links dos artigos à vontade,
        mas não pode copiar o conteúdo para publicar como seu. Os artigos têm caráter informativo e não são orientação
        jurídica.
      </p>

      <h2>7. Anúncios</h2>
      <p>
        O site pode exibir anúncios de terceiros, como o Google AdSense. Não somos responsáveis pelo conteúdo dos
        anúncios nem pelos produtos e sites anunciados. Veja na <Link href="/privacidade#cookies">política de
        privacidade</Link> como os cookies de anúncios funcionam.
      </p>

      <h2>8. Limitação de responsabilidade</h2>
      <p>
        Na medida permitida pela lei, não respondemos por prejuízos causados por indisponibilidade do serviço, perda de
        salas, uso indevido pelos participantes ou desentendimentos sobre prêmios. Nada nestes termos afasta direitos
        garantidos pelo Código de Defesa do Consumidor.
      </p>

      <h2>9. Mudanças nos termos</h2>
      <p>
        Podemos atualizar estes termos quando o site mudar. A data no topo da página mostra a versão em vigor, e continuar
        usando o site depois de uma mudança significa concordar com a nova versão.
      </p>

      <h2>10. Lei aplicável e contato</h2>
      <p>
        Estes termos seguem as leis do Brasil. Dúvidas, sugestões ou pedidos: <ContactEmail />.
      </p>
    </LegalPage>
  );
}
