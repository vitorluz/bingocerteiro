import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmail, LegalPage } from "@/components/LegalPage";
import { legalSchema } from "@/lib/schema";
import { SITE_NAME } from "@/lib/site";

export const ensureStatic = "navigation";

const TITLE = "Política de privacidade e cookies";
const DESCRIPTION =
  "Como o Bingo sem engolir barriga trata seus dados: sem cadastro, nomes apagados com a sala, armazenamento no navegador, cookies de anúncios do Google e seus direitos.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "política de privacidade",
    "política de cookies",
    "LGPD",
    "proteção de dados",
    "privacidade no bingo online",
  ],
  alternates: { canonical: "/privacidade" },
};

export default function PrivacidadePage() {
  return (
    <LegalPage schema={legalSchema("/privacidade", TITLE, DESCRIPTION)} title="Política de privacidade e cookies" emoji="🔒">
      <p>
        Esta política explica quais dados o {SITE_NAME} usa, por quê e por quanto tempo. Em resumo: o jogo não pede
        cadastro, os nomes dos jogadores somem junto com a sala e, com a sua permissão, o Google pode usar cookies para
        mostrar anúncios.
      </p>
      <p>
        Ela segue a Lei Geral de Proteção de Dados Pessoais (LGPD, Lei nº 13.709/2018). Ao usar o site, você declara que
        leu esta política e os <Link href="/termos">termos de uso</Link>.
      </p>

      <h2>1. Dados que usamos</h2>
      <p>Para o jogo funcionar, o site recebe apenas o que você digita ou o que o próprio jogo gera:</p>
      <ul>
        <li>
          <strong>Nome ou apelido do jogador</strong>, com até 24 caracteres. Ele aparece para as outras pessoas da mesma
          sala.
        </li>
        <li>
          <strong>Nome do prêmio</strong> e configurações da rodada escolhidas pelo anfitrião.
        </li>
        <li>
          <strong>Dados do jogo</strong>, como o código da sala, a cartela sorteada, as pedras cantadas e quem venceu.
        </li>
      </ul>
      <p>
        Não pedimos e-mail, senha, telefone, documento, foto nem localização. Recomendamos usar só o primeiro nome ou um
        apelido.
      </p>

      <h2>2. Onde ficam e por quanto tempo</h2>
      <p>
        Os dados de cada sala ficam somente na memória do servidor, sem banco de dados. Eles são apagados quando a sala
        fica 2 horas sem ninguém conectado, ou antes disso, quando o servidor reinicia.
      </p>
      <p>
        O servidor e o provedor de hospedagem podem manter registros técnicos de acesso, como endereço IP, data, hora e
        tipo de navegador. Esses registros servem para segurança, prevenção de abuso e correção de falhas.
      </p>

      <h2 id="cookies">3. Armazenamento no navegador e cookies</h2>
      <p>
        O próprio jogo não grava cookies. Ele usa o armazenamento local do navegador para lembrar estas informações no
        seu aparelho:
      </p>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Para que serve</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Identificador do jogador</td>
            <td>Devolver a mesma cartela se você fechar e abrir a página da sala.</td>
          </tr>
          <tr>
            <td>Chave do anfitrião</td>
            <td>Permitir que só o aparelho que criou a sala sorteie as pedras.</td>
          </tr>
          <tr>
            <td>Escolha de cookies</td>
            <td>Lembrar se você aceitou todos os cookies ou só os essenciais.</td>
          </tr>
        </tbody>
      </table>
      <p>Esses itens são essenciais para o funcionamento. Você pode apagá-los limpando os dados do site no navegador.</p>

      <h3>Cookies de anúncios do Google</h3>
      <p>
        Este site pode exibir anúncios do Google AdSense. Quando os anúncios estão ativos, valem estas regras:
      </p>
      <ul>
        <li>
          Fornecedores terceiros, incluindo o Google, usam cookies para veicular anúncios com base em visitas anteriores
          a este e a outros sites.
        </li>
        <li>
          Com os cookies de publicidade, o Google e seus parceiros podem mostrar anúncios com base nas suas visitas a este
          site e a outros sites na internet.
        </li>
        <li>
          Você pode desativar a publicidade personalizada nas{" "}
          <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">
            Configurações de anúncios do Google
          </a>
          . Também pode desativar cookies de outros fornecedores em{" "}
          <a href="https://www.aboutads.info/choices" rel="noopener noreferrer" target="_blank">
            aboutads.info
          </a>
          .
        </li>
        <li>
          Saiba{" "}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">
            como o Google usa dados de sites parceiros
          </a>
          .
        </li>
      </ul>
      <p>
        <strong>Sua escolha:</strong> no aviso de cookies, &ldquo;Aceitar todos&rdquo; permite anúncios personalizados.
        &ldquo;Só essenciais&rdquo; mantém o jogo funcionando e pede ao Google anúncios não personalizados. Você pode
        mudar de ideia a qualquer momento pelo link &ldquo;Cookies&rdquo; no rodapé.
      </p>

      <h2>4. Sensor de movimento</h2>
      <p>
        O anfitrião pode ligar a opção de balançar o celular para sortear a pedra. O sensor de movimento é lido só no
        aparelho, apenas enquanto a opção está ligada, e nenhuma leitura é enviada ao servidor. A câmera usada para ler o
        QR code é a do seu celular, e o site não tem acesso a ela.
      </p>

      <h2>5. Com quem os dados são compartilhados</h2>
      <ul>
        <li>Com as outras pessoas da mesma sala, que veem seu nome, sua vitória e a cartela vencedora.</li>
        <li>Com o provedor de hospedagem, que mantém o servidor funcionando.</li>
        <li>Com o Google, para exibir anúncios, conforme a seção 3.</li>
      </ul>
      <p>Não vendemos dados pessoais.</p>

      <h2>6. Bases legais</h2>
      <p>Tratamos dados com estas bases da LGPD:</p>
      <ul>
        <li>Execução do serviço que você pediu, para rodar a sala e o jogo.</li>
        <li>Legítimo interesse, para registros técnicos de segurança.</li>
        <li>Consentimento, para cookies de anúncios personalizados.</li>
      </ul>

      <h2>7. Seus direitos</h2>
      <p>
        Pela LGPD, você pode pedir confirmação e acesso aos seus dados, correção, eliminação, informações sobre
        compartilhamento e revogação do consentimento. Como o jogo não tem cadastro e as salas são temporárias, na maioria
        dos casos os dados já terão sido apagados quando o pedido chegar.
      </p>
      <p>
        Para exercer seus direitos, escreva para <ContactEmail />. Você também pode reclamar à Autoridade Nacional de
        Proteção de Dados (ANPD).
      </p>

      <h2>8. Crianças</h2>
      <p>
        O bingo é jogado em família, por pessoas de todas as idades. Mesmo assim, pedimos que salas com crianças sejam
        criadas por um adulto e que crianças joguem com a supervisão de um responsável.
      </p>

      <h2>9. Segurança</h2>
      <p>
        O site usa conexão segura (HTTPS). Só o aparelho que criou a sala tem a chave para sortear as pedras. Nenhum
        sistema é 100% seguro, então evite colocar informações sensíveis no nome ou no prêmio.
      </p>

      <h2>10. Mudanças nesta política</h2>
      <p>
        Podemos atualizar esta política quando o site mudar, por exemplo ao ativar novos recursos. A data no topo da
        página sempre mostra a versão em vigor.
      </p>

      <h2>11. Contato</h2>
      <p>
        Dúvidas sobre privacidade: <ContactEmail />.
      </p>
    </LegalPage>
  );
}
