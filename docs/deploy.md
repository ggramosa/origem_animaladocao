# Publicar na Vercel com o Turso

O projeto publica frontend e backend juntos num único projeto Vercel: o Vite gera os estáticos em `dist/`, e `api/index.js` expõe a mesma aplicação Express (`backend/app.cjs`) como função serverless para qualquer rota `/api/*`. O `vercel.json` na raiz já traz `framework`, `buildCommand`, `outputDirectory` e o rewrite de `/api/(.*)`.

## 1. Criar o banco no Turso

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

## 2. Configurar variáveis de ambiente na Vercel

| Variável | Valor |
|---|---|
| `TURSO_DATABASE_URL` | a URL `libsql://...` do banco criado |
| `TURSO_AUTH_TOKEN` | o token gerado no passo anterior |
| `JWT_SECRET` | um valor novo e exclusivo — **não reaproveite o de desenvolvimento** |
| `JWT_EXPIRES_IN` | `24h` (ou o que preferir) |
| `CORS_ORIGIN` | o domínio final do site (ex.: `https://origemanimal.vercel.app`) |
| `NODE_ENV` | `production` — é o que impede os gatos de exemplo de entrarem no banco real |
| `SEED_SAMPLE_CATS` | opcional. `true` insere os 6 gatos de exemplo mesmo em produção (demonstração) |
| `SEED_ADMIN_PASSWORD` | **obrigatória**. Senha do admin criado no primeiro acesso. Sem ela (ou com a senha pública do README), a API responde com erro e nenhum admin é criado |

## 3. Deploy

Conecte o repositório à Vercel (preset "Vite", build `npm run build`, output `dist`). A Vercel instala a partir do `package.json` da raiz e publica `api/index.js` como função serverless.

## Limitações a conhecer

- **Rate limiting por instância**: `express-rate-limit` guarda as contagens em memória do processo. Em serverless, cada instância fria tem sua própria contagem — o limite de 10 tentativas/15 min é por instância, não global. Para um limite realmente global seria preciso um backend compartilhado (Redis/Upstash).
- **Backup**: o Turso cuida de backup/PITR do lado dele; `npm run export-data` complementa com um dump legível, mas precisa ser rodado manualmente ou agendado.

## Bugs do `@libsql/client` em ambiente serverless (já contornados no código)

Estes erros só aparecem contra um banco remoto na Vercel — não em desenvolvimento local nem nos testes, que usam arquivo/memória. O código já nasce com as correções; o registro fica aqui para não redescobrir do zero:

1. **`SERVER_ERROR: HTTP 400 — invalid baton` (transações interativas)**: `db.transaction()` mantém uma sessão entre chamadas HTTP, o que quebra quando cada requisição pode cair numa instância diferente ([issue conhecida](https://github.com/tursodatabase/libsql-client-ts/issues/119)). Por isso `backend/models/Cat.cjs` e `backend/utils/seedData.cjs` usam um `db.execute()` isolado para o INSERT principal (pegando o `lastInsertRowid` na hora) seguido de um único `db.batch()` para as fotos.
2. **O mesmo erro ao aplicar o schema**: `db.executeMultiple()` tem o mesmo problema de sessão. `backend/config/database.cjs` separa o `schema.sql` em instruções individuais (respeitando os blocos `BEGIN...END` dos triggers) e aplica tudo via `db.batch()`.
3. **`SQL_PARSE_ERROR: SQL not allowed statement: PRAGMA journal_mode = WAL`**: o Turso não aceita PRAGMAs de conexão via SQL explícito. Essas instruções só rodam quando o banco é local; contra o Turso, `ensureSchema()` filtra qualquer `PRAGMA` antes de aplicar.

Se aparecer um erro persistente que não reproduz localmente, o primeiro lugar para olhar são os **Logs** do deployment no painel da Vercel.

## Trocando a senha do admin

Pelo painel: entre em `/painel` e use o botão **"Trocar senha"**. Pede a senha atual, a nova (mínimo 8 caracteres) e a confirmação. Vale para desenvolvimento e para produção, e é o caminho normal — em produção, a senha inicial é a de `SEED_ADMIN_PASSWORD`. Se o banco foi criado antes de ela ser obrigatória, pode ainda estar com a senha pública do README: troque.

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
