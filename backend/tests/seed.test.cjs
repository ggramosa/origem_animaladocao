const seed = require('../utils/seedData.cjs');
const { getClient, ensureSchema, closeDatabase } = require('../config/database.cjs');

const { senhaInicialDoAdmin } = seed;

describe('Senha inicial do admin', () => {
  test('em desenvolvimento, usa a senha do README', () => {
    expect(senhaInicialDoAdmin({ NODE_ENV: 'development' })).toBe('origem2026');
  });

  test.each([
    ['sem a variável', { NODE_ENV: 'production' }],
    ['só com espaços', { NODE_ENV: 'production', SEED_ADMIN_PASSWORD: '   ' }],
    ['com a senha pública', { NODE_ENV: 'production', SEED_ADMIN_PASSWORD: 'origem2026' }],
    ['num banco remoto, mesmo sem NODE_ENV', { TURSO_DATABASE_URL: 'libsql://exemplo.turso.io' }],
  ])('em produção, recusa %s', (_caso, env) => {
    expect(() => senhaInicialDoAdmin(env)).toThrow('SEED_ADMIN_PASSWORD');
  });

  test('em produção, aceita uma senha própria', () => {
    const env = { NODE_ENV: 'production', SEED_ADMIN_PASSWORD: 'senha-de-teste' };
    expect(senhaInicialDoAdmin(env)).toBe('senha-de-teste');
  });
});

describe('Seed em produção sem senha', () => {
  const original = { ...process.env };

  afterEach(() => {
    process.env = { ...original };
    closeDatabase();
  });

  test('para com erro e não cria nenhum usuário', async () => {
    process.env.NODE_ENV = 'production';
    delete process.env.SEED_ADMIN_PASSWORD;
    delete process.env.TURSO_DATABASE_URL;

    await expect(seed()).rejects.toThrow('SEED_ADMIN_PASSWORD');

    await ensureSchema();
    const { rows } = await getClient().execute('SELECT COUNT(*) AS total FROM users');
    expect(Number(rows[0].total)).toBe(0);
  });
});
