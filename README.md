# Origem Animal

Site de adoção responsável de gatos da ONG Origem Animal. Frontend em React + Vite, backend em Express. O banco de dados usa o driver [`@libsql/client`](https://docs.turso.tech/sdk/ts/quickstart): em desenvolvimento local roda contra um arquivo SQLite comum (nenhuma conta externa necessária), e em produção aponta para um banco remoto no [Turso](https://turso.tech) — isso é o que permite rodar tudo (frontend + API) na Vercel, já que funções serverless não têm disco persistente (ver seção "Deploy na Vercel com Turso" abaixo).

O projeto nasceu como um clone do site do Lar dos Anjos (mesma arquitetura, mesmo fluxo de adoção) e foi reescrito para outra ONG: o domínio passou de cães para gatos, e a identidade visual mudou por completo — ver "O que mudou em relação ao projeto de origem".

## Estrutura

```
├── src/                # Frontend (React + Vite)
│   ├── app/
│   │   ├── App.tsx     # Todas as telas do site (uma página só, navegação por estado)
│   │   ├── components/brand/OrigemMark.tsx   # Símbolo e assinatura da ONG (SVG)
│   │   └── lib/        # Cliente da API e link do WhatsApp
│   └── styles/         # theme.css (tokens de cor), fonts.css, tailwind.css
├── api/
│   └── index.js        # Função serverless da Vercel — importa backend/app.cjs
├── backend/            # API Express (arquivos .cjs — ver nota abaixo)
│   ├── config/         # Cliente do banco (Turso/libSQL) e aplicação do schema
│   ├── database/       # schema.sql, .db local (gerado) e exports/
│   ├── models/         # Acesso ao banco (User, Cat) — tudo assíncrono
│   ├── controllers/    # Lógica das rotas
│   ├── routes/         # Definição das rotas
│   ├── middlewares/    # Auth JWT, validação, rate limit, erros
│   ├── utils/          # Hash de senha, seed de dados, export de dados
│   └── tests/          # Jest + Supertest
└── vite.config.ts      # Proxy de /api para o backend em dev
```

As dependências do backend (Express, `@libsql/client`, JWT, etc.) ficam no `package.json` da raiz junto com as do frontend — não em um `package.json` dentro de `backend/` — porque a Vercel só instala a partir do `package.json` raiz do projeto.

**Por que os arquivos de `backend/` usam extensão `.cjs`:** o `package.json` da raiz declara `"type": "module"` (necessário para o Vite, que depende de plugins ESM-only). O backend é escrito em CommonJS (`require`/`module.exports`), então cada arquivo usa a extensão `.cjs`, que o Node sempre trata como CommonJS independentemente do `"type"` do projeto. Isso evita precisar de um `package.json` próprio dentro de `backend/` — e esse detalhe importa no deploy: a Vercel usa a presença de `package.json` em subpastas para identificar "serviços" candidatos, e um arquivo desses dentro de `backend/` faz a plataforma interpretar o repositório como um monorepo com múltiplos serviços, quebrando o build. Com `.cjs`, existe um único `package.json` em todo o projeto.

O `api/index.js`, por sua vez, é o único arquivo do backend em sintaxe ESM (`import`/`export`) — ele mora fora de `backend/`, então herda o `"type": "module"` da raiz. Só faz `import app from '../backend/app.cjs'` e reexporta; o Node importa módulos CommonJS a partir de um arquivo ESM sem problema.

## Endereços do site

Cada tela tem URL própria, e a ficha de cada gato também — sem isso ninguém
consegue mandar "olha esse gato aqui" no WhatsApp, e o Google não teria o que
indexar.

| Endereço | Tela |
|---|---|
| `/` | Início |
| `/gatos` | Lista de gatos disponíveis |
| `/gatos/7-amendoa` | Ficha de um gato |
| `/entrar` | Login do painel |
| `/painel` | Painel administrativo |

A aplicação continua sendo uma página só: a navegação é por estado, e
`src/app/lib/rotas.ts` traduz esse estado de e para a barra de endereços
(`history.pushState` + `popstate`, então o botão voltar funciona). Na URL da
ficha, o que identifica o gato é **o número**; o nome vem junto só para o link
ser legível. Renomear um gato não quebra links antigos, e um id que não existe
mais cai numa tela de "esse gato não está mais aqui" em vez de página em branco.

Como o servidor precisa devolver o `index.html` para esses endereços (senão
`/gatos/7-amendoa` vira 404 ao ser aberto direto), o `vercel.json` tem um
rewrite curinga `/((?!api/).*)` → `/index.html`, depois do rewrite da API. Em
desenvolvimento o Vite já faz isso sozinho.

## Compartilhamento em redes

`index.html` traz as tags Open Graph e a imagem `public/og.png` (1200×630, gerada
a partir do logotipo), para o link render preview ao ser colado no WhatsApp e no
Instagram. A `og:image` está como caminho relativo porque o domínio final ainda
não existe — **assim que o site tiver endereço próprio, troque para URL absoluta**
(`https://SEU-DOMINIO/og.png`); alguns leitores de link exigem.

O preview é o mesmo para o site inteiro, inclusive na ficha de cada gato: preview
por gato exigiria renderizar a página no servidor, o que este projeto não faz.

## Pré-requisitos

- Node.js 18+
- npm

## Instalação

```bash
npm install
```

Um único `npm install` na raiz já traz as dependências do frontend e do backend.

## Configuração

O backend usa variáveis de ambiente em `backend/.env` (veja `backend/.env.example` como referência — o `.env` em si é gitignored). Os valores padrão já funcionam para rodar localmente com um arquivo SQLite comum; nenhuma conta no Turso é necessária para desenvolver. As variáveis `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN` só precisam ser preenchidas em produção.

Se o arquivo ainda não existir, copie o exemplo e gere um segredo próprio:

```bash
cp backend/.env.example backend/.env
```

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Rodando em desenvolvimento

Popule o banco com o usuário admin e alguns gatos de exemplo (só precisa rodar uma vez; se o banco já tiver dados, o comando não duplica nada):

```bash
npm run seed
```

Suba frontend e backend juntos:

```bash
npm run dev:all
```

Isso inicia:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001 (o Vite já faz proxy de `/api` para lá, então o frontend chama só `/api/...`)

Se preferir rodar cada um separadamente, em dois terminais:

```bash
npm run dev
```

```bash
npm run dev:backend
```

## Credenciais de acesso (seed)

```
E-mail: admin@origemanimal.org
Senha:  origem2026
```

**Em produção, defina `SEED_ADMIN_PASSWORD`** antes da primeira requisição: o banco nasce já com a senha da equipe, e a senha acima — que está escrita neste arquivo, portanto é pública — vale só para desenvolvimento.

Essa senha só é usada quando o banco é semeado do zero (`backend/utils/seedData.cjs`, via `backend/utils/hashPassword.cjs`). Trocar o valor no código **não** atualiza retroativamente um admin que já existe num banco (local ou no Turso) — para isso, use o botão "Trocar senha" no painel (veja abaixo).

**Os gatos de exemplo não vão para produção.** O seed sempre cria o usuário admin — sem ele ninguém entra num banco recém-criado —, mas a Amêndoa, o Tobias e os outros quatro só são inseridos fora de produção. Com `NODE_ENV=production` o banco nasce vazio, esperando os cadastros reais, em vez de obrigar alguém a apagar seis gatos inventados um por um. Para uma demonstração preenchida em produção, defina `SEED_SAMPLE_CATS=true`.

**Se o `backend/.env` não existir**, o servidor sobe e a parte pública do site funciona, mas o login falha — sem `JWT_SECRET` não há como assinar o token. O servidor avisa isso no console ao subir, e o login responde dizendo exatamente qual arquivo criar, em vez do erro cru do `jsonwebtoken`.

## O que mudou em relação ao projeto de origem

Quem conhece o repositório do Lar dos Anjos vai reconhecer a arquitetura inteira. As diferenças reais são estas:

**Domínio — de cães para gatos.** As tabelas `dogs`/`dog_photos` viraram `cats`/`cat_photos`, e as rotas `/api/dogs` viraram `/api/cats`. Dois campos mudaram junto:

| Antes (cães) | Agora (gatos) | Por quê |
|---|---|---|
| `size` — Pequeno / Médio / Grande | `color` — Preto, Branco, Cinza, Laranja, Tigrado, Bicolor, Tricolor | "Porte" não diferencia gato. Cor sim: é por ela que as pessoas procuram, e é o **único filtro** da listagem além de sexo. |
| — | `coat` — Curta / Média / Longa | Pelagem define quanta escovação o gato vai dar, então aparece na ficha e no cadastro — mas **não filtra**: quase todo gato que passa pela ONG é de pelo curto, e um filtro em que 90% dos itens caem numa opção só não separa nada. |
| — | `fiv_felv_tested` | Adoção responsável de gato pede teste de FIV/FeLV. O resultado aparece na ficha pública e no painel, em vez de ficar só na conversa. |

**Identidade visual — de acolhedora para sóbria.** O projeto de origem usa laranja/âmbar quente, cantos bem arredondados, sombras coloridas e cápsulas. Aqui a paleta é neutra e monocromática (`src/styles/theme.css`), derivada do próprio logotipo da ONG, que é em tons de cinza:

- **Fundo osso** `#F2F1ED`, **tinta** `#1B1A18`, **pedra** `#E6E4DE`, **taupe** `#8C8175` como único acento — nenhuma cor saturada na interface. A única cor forte da tela é a das fotos dos gatos.
- **Cantos quase retos** (`--radius: 0.25rem`) e composição feita de fios de 1px e retângulos, em vez de cartões com sombra.
- **Tipografia**: Montserrat nos títulos, botões e na assinatura da marca — é a fonte do logotipo da própria ONG, então o site sai coerente com o material que ela já publica. Inter no texto corrido (o original usa Playfair Display + Nunito).
- **Marca**: o símbolo é o logotipo oficial da ONG — gato adulto formando a gota, com um filhote sentado dentro. Ele foi vetorizado a partir do material gráfico da organização e vive em `public/origem-mark.svg` (~30 KB), servindo ao mesmo tempo de logo no site e de favicon. Os vazados brancos do original são transparentes no arquivo, então a marca assume a cor do fundo em que é colocada. A assinatura ao lado do símbolo usa Montserrat (semibold em ORIGEM, light em ANIMAL), a geométrica do logotipo impresso.
- **Elementos de gato**: além da marca, patas aparecem como marca d'água discreta no topo e como marcadores de lista, e os ícones das seções são de gato, tesoura (castração) e seringa (vacina/teste).

> Se aparecer uma versão vetorial oficial do logotipo (`.svg` ou `.ai` vindo de quem fez a identidade), basta substituir `public/origem-mark.svg` — nada mais no código precisa mudar.

**Conteúdo.** A home fala de castração, teste de FIV/FeLV, tela em janela e devolução do animal para a ONG — o que a adoção de gato realmente exige, no lugar de texto genérico de adoção.

**Duas regras que valem para quem for editar o site**

1. **Filtro só onde separa.** A listagem filtra por coloração e sexo. Se um dia entrar outro filtro, o teste é o mesmo: ele divide os gatos em grupos de tamanho parecido, ou empurra quase todos para uma opção só?
2. **Nenhum número inventado.** Uma versão anterior da home tinha uma faixa com "214 gatos adotados", "100% castrados" e "7 anos de resgate" — dados que ninguém verificou. Saíram. O único número exibido é a contagem de gatos disponíveis, que vem do banco. Se a ONG quiser publicar histórico de adoções, o número tem que vir dela.
3. **Sem rótulo em caixa alta antes de cada seção.** O site chegou a usar monoespaçada em versalete com espaçamento largo como etiqueta de toda seção. É um maneirismo que envelhece rápido e faz um site institucional parecer portfólio. Os títulos falam por si; rótulo só onde tem função (colunas do rodapé, filtros).

## Dados reais x dados de exemplo

A chave Pix da seção "Como doar" (`PIX_CHAVE`/`PIX_EXIBICAO` no topo de `src/app/App.tsx`) é **real**: `+55 61 99506-1876`, a mesma divulgada pela ONG. Duas coisas ainda são placeholder e precisam ser trocadas antes do site virar oficial:

- `ONG_WHATSAPP` (`src/app/App.tsx`) — hoje `5561999990000`, um número que não existe. É o link "WhatsApp da ONG" no rodapé.
- `contato@origemanimal.org`, no rodapé.

Os gatos do seed, com seus lares temporários, são ficção de desenvolvimento — não vão para produção (ver "Credenciais de acesso"). O WhatsApp de cada gato vem do cadastro, então é real assim que a ONG cadastrar os gatos dela.

E o `index.html` está com `noindex, nofollow`: enquanto essa linha existir, o Google não indexa o site. Tire quando for divulgar.

## Segurança

- **JWT_SECRET**: gere um valor exclusivo para cada ambiente — nunca reaproveite o de desenvolvimento em produção.
- **Rate limiting**: `POST /api/auth/login` está limitado a 10 tentativas a cada 15 minutos por IP (`backend/middlewares/rateLimiter.cjs`), para dificultar força bruta.
- **Senha do seed**: troque `origem2026` assim que a equipe real tiver acesso ao painel.
- **CORS/Helmet**: `CORS_ORIGIN` é lido de variável de ambiente — antes de publicar, aponte para o domínio real do frontend (não `localhost`).
- **Fotos por URL**: o cadastro aceita URLs de imagem digitadas manualmente. Funciona, mas não valida o conteúdo da imagem. Upload real (ex.: `multer` + disco/S3) é uma melhoria de médio prazo, não bloqueante.

## Testes

O backend tem uma suíte automatizada (Jest + Supertest) cobrindo autenticação, listagem/CRUD de gatos, filtro por pelagem, validação de dados e rotas protegidas:

```bash
npm run test:backend
```

Os testes rodam contra um banco SQLite em memória, isolado do banco real — não tocam no arquivo `backend/database/origem_animal.db`, não dependem do `backend/.env` existir nem de uma conta no Turso. `backend/app.cjs` monta a aplicação Express (usada tanto pelos testes quanto por `backend/server.cjs` e `api/index.js`, que só mudam a forma de expor essa aplicação).

Ainda não há testes automatizados do frontend. Antes de qualquer deploy, rode:

```bash
npm run build
```

e navegue pelos fluxos de listagem, filtro, detalhe do gato, login e CRUD do painel.

## Banco de dados

Em desenvolvimento local, o banco é um arquivo SQLite criado automaticamente em `backend/database/origem_animal.db` na primeira execução (não versionado). Para resetar do zero, apague esse arquivo (e os `.db-wal`/`.db-shm` ao lado) e rode `npm run seed` de novo. O caminho é resolvido a partir da pasta `backend/`, não do diretório de onde o comando roda.

Em produção (Vercel), não existe arquivo local — o mesmo código (`backend/config/database.cjs`) se conecta ao Turso assim que `TURSO_DATABASE_URL` está definida.

### Exportação de dados

```bash
npm run export-data
```

Gera um dump em JSON (`backend/database/exports/`) com todos os usuários (sem a senha) e gatos (com fotos). É um complemento portátil ao backup/point-in-time recovery que o próprio Turso oferece. Mantém por padrão os 14 exports mais recentes; ajuste com `DATA_EXPORT_RETENTION`.

### Migrações

O schema (`backend/database/schema.sql`) usa `CREATE TABLE IF NOT EXISTS`/`CREATE INDEX IF NOT EXISTS`, então é seguro rodá-lo repetidamente. Se o modelo crescer (novas tabelas, alteração de colunas em produção com dados reais), vale introduzir uma ferramenta de migrations versionada em vez de editar `schema.sql` direto.

## Deploy na Vercel com Turso

O projeto publica frontend e backend juntos num único projeto Vercel: o Vite gera os estáticos em `dist/`, e `api/index.js` expõe a mesma aplicação Express (`backend/app.cjs`) como função serverless para qualquer rota `/api/*`. O `vercel.json` na raiz já traz `framework`, `buildCommand`, `outputDirectory` e o rewrite de `/api/(.*)`.

### 1. Criar o banco no Turso

1. Crie uma conta em [turso.tech](https://turso.tech) (tem plano gratuito).
2. Pelo painel web ou pela CLI:
   ```bash
   turso db create origem-animal
   ```
   ```bash
   turso db show origem-animal --url
   ```
   ```bash
   turso db tokens create origem-animal
   ```
3. Guarde a URL (`libsql://...`) e o token.

O schema é aplicado pela própria aplicação na primeira requisição (`ensureSchema()`), e o admin + gatos de exemplo são semeados se o banco estiver vazio — não é necessário rodar `npm run seed` manualmente contra o Turso.

### 2. Configurar variáveis de ambiente na Vercel

| Variável | Valor |
|---|---|
| `TURSO_DATABASE_URL` | a URL `libsql://...` do banco criado |
| `TURSO_AUTH_TOKEN` | o token gerado no passo anterior |
| `JWT_SECRET` | um valor novo e exclusivo — **não reaproveite o de desenvolvimento** |
| `JWT_EXPIRES_IN` | `24h` (ou o que preferir) |
| `CORS_ORIGIN` | o domínio final do site (ex.: `https://origemanimal.vercel.app`) |
| `NODE_ENV` | `production` — é o que impede os gatos de exemplo de entrarem no banco real |
| `SEED_SAMPLE_CATS` | opcional. `true` insere os 6 gatos de exemplo mesmo em produção (demonstração) |
| `SEED_ADMIN_PASSWORD` | senha do admin criado no primeiro acesso. Sem ela, vale a senha pública do README |

### 3. Deploy

Conecte o repositório à Vercel (preset "Vite", build `npm run build`, output `dist`). A Vercel instala a partir do `package.json` da raiz e publica `api/index.js` como função serverless.

### Limitações a conhecer

- **Rate limiting por instância**: `express-rate-limit` guarda as contagens em memória do processo. Em serverless, cada instância fria tem sua própria contagem — o limite de 10 tentativas/15 min é por instância, não global. Para um limite realmente global seria preciso um backend compartilhado (Redis/Upstash).
- **Backup**: o Turso cuida de backup/PITR do lado dele; `npm run export-data` complementa com um dump legível, mas precisa ser rodado manualmente ou agendado.

### Bugs do `@libsql/client` em ambiente serverless (já contornados no código)

Estes erros só aparecem contra um banco remoto na Vercel — não em desenvolvimento local nem nos testes, que usam arquivo/memória. O código já nasce com as correções; o registro fica aqui para não redescobrir do zero:

1. **`SERVER_ERROR: HTTP 400 — invalid baton` (transações interativas)**: `db.transaction()` mantém uma sessão entre chamadas HTTP, o que quebra quando cada requisição pode cair numa instância diferente ([issue conhecida](https://github.com/tursodatabase/libsql-client-ts/issues/119)). Por isso `backend/models/Cat.cjs` e `backend/utils/seedData.cjs` usam um `db.execute()` isolado para o INSERT principal (pegando o `lastInsertRowid` na hora) seguido de um único `db.batch()` para as fotos.
2. **O mesmo erro ao aplicar o schema**: `db.executeMultiple()` tem o mesmo problema de sessão. `backend/config/database.cjs` separa o `schema.sql` em instruções individuais (respeitando os blocos `BEGIN...END` dos triggers) e aplica tudo via `db.batch()`.
3. **`SQL_PARSE_ERROR: SQL not allowed statement: PRAGMA journal_mode = WAL`**: o Turso não aceita PRAGMAs de conexão via SQL explícito. Essas instruções só rodam quando o banco é local; contra o Turso, `ensureSchema()` filtra qualquer `PRAGMA` antes de aplicar.

Se aparecer um erro persistente que não reproduz localmente, o primeiro lugar para olhar são os **Logs** do deployment no painel da Vercel.

## Trocando a senha do admin

Pelo painel: entre em `/painel` e use o botão **"Trocar senha"**. Pede a senha atual, a nova (mínimo 8 caracteres) e a confirmação. Vale para desenvolvimento e para produção, e é o caminho normal — a senha do seed está escrita neste README, portanto é pública, e precisa ser trocada assim que a equipe tiver acesso.

Quem já estiver logado em outro dispositivo continua logado até o token expirar: o JWT carrega id, e-mail e papel, não a senha.

### Se ninguém souber mais a senha atual

Aí não dá pelo painel, e é preciso escrever direto no banco:

1. Gere o hash da nova senha localmente:
   ```bash
   node -e "console.log(require('bcryptjs').hashSync('SUA_SENHA_NOVA', 10))"
   ```
2. No painel do Turso (aba **"Edit Data"**), rode:
   ```sql
   UPDATE users SET password = 'COLE_O_HASH_AQUI' WHERE email = 'admin@origemanimal.org';
   ```

O campo `password` guarda um hash bcrypt — não adianta colocar a senha em texto puro ali. Em desenvolvimento, o caminho mais rápido é apagar `backend/database/origem_animal.db` e rodar `npm run seed` de novo.

## Build de produção (local)

```bash
npm run build
```
