const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController.cjs');
const authMiddleware = require('../middlewares/authMiddleware.cjs');
const { loginValidator, changePasswordValidator } = require('../middlewares/validators.cjs');
const { loginLimiter } = require('../middlewares/rateLimiter.cjs');

/**
 * Rotas de Autenticação
 *
 * POST /api/auth/login     — Login (retorna JWT)
 * GET  /api/auth/me        — Dados do usuário autenticado
 * PUT  /api/auth/password  — Troca a senha do usuário autenticado
 */

// Login (com rate limit contra força bruta)
router.post('/login', loginLimiter, loginValidator, authController.login);

// Dados do usuário logado (protegido)
router.get('/me', authMiddleware, authController.getMe);

// Troca de senha (protegido)
router.put('/password', authMiddleware, changePasswordValidator, authController.changePassword);

module.exports = router;
