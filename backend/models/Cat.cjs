const { getClient } = require('../config/database.cjs');

/**
 * Converte uma row do banco para o formato camelCase da API.
 * @param {object} row - Registro do banco de dados
 * @param {string[]} photos - Array de URLs de fotos
 * @returns {object}
 */
function formatCat(row, photos = []) {
  return {
    id: String(row.id),
    name: row.name,
    breed: row.breed,
    age: row.age,
    ageMonths: Number(row.age_months),
    coat: row.coat,
    color: row.color,
    castrated: Boolean(row.castrated),
    fivFelvTested: Boolean(row.fiv_felv_tested),
    gender: row.gender,
    description: row.description,
    photos,
    responsibleName: row.responsible_name,
    whatsapp: row.whatsapp,
    available: Boolean(row.available),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Model de Gatos
 * Acessa as tabelas `cats` e `cat_photos` (Turso/libSQL — assíncrono).
 */
const Cat = {
  /**
   * Busca todos os gatos com filtros opcionais.
   * @param {{ color?: string, gender?: string, available?: boolean | 'all' }} filters
   * @returns {Promise<object[]>}
   */
  async findAll(filters = {}) {
    const db = getClient();

    const conditions = [];
    const args = [];

    // Filtro de coloração
    if (filters.color && filters.color !== 'Todas') {
      conditions.push('c.color = ?');
      args.push(filters.color);
    }

    // Filtro de sexo
    if (filters.gender && filters.gender !== 'Todos') {
      conditions.push('c.gender = ?');
      args.push(filters.gender);
    }

    // Filtro de disponibilidade (padrão: apenas disponíveis)
    // filters.available === 'all' remove o filtro (usado pelo painel admin)
    if (filters.available === 'all') {
      // sem filtro — retorna disponíveis e indisponíveis
    } else if (filters.available !== undefined) {
      conditions.push('c.available = ?');
      args.push(filters.available ? 1 : 0);
    } else {
      conditions.push('c.available = 1');
    }

    const whereClause = conditions.length > 0
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const catsResult = await db.execute({
      sql: `SELECT * FROM cats c ${whereClause} ORDER BY c.created_at DESC`,
      args,
    });

    const cats = [];
    for (const catRow of catsResult.rows) {
      const photosResult = await db.execute({
        sql: 'SELECT url FROM cat_photos WHERE cat_id = ? ORDER BY display_order ASC',
        args: [catRow.id],
      });
      cats.push(formatCat(catRow, photosResult.rows.map((p) => p.url)));
    }

    return cats;
  },

  /**
   * Busca um gato por ID, incluindo suas fotos.
   * @param {number|string} id
   * @returns {Promise<object|null>}
   */
  async findById(id) {
    const db = getClient();

    const catResult = await db.execute({
      sql: 'SELECT * FROM cats WHERE id = ?',
      args: [Number(id)],
    });
    const catRow = catResult.rows[0];
    if (!catRow) return null;

    const photosResult = await db.execute({
      sql: 'SELECT url FROM cat_photos WHERE cat_id = ? ORDER BY display_order ASC',
      args: [catRow.id],
    });

    return formatCat(catRow, photosResult.rows.map((p) => p.url));
  },

  /**
   * Cria um novo gato com suas fotos.
   *
   * NOTA: não usa `db.transaction()` (transação interativa) de propósito —
   * o `@libsql/client` tem um bug conhecido e bem documentado onde
   * transações interativas falham com "SERVER_ERROR: Server returned HTTP
   * status 400: Received an invalid baton" especificamente em ambientes
   * serverless como a Vercel (cada requisição pode ser servida por uma
   * instância/conexão diferente, quebrando o estado da transação entre as
   * chamadas). Ver https://github.com/tursodatabase/libsql-client-ts/issues/119
   *
   * Em vez disso: um INSERT simples para o gato (pega o `lastInsertRowid`
   * imediatamente), seguido de um único `db.batch()` para todas as fotos —
   * o batch manda todas as instruções numa única requisição HTTP, sem
   * depender de manter estado entre chamadas.
   * @param {object} data
   * @returns {Promise<object>} Gato criado
   */
  async create(data) {
    const db = getClient();

    const result = await db.execute({
      sql: `INSERT INTO cats (name, breed, age, age_months, coat, color, castrated, fiv_felv_tested, gender, description, responsible_name, whatsapp, available)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        data.name,
        data.breed,
        data.age,
        data.ageMonths || 0,
        data.coat,
        data.color,
        data.castrated ? 1 : 0,
        data.fivFelvTested ? 1 : 0,
        data.gender,
        data.description,
        data.responsibleName,
        data.whatsapp,
        data.available !== undefined ? (data.available ? 1 : 0) : 1,
      ],
    });

    const catId = Number(result.lastInsertRowid);

    const photos = (data.photos || []).filter((url) => url && url.trim());
    if (photos.length > 0) {
      await db.batch(
        photos.map((url, i) => ({
          sql: 'INSERT INTO cat_photos (cat_id, url, display_order) VALUES (?, ?, ?)',
          args: [catId, url.trim(), i],
        })),
        'write'
      );
    }

    return this.findById(catId);
  },

  /**
   * Atualiza um gato e suas fotos.
   *
   * Mesma observação do `create()` acima: evita `db.transaction()` por causa
   * do bug conhecido de "invalid baton" em ambientes serverless. O UPDATE
   * roda sozinho, e o DELETE + os novos INSERTs das fotos vão juntos num
   * único `db.batch()` (atômico entre si, numa única requisição HTTP).
   * @param {number|string} id
   * @param {object} data
   * @returns {Promise<object>} Gato atualizado
   */
  async update(id, data) {
    const db = getClient();
    const numericId = Number(id);

    await db.execute({
      sql: `UPDATE cats SET
              name = ?, breed = ?, age = ?, age_months = ?, coat = ?, color = ?,
              castrated = ?, fiv_felv_tested = ?, gender = ?, description = ?,
              responsible_name = ?, whatsapp = ?, available = ?
            WHERE id = ?`,
      args: [
        data.name,
        data.breed,
        data.age,
        data.ageMonths || 0,
        data.coat,
        data.color,
        data.castrated ? 1 : 0,
        data.fivFelvTested ? 1 : 0,
        data.gender,
        data.description,
        data.responsibleName,
        data.whatsapp,
        data.available !== undefined ? (data.available ? 1 : 0) : 1,
        numericId,
      ],
    });

    // Recriar fotos: DELETE + INSERTs num único batch atômico
    const photos = (data.photos || []).filter((url) => url && url.trim());
    const statements = [
      { sql: 'DELETE FROM cat_photos WHERE cat_id = ?', args: [numericId] },
      ...photos.map((url, i) => ({
        sql: 'INSERT INTO cat_photos (cat_id, url, display_order) VALUES (?, ?, ?)',
        args: [numericId, url.trim(), i],
      })),
    ];
    await db.batch(statements, 'write');

    return this.findById(numericId);
  },

  /**
   * Remove um gato e suas fotos (CASCADE).
   * @param {number|string} id
   * @returns {Promise<{ deleted: boolean }>}
   */
  async delete(id) {
    const db = getClient();
    const result = await db.execute({ sql: 'DELETE FROM cats WHERE id = ?', args: [Number(id)] });
    return { deleted: result.rowsAffected > 0 };
  },

  /**
   * Retorna estatísticas para o painel admin.
   * @returns {Promise<{ total: number, available: number, castrated: number, tested: number }>}
   */
  async getStats() {
    const db = getClient();

    const totalResult = await db.execute('SELECT COUNT(*) as count FROM cats');
    const availableResult = await db.execute('SELECT COUNT(*) as count FROM cats WHERE available = 1');
    const castratedResult = await db.execute('SELECT COUNT(*) as count FROM cats WHERE castrated = 1');
    const testedResult = await db.execute('SELECT COUNT(*) as count FROM cats WHERE fiv_felv_tested = 1');

    return {
      total: Number(totalResult.rows[0].count),
      available: Number(availableResult.rows[0].count),
      castrated: Number(castratedResult.rows[0].count),
      tested: Number(testedResult.rows[0].count),
    };
  },
};

module.exports = Cat;
