const { body } = require('express-validator');
const normalizeWhatsapp = require('../utils/normalizeWhatsapp.cjs');

/**
 * Validador de login.
 */
const loginValidator = [
  body('email')
    .isEmail()
    .withMessage('E-mail inválido.')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Senha é obrigatória.'),
];

/**
 * Validador de troca de senha.
 */
const changePasswordValidator = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Informe a senha atual.'),

  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('A nova senha precisa ter pelo menos 8 caracteres.'),
];

/**
 * Validador de cadastro/edição de gato.
 */
const catValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Nome é obrigatório.'),

  body('breed')
    .trim()
    .notEmpty()
    .withMessage('Raça é obrigatória.'),

  body('age')
    .trim()
    .notEmpty()
    .withMessage('Idade é obrigatória.'),

  body('ageMonths')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Idade em meses deve ser um número inteiro positivo.'),

  body('coat')
    .isIn(['Curta', 'Média', 'Longa'])
    .withMessage('Pelagem deve ser Curta, Média ou Longa.'),

  body('color')
    .isIn(['Preto', 'Branco', 'Cinza', 'Laranja', 'Tigrado', 'Bicolor', 'Tricolor'])
    .withMessage('Coloração deve ser Preto, Branco, Cinza, Laranja, Tigrado, Bicolor ou Tricolor.'),

  body('gender')
    .isIn(['Macho', 'Fêmea'])
    .withMessage('Sexo deve ser Macho ou Fêmea.'),

  body('castrated')
    .isBoolean()
    .withMessage('Campo castrado deve ser verdadeiro ou falso.'),

  body('fivFelvTested')
    .optional()
    .isBoolean()
    .withMessage('Campo testado para FIV/FeLV deve ser verdadeiro ou falso.'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Descrição é obrigatória.'),

  body('photos')
    .isArray({ min: 1 })
    .withMessage('Pelo menos uma foto é obrigatória.'),

  body('photos.*')
    .isURL()
    .withMessage('Cada foto deve ser uma URL válida.'),

  body('responsibleName')
    .trim()
    .notEmpty()
    .withMessage('Nome do responsável é obrigatório.'),

  body('whatsapp')
    .trim()
    .notEmpty()
    .withMessage('WhatsApp é obrigatório.')
    // Guarda sempre no formato do wa.me (só dígitos, com código do país),
    // independente de como foi digitado no formulário.
    .customSanitizer(normalizeWhatsapp)
    .isLength({ min: 12, max: 13 })
    .withMessage('WhatsApp inválido. Informe DDD e número, ex.: (61) 98583-2237.'),

  body('available')
    .optional()
    .isBoolean()
    .withMessage('Disponibilidade deve ser verdadeiro ou falso.'),
];

module.exports = { loginValidator, changePasswordValidator, catValidator };
