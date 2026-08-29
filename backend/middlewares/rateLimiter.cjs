const rateLimit = require('express-rate-limit');

/**
 * Limita tentativas de login para dificultar ataques de força bruta.
 * 10 tentativas a cada 15 minutos, por IP.
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitas tentativas de login. Tente novamente em alguns minutos.' },
});

module.exports = { loginLimiter };
