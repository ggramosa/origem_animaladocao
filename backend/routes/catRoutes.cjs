const express = require('express');
const router = express.Router();
const catController = require('../controllers/catController.cjs');
const authMiddleware = require('../middlewares/authMiddleware.cjs');
const { catValidator } = require('../middlewares/validators.cjs');

/**
 * Rotas de Gatos
 *
 * GET    /api/cats         — Listar gatos (público, com filtros)
 * GET    /api/cats/stats   — Estatísticas admin (protegido)
 * GET    /api/cats/:id     — Detalhe de um gato (público)
 * POST   /api/cats         — Cadastrar gato (protegido)
 * PUT    /api/cats/:id     — Editar gato (protegido)
 * DELETE /api/cats/:id     — Remover gato (protegido)
 */

// Rotas públicas
router.get('/', catController.getAll);

// IMPORTANTE: /stats DEVE vir antes de /:id para não ser capturado como parâmetro
router.get('/stats', authMiddleware, catController.getStats);

router.get('/:id', catController.getById);

// Rotas protegidas (admin)
router.post('/', authMiddleware, catValidator, catController.create);
router.put('/:id', authMiddleware, catValidator, catController.update);
router.delete('/:id', authMiddleware, catController.remove);

module.exports = router;
