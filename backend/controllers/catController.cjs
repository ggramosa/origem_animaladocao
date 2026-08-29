const { validationResult } = require('express-validator');
const Cat = require('../models/Cat.cjs');

/**
 * Controller de Gatos
 * Gerencia CRUD e listagem pública.
 */
const catController = {
  /**
   * GET /api/cats
   * Lista gatos com filtros opcionais (público).
   * Query params: color, gender, available
   */
  async getAll(req, res, next) {
    try {
      const { color, gender, available } = req.query;

      const filters = {};

      if (color) filters.color = color;
      if (gender) filters.gender = gender;

      if (available === 'true') {
        filters.available = true;
      } else if (available === 'false') {
        filters.available = false;
      } else if (available === 'all') {
        // Usado pelo painel admin para listar disponíveis e indisponíveis
        filters.available = 'all';
      }
      // Se available não for especificado, o Model retorna apenas disponíveis

      const cats = await Cat.findAll(filters);

      res.status(200).json({
        cats,
        count: cats.length,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/cats/:id
   * Retorna detalhes de um gato (público).
   */
  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const cat = await Cat.findById(id);

      if (!cat) {
        return res.status(404).json({
          error: 'Gato não encontrado.',
        });
      }

      res.status(200).json({ cat });
    } catch (error) {
      next(error);
    }
  },

  /**
   * POST /api/cats
   * Cadastra um novo gato (protegido — admin).
   */
  async create(req, res, next) {
    try {
      // Validação de entrada
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        name, breed, age, ageMonths, coat, color,
        castrated, fivFelvTested, gender, description, photos,
        responsibleName, whatsapp, available,
      } = req.body;

      const cat = await Cat.create({
        name, breed, age, ageMonths, coat, color,
        castrated, fivFelvTested, gender, description, photos,
        responsibleName, whatsapp, available,
      });

      res.status(201).json({
        cat,
        message: 'Gato cadastrado com sucesso!',
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PUT /api/cats/:id
   * Atualiza um gato existente (protegido — admin).
   */
  async update(req, res, next) {
    try {
      // Validação de entrada
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;

      // Verificar se existe
      const existing = await Cat.findById(id);
      if (!existing) {
        return res.status(404).json({
          error: 'Gato não encontrado.',
        });
      }

      const {
        name, breed, age, ageMonths, coat, color,
        castrated, fivFelvTested, gender, description, photos,
        responsibleName, whatsapp, available,
      } = req.body;

      const cat = await Cat.update(id, {
        name, breed, age, ageMonths, coat, color,
        castrated, fivFelvTested, gender, description, photos,
        responsibleName, whatsapp, available,
      });

      res.status(200).json({
        cat,
        message: 'Gato atualizado com sucesso!',
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/cats/:id
   * Remove um gato (protegido — admin).
   */
  async remove(req, res, next) {
    try {
      const { id } = req.params;

      // Verificar se existe
      const existing = await Cat.findById(id);
      if (!existing) {
        return res.status(404).json({
          error: 'Gato não encontrado.',
        });
      }

      await Cat.delete(id);

      res.status(200).json({
        message: 'Gato removido com sucesso!',
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/cats/stats
   * Estatísticas do painel admin (protegido).
   */
  async getStats(req, res, next) {
    try {
      const stats = await Cat.getStats();
      res.status(200).json({ stats });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = catController;
