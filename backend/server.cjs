/**
 * ============================
 * Origem Animal — Backend API
 * ============================
 * Entry point do servidor: carrega a aplicação (app.cjs) e sobe o listener
 * HTTP. Mantido separado de app.cjs para que os testes automatizados possam
 * importar a aplicação sem abrir uma porta de rede.
 */
const { closeDatabase } = require('./config/database.cjs');

let app;
try {
  app = require('./app.cjs');
} catch (error) {
  console.error('[Server] Erro ao carregar a aplicação:', error.message);
  process.exit(1);
}
// Nota: o banco (schema + seed) é inicializado de forma preguiçosa, na
// primeira requisição recebida (ver ensureReady() em app.cjs) — não aqui.

const PORT = process.env.PORT || 3001;

// O backend/.env é gitignored: num checkout novo do repositório ele não
// existe, e sem JWT_SECRET o login falha lá na frente com uma mensagem do
// jsonwebtoken que não diz o que fazer ("secretOrPrivateKey must have a
// value"). O servidor sobe assim mesmo — a parte pública do site funciona
// sem token — mas avisa aqui, onde a pessoa está olhando.
if (!process.env.JWT_SECRET) {
  console.warn('\n[Server] ⚠️  JWT_SECRET não definido — o login do painel vai falhar.');
  console.warn('          Crie o arquivo backend/.env a partir de backend/.env.example:');
  console.warn('          cp backend/.env.example backend/.env');
  console.warn('          e gere um segredo com:');
  console.warn('          node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"');
}

// ============================
// Start Server
// ============================
const server = app.listen(PORT, () => {
  console.log(`\n🐾 Origem Animal API`);
  console.log(`   Servidor rodando em: http://localhost:${PORT}`);
  console.log(`   Ambiente: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Health check: http://localhost:${PORT}/health\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[Server] Encerrando...');
  closeDatabase();
  server.close(() => {
    console.log('[Server] Servidor encerrado.');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  closeDatabase();
  server.close(() => process.exit(0));
});

module.exports = app;
