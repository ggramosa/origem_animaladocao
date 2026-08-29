const { getClient } = require('../config/database.cjs');

/**
 * Model de Usuários (Admin)
 * Acessa a tabela `users` (Turso/libSQL — todas as operações são assíncronas).
 */
const User = {
  /**
   * Busca um usuário pelo email.
   * @param {string} email
   * @returns {Promise<object|undefined>}
   */
  async findByEmail(email) {
    const db = getClient();
    const result = await db.execute({
      sql: 'SELECT * FROM users WHERE email = ?',
      args: [email],
    });
    return result.rows[0];
  },

  /**
   * Busca um usuário pelo ID (sem retornar o hash da senha).
   * @param {number} id
   * @returns {Promise<object|undefined>}
   */
  async findById(id) {
    const db = getClient();
    const result = await db.execute({
      sql: 'SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = ?',
      args: [id],
    });
    return result.rows[0];
  },

  /**
   * Cria um novo usuário.
   * @param {{ name: string, email: string, password: string, role?: string }} data
   * @returns {Promise<object>} Usuário criado (sem o hash da senha)
   */
  async create({ name, email, password, role = 'admin' }) {
    const db = getClient();
    const result = await db.execute({
      sql: 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      args: [name, email, password, role],
    });

    return {
      id: Number(result.lastInsertRowid),
      name,
      email,
      role,
    };
  },

  /**
   * Atualiza o hash da senha de um usuário.
   * @param {number} id
   * @param {string} hashedPassword Hash bcrypt já gerado (nunca a senha crua).
   * @returns {Promise<boolean>} true se alguma linha foi alterada
   */
  async updatePassword(id, hashedPassword) {
    const db = getClient();
    const result = await db.execute({
      sql: 'UPDATE users SET password = ? WHERE id = ?',
      args: [hashedPassword, id],
    });
    return result.rowsAffected > 0;
  },
};

module.exports = User;
