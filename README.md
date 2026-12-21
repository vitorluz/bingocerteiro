# Bingo sem engolir barriga

Bingo de festa em tempo real. O anfitrião cria a sala, mostra o QR code e todo mundo entra pelo celular. O app sorteia a pedra ("sacudir o saco"), marca as cartelas sozinho, detecta o vencedor pela regra da rodada e resolve empate ("cada um tira uma pedra, a maior leva").

## Rodando

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # engine + salas
npm run build && npm start
```

O app usa um custom server (`server.ts`) com Socket.io no mesmo processo do Next, então precisa de um Node sempre ligado (Railway, Fly.io, VPS). Não funciona em serverless. Variáveis: `PORT` (padrão 3000) e opcionalmente `ALLOWED_ORIGIN` para CORS do socket.

## Deploy no Easypanel

O repositório tem um `Dockerfile` pronto (Node 22, build multi-stage).

1. Suba o código para um repositório no GitHub.
2. No Easypanel, crie um projeto e um serviço do tipo **App**.
3. Em **Source**, escolha GitHub e aponte para o repositório e a branch.
4. Em **Build**, escolha **Dockerfile** (caminho `Dockerfile`).
5. Em **Environment**, defina `SITE_URL=https://seu-dominio.com.br` (sem barra no final) e `CONTACT_EMAIL=seu@email.com`. A primeira gera canonical, sitemap e robots com o domínio certo. A segunda aparece como contato na política de privacidade e nos termos, que o AdSense exige.
6. Em **Domains**, adicione o domínio e defina a porta do proxy como `3000`. HTTPS e WebSocket funcionam sem configuração extra.
7. Clique em **Deploy**.
8. Cadastre o site no Google Search Console e envie `https://seu-dominio.com.br/sitemap.xml`.

Mantenha **uma réplica só**: as salas ficam na memória do processo. Um redeploy derruba as salas abertas, então evite publicar durante uma festa.

Para testar a imagem localmente:

```bash
docker build -t bingo .
docker run -p 3000:3000 bingo
```

## Rotas

- `/` cria sala (anfitrião) ou entra pelo código.
- `/host/[code]` painel do anfitrião: QR, jogadores, configuração da rodada, sacudir o saco, pedras cantadas.
- `/sala/[code]` jogador: nome, cartela ao vivo, última pedra com apelido.
- `/sala/[code]/telao` tela grande para a TV.

## Artigos (SEO)

Os artigos ficam em `content/artigos/*.md`, com frontmatter `title`, `description`, `date`, `category` e `emoji`. Cada arquivo vira uma página estática em `/artigos/<nome-do-arquivo>` no build, e entra no sitemap sozinho. A seção `## Perguntas frequentes` com perguntas em `###` vira dados estruturados de FAQ.

A rota usa `ensureStatic = "navigation"`, então o build falha se algum artigo deixar de ser estático.

## Estrutura

- `lib/bingo/engine.ts` regras puras (cartela 5x5, padrões, sorteio, desempate).
- `lib/bingo/apelidos.ts` apelidos das pedras ("51, boa ideia").
- `lib/rooms.ts` salas em memória, rodadas, timers de sorteio automático.
- `server.ts` eventos Socket.io.
- `components/`, `hooks/` UI e sincronização em tempo real.

Estado fica em memória: salas somem ao reiniciar o servidor e são limpas após 2h sem ninguém.
