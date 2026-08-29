/**
 * Middleware global de tratamento de erros.
 * Captura erros lançados em qualquer rota/middleware.
 */
function errorHandler(err, req, res, _next) {
  // Log do erro
  console.error(`[Error] ${err.message}`);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  const statusCode = err.status || err.statusCode || 500;

  const response = {
    error: err.message || 'Erro interno do servidor.',
  };

  // Incluir stack trace apenas em desenvolvimento
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

module.exports = errorHandler;
