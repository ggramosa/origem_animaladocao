const request = require('supertest');
const app = require('../app.cjs');

const ADMIN_EMAIL = 'admin@origemanimal.org';
const ADMIN_PASSWORD = 'origem2026';

describe('Autenticação', () => {
  test('login com credenciais corretas retorna token e dados do usuário', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user).toMatchObject({ email: ADMIN_EMAIL, role: 'admin' });
    expect(res.body.user.password).toBeUndefined();
  });

  test('login com senha errada retorna 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: 'senha-errada' });

    expect(res.status).toBe(401);
  });

  test('login com e-mail em formato inválido retorna 400 de validação', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nao-e-um-email', password: ADMIN_PASSWORD });

    expect(res.status).toBe(400);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  test('GET /api/auth/me sem token retorna 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('GET /api/auth/me com token inválido retorna 401', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer token-invalido');
    expect(res.status).toBe(401);
  });

  test('PUT /api/auth/password sem token retorna 401', async () => {
    const res = await request(app)
      .put('/api/auth/password')
      .send({ currentPassword: ADMIN_PASSWORD, newPassword: 'outrasenha123' });

    expect(res.status).toBe(401);
  });

  test('PUT /api/auth/password com senha atual errada retorna 401', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

    const res = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${login.body.token}`)
      .send({ currentPassword: 'nao-e-a-senha', newPassword: 'outrasenha123' });

    expect(res.status).toBe(401);
  });

  test('PUT /api/auth/password recusa senha nova com menos de 8 caracteres', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

    const res = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${login.body.token}`)
      .send({ currentPassword: ADMIN_PASSWORD, newPassword: 'curta' });

    expect(res.status).toBe(400);
    expect(res.body.errors.some((e) => e.path === 'newPassword')).toBe(true);
  });

  test('troca de senha: a nova passa a valer e a antiga para de funcionar', async () => {
    const NOVA = 'senha-nova-do-teste';

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

    const troca = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${login.body.token}`)
      .send({ currentPassword: ADMIN_PASSWORD, newPassword: NOVA });
    expect(troca.status).toBe(200);

    const comAntiga = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    expect(comAntiga.status).toBe(401);

    const comNova = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: NOVA });
    expect(comNova.status).toBe(200);

    // Devolve a senha original para não afetar os outros testes do arquivo.
    await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${comNova.body.token}`)
      .send({ currentPassword: NOVA, newPassword: ADMIN_PASSWORD });
  });

  test('GET /api/auth/me com token válido retorna o usuário logado', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(ADMIN_EMAIL);
  });
});
