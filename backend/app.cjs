/**
 * ============================
 * Origem Animal — Backend API
 * ============================
 * Monta e configura a aplicação Express (middlewares, banco de dados, rotas).
 * Não inicia o servidor HTTP — isso fica em server.cjs (dev local) ou é
 * assumido pela função serverless da Vercel (api/[...path].js) em produção.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Config
const { getClient, ensureSchema } = require('./config/database.cjs');
const seedData = require('./utils/seedData.cjs');

// Routes
const authRoutes = require('./routes/authRoutes.cjs');
const catRoutes = require('./routes/catRoutes.cjs');

// Middlewares
const errorHandler = require('./middlewares/errorHandler.cjs');

const app = express();

// ============================
// Global Middlewares
// ============================
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ============================
// Health Check
// ============================
// Registrado ANTES do middleware de inicialização do banco, de propósito:
// se a conexão com o banco falhar, o health check ainda precisa responder
// (do contrário o próprio diagnóstico fica indisponível junto com a API).
const healthHandler = (req, res) => {
  res.json({
    status: 'ok',
    message: 'Origem Animal API está funcionando!',
    timestamp: new Date().toISOString(),
  });
};
app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// ============================
// Inicialização do banco (assíncrona, memoizada)
// ============================
// Garante schema + seed antes de processar qualquer rota. Memoizado: numa
// função serverless "quente" (mesma instância reaproveitada entre
// requisições), isso só roda de verdade uma vez.
let readyPromise = null;
function ensureReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await ensureSchema();
      const db = getClient();
      const result = await db.execute('SELECT COUNT(*) as count FROM users');
      if (Number(result.rows[0].count) === 0) {
        console.log('[Server] Banco vazio detectado. Executando seed...');
        await seedData();
      }
    })().catch((error) => {
      // Sem isso, uma falha transitória ficaria memoizada como promise
      // rejeitada e derrubaria todas as requisições seguintes desta
      // instância "quente" — zerando, a próxima tenta de novo.
      readyPromise = null;
      throw error;
    });
  }
  return readyPromise;
}

// Folga generosa de propósito: a PRIMEIRA requisição contra um banco vazio
// aplica o schema e roda o seed inteiro (~17 idas e voltas até o Turso, uma
// por gato/lote de fotos). Com o banco numa região distante isso passa
// facilmente de 10s. O limite da função em si está em vercel.json.
const INIT_TIMEOUT_MS = 45000;

app.use((req, res, next) => {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`Timeout (${INIT_TIMEOUT_MS}ms) ao inicializar o banco de dados.`)),
      INIT_TIMEOUT_MS
    );
  });
  Promise.race([ensureReady(), timeoutPromise])
    .then(() => next())
    .catch(next)
    .finally(() => clearTimeout(timer));
});

// ============================
// API Routes
// ============================
// Em desenvolvimento, o proxy do Vite preserva o prefixo, então o Express
// recebe /api/auth/login. Em produção, o rewrite da Vercel (vercel.json)
// pode entregar o caminho com ou sem o /api. Montar nos dois caminhos cobre
// os dois casos — é proposital, não redundância.
app.use('/auth', authRoutes);
app.use('/api/auth', authRoutes);
app.use('/cats', catRoutes);
app.use('/api/cats', catRoutes);

// ============================
// 404 Handler
// ============================
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada.' });
});

// ============================
// Error Handler
// ============================
app.use(errorHandler);

module.exports = app;
