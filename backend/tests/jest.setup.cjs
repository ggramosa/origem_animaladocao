/**
 * Roda antes de qualquer arquivo de teste importar a aplicação.
 * Garante que os testes usem um banco SQLite em memória (isolado e rápido) e
 * não dependam do backend/.env existir (ele é gitignored — um checkout novo
 * do repositório não tem esse arquivo até alguém criá-lo manualmente).
 */
process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-only-for-automated-tests';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
process.env.CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
