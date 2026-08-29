const path = require('path');
const fs = require('fs');
const { createClient } = require('@libsql/client');

const BACKEND_ROOT = path.join(__dirname, '..');
const SCHEMA_PATH = path.join(BACKEND_ROOT, 'database', 'schema.sql');

let client = null;
let isRemote = false;

/**
 * Retorna a instância do cliente do banco de dados (singleton).
 *
 * Em produção (Vercel), usa o banco remoto no Turso via TURSO_DATABASE_URL /
 * TURSO_AUTH_TOKEN. Em desenvolvimento local ou testes, usa um arquivo local
 * (ou ':memory:') através do mesmo driver — não é necessário ter conta no
 * Turso para desenvolver ou rodar os testes.
 */
function getClient() {
  if (client) return client;

  if (process.env.TURSO_DATABASE_URL) {
    isRemote = true;
    client = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    return client;
  }

  isRemote = false;
  const rawDbPath = process.env.DB_PATH || './database/origem_animal.db';

  if (rawDbPath === ':memory:') {
    // IMPORTANTE: usar ':memory:' puro faria cada conexão interna do driver
    // (db.execute() usa uma, db.transaction() abre outra) enxergar um banco
    // em memória DIFERENTE e vazio — sqlite trata cada conexão a ':memory:'
    // como um banco isolado, a menos que se use cache compartilhado. Por
    // isso usamos a URI de "shared cache", que faz todas as conexões do
    // processo apontarem para o mesmo banco em memória.
    client = createClient({ url: 'file::memory:?cache=shared' });
    return client;
  }

  const dbPath = path.isAbsolute(rawDbPath) ? rawDbPath : path.join(BACKEND_ROOT, rawDbPath);
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  client = createClient({ url: `file:${dbPath}` });
  return client;
}

/**
 * Divide um script SQL com múltiplas instruções em um array de instruções
 * individuais, respeitando blocos BEGIN...END (usados em triggers) — um
 * `;` dentro de um bloco BEGIN...END não deve quebrar a instrução.
 *
 * Usado em vez de `db.executeMultiple()`: esse método do @libsql/client
 * depende de manter uma sessão/estado entre as instruções (parecido com
 * transações interativas), o que tem o mesmo bug de "invalid baton" em
 * ambientes serverless (ver nota em models/Cat.cjs). `db.batch()` manda
 * todas as instruções numa única requisição HTTP, sem esse problema.
 * @param {string} sql
 * @returns {string[]}
 */
function splitSqlStatements(sql) {
  const statements = [];
  let current = '';
  let depth = 0;

  for (const rawLine of sql.split('\n')) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('--')) continue;

    current += (current ? '\n' : '') + rawLine;

    if (/\bBEGIN\b/i.test(trimmed)) depth++;
    if (/\bEND\s*;?\s*$/i.test(trimmed)) depth = Math.max(0, depth - 1);

    if (depth === 0 && trimmed.endsWith(';')) {
      statements.push(current.trim());
      current = '';
    }
  }
  if (current.trim()) statements.push(current.trim());
  return statements;
}

let schemaReadyPromise = null;

/**
 * Garante que o schema foi aplicado. Memoizado: só executa de verdade uma vez
 * por instância "quente" do processo (importante em ambiente serverless,
 * onde este módulo pode ser reutilizado entre requisições).
 */
function ensureSchema() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const db = getClient();

      // PRAGMAs de configuração de conexão (journal_mode, busy_timeout,
      // foreign_keys) só podem ser setados via SQL num arquivo local — num
      // banco remoto no Turso, enviar qualquer uma dessas instruções por
      // HTTP é rejeitado com "SQL_PARSE_ERROR: SQL not allowed statement"
      // (o Turso gerencia esses parâmetros do lado dele). Por isso só
      // rodam quando NÃO é remoto.
      if (!isRemote) {
        await db.execute('PRAGMA journal_mode = WAL');
        await db.execute('PRAGMA busy_timeout = 5000');
        await db.execute('PRAGMA foreign_keys = ON');
      }

      const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
      let statements = splitSqlStatements(schema);

      // Um banco remoto no Turso não aceita PRAGMAs de journal/locking via
      // SQL explícito (ele gerencia isso do lado dele) — o driver rejeita
      // com "SQL_PARSE_ERROR: SQL not allowed statement". Essas instruções
      // só fazem sentido para um arquivo local, então são filtradas aqui.
      if (isRemote) {
        statements = statements.filter((s) => !/^PRAGMA\s/i.test(s.trim()));
      }

      await db.batch(statements, 'write');

      console.log(`[DB] Schema aplicado (${isRemote ? 'Turso remoto' : 'arquivo local'}).`);
    })();
  }
  return schemaReadyPromise;
}

function closeDatabase() {
  if (client) {
    client.close();
    client = null;
    schemaReadyPromise = null;
  }
}

module.exports = { getClient, ensureSchema, closeDatabase };
