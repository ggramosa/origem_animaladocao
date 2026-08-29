const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

/**
 * Gera um hash seguro da senha.
 * @param {string} plainPassword
 * @returns {string} hash bcrypt
 */
function hashPassword(plainPassword) {
  return bcrypt.hashSync(plainPassword, SALT_ROUNDS);
}

/**
 * Compara uma senha em texto plano com o hash armazenado.
 * @param {string} plainPassword
 * @param {string} hashedPassword
 * @returns {boolean}
 */
function comparePassword(plainPassword, hashedPassword) {
  return bcrypt.compareSync(plainPassword, hashedPassword);
}

module.exports = { hashPassword, comparePassword };
