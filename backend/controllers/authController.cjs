const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User.cjs');
const { hashPassword, comparePassword } = require('../utils/hashPassword.cjs');

const DEFAULT_EXPIRES_IN = '24h';

/**
 * Normaliza o valor de JWT_EXPIRES_IN.
 *
 * O jsonwebtoken aceita um número de segundos ou um timespan ("24h", "7d"),
 * e rejeita qualquer outra coisa na hora de assinar — ou seja, no fim do
 * login, depois de e-mail e senha já terem sido validados. Como essa
 * variável é preenchida à mão no painel da hospedagem, ela chega com aspas
 * ou espaços grudados com frequência, e o resultado é um login que falha
 * com uma mensagem que não tem nada a ver com credenciais. Aqui a gente
 * limpa o valor e, se ainda assim não servir, cai no padrão em vez de
 * derrubar a autenticação por causa de formatação.
 *
 * @param {string | undefined} raw
 * @returns {string | number}
 */
function resolveExpiresIn(raw) {
  const cleaned = String(raw ?? '').trim().replace(/^["']|["']$/g, '').trim();

  if (!cleaned) return DEFAULT_EXPIRES_IN;
  if (/^\d+$/.test(cleaned)) return Number(cleaned);

  const timespan = /^\d+(\.\d+)?\s*(ms|s(ecs?|econds?)?|m(ins?|inutes?)?|h(rs?|ours?)?|d(ays?)?|w(eeks?)?|y(rs?|ears?)?)$/i;
  if (timespan.test(cleaned)) return cleaned;

  console.warn(
    `[Auth] JWT_EXPIRES_IN inválido (${JSON.stringify(raw)}). Usando o padrão ${DEFAULT_EXPIRES_IN}.`
  );
  return DEFAULT_EXPIRES_IN;
}

const EXPIRES_IN = resolveExpiresIn(process.env.JWT_EXPIRES_IN);

/**
 * Controller de Autenticação
 */
const authController = {
  /**
   * POST /api/auth/login
   * Autentica um usuário e retorna um token JWT.
   */
  async login(req, res, next) {
    try {
      // Validação de entrada
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Sem segredo configurado, jwt.sign() falharia no fim do login com
      // "secretOrPrivateKey must have a value" — erro que não ajuda quem
      // está subindo o projeto pela primeira vez. Melhor dizer o que falta.
      if (!process.env.JWT_SECRET) {
        console.error('[Auth] JWT_SECRET não configurado. Crie backend/.env (ver backend/.env.example).');
        return res.status(500).json({
          error: 'Servidor sem JWT_SECRET configurado. Crie o arquivo backend/.env a partir de backend/.env.example.',
        });
      }

      const { email, password } = req.body;

      // Buscar usuário
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          error: 'E-mail ou senha incorretos.',
        });
      }

      // Verificar senha
      const isMatch = comparePassword(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          error: 'E-mail ou senha incorretos.',
        });
      }

      // Gerar JWT
      const payload = {
        id: user.id,
        email: user.email,
        role: user.role,
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: EXPIRES_IN,
      });

      // Resposta de sucesso
      res.status(200).json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PUT /api/auth/password
   * Troca a senha do usuário autenticado.
   *
   * Existe para que a senha do seed (documentada no README, portanto pública)
   * possa ser trocada pelo painel. Sem isso, a única saída seria rodar um
   * UPDATE à mão no banco de produção.
   */
  async changePassword(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { currentPassword, newPassword } = req.body;

      // Busca pelo e-mail do token porque findById() não devolve o hash.
      const user = await User.findByEmail(req.user.email);
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }

      if (!comparePassword(currentPassword, user.password)) {
        return res.status(401).json({ error: 'Senha atual incorreta.' });
      }

      if (comparePassword(newPassword, user.password)) {
        return res.status(400).json({ error: 'A nova senha precisa ser diferente da atual.' });
      }

      await User.updatePassword(user.id, hashPassword(newPassword));

      // O token continua válido: ele carrega id/email/role, não a senha. Quem
      // estiver logado em outro dispositivo segue logado até o token expirar.
      res.status(200).json({ message: 'Senha alterada com sucesso.' });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/auth/me
   * Retorna dados do usuário autenticado.
   */
  async getMe(req, res, next) {
    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          error: 'Usuário não encontrado.',
        });
      }

      res.status(200).json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = authController;
