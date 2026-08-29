const request = require('supertest');
const app = require('../app.cjs');

const ADMIN_EMAIL = 'admin@origemanimal.org';
const ADMIN_PASSWORD = 'origem2026';

async function getToken() {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  return res.body.token;
}

const validCatPayload = {
  name: 'Nina',
  breed: 'SRD (Vira-lata)',
  age: '1 ano',
  ageMonths: 12,
  coat: 'Curta',
  color: 'Tigrado',
  castrated: true,
  fivFelvTested: true,
  gender: 'Fêmea',
  description: 'Gatinha de teste usada na suíte automatizada.',
  photos: ['https://example.com/nina.jpg'],
  responsibleName: 'Teste',
  whatsapp: '5561999999999',
  available: true,
};

describe('Gatos', () => {
  test('GET /api/cats lista os gatos do seed (só disponíveis, por padrão)', async () => {
    const res = await request(app).get('/api/cats');
    expect(res.status).toBe(200);
    expect(res.body.cats.length).toBeGreaterThan(0);
    expect(res.body.cats.every((c) => c.available)).toBe(true);
  });

  test('GET /api/cats?available=all inclui gatos indisponíveis (uso do painel admin)', async () => {
    const token = await getToken();

    const created = await request(app)
      .post('/api/cats')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...validCatPayload, name: 'Indisponivel-Teste', available: false });
    expect(created.status).toBe(201);

    const soDisponiveis = await request(app).get('/api/cats');
    expect(soDisponiveis.body.cats.some((c) => c.name === 'Indisponivel-Teste')).toBe(false);

    const todos = await request(app).get('/api/cats?available=all');
    expect(todos.body.cats.some((c) => c.name === 'Indisponivel-Teste')).toBe(true);
  });

  test('GET /api/cats?color=Laranja filtra pela coloração', async () => {
    const res = await request(app).get('/api/cats?color=Laranja');
    expect(res.status).toBe(200);
    expect(res.body.cats.length).toBeGreaterThan(0);
    expect(res.body.cats.every((c) => c.color === 'Laranja')).toBe(true);
  });

  test('POST /api/cats sem token retorna 401', async () => {
    const res = await request(app).post('/api/cats').send(validCatPayload);
    expect(res.status).toBe(401);
  });

  test('POST /api/cats com dados inválidos retorna 400 com lista de erros', async () => {
    const token = await getToken();
    const res = await request(app)
      .post('/api/cats')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: '', photos: [] });

    expect(res.status).toBe(400);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('POST /api/cats rejeita coloração fora das opções válidas', async () => {
    const token = await getToken();
    const res = await request(app)
      .post('/api/cats')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...validCatPayload, color: 'Roxo' });

    expect(res.status).toBe(400);
    expect(res.body.errors.some((e) => e.path === 'color')).toBe(true);
  });

  test('fluxo completo: criar, editar e remover um gato', async () => {
    const token = await getToken();

    const create = await request(app)
      .post('/api/cats')
      .set('Authorization', `Bearer ${token}`)
      .send(validCatPayload);
    expect(create.status).toBe(201);
    const catId = create.body.cat.id;
    expect(create.body.cat.photos).toEqual(validCatPayload.photos);
    expect(create.body.cat.fivFelvTested).toBe(true);

    const update = await request(app)
      .put(`/api/cats/${catId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ ...validCatPayload, name: 'Nina Editada', color: 'Preto' });
    expect(update.status).toBe(200);
    expect(update.body.cat.name).toBe('Nina Editada');
    expect(update.body.cat.color).toBe('Preto');

    const remove = await request(app)
      .delete(`/api/cats/${catId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(remove.status).toBe(200);

    const getDeleted = await request(app).get(`/api/cats/${catId}`);
    expect(getDeleted.status).toBe(404);
  });

  test('GET /api/cats/stats sem token retorna 401', async () => {
    const res = await request(app).get('/api/cats/stats');
    expect(res.status).toBe(401);
  });

  test('GET /api/cats/stats com token retorna contadores', async () => {
    const token = await getToken();
    const res = await request(app)
      .get('/api/cats/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.stats).toEqual(
      expect.objectContaining({
        total: expect.any(Number),
        available: expect.any(Number),
        castrated: expect.any(Number),
        tested: expect.any(Number),
      })
    );
  });
});
