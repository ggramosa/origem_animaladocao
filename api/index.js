/**
 * Ponto de entrada da função serverless na Vercel.
 *
 * Toda requisição para /api/* é direcionada a este arquivo pelo rewrite
 * declarado em vercel.json ("/api/(.*)" -> "/api"). Antes o arquivo se
 * chamava api/[...path].js (rota "catch-all" implícita da Vercel), mas na
 * prática só as rotas de UM segmento chegavam aqui: /api/cats invocava a
 * função, enquanto /api/auth/login voltava um 404 da própria plataforma
 * (x-vercel-error: NOT_FOUND), sem nunca executar o Express. O rewrite
 * explícito resolve isso para qualquer profundidade de caminho.
 *
 * Como o rewrite pode ou não preservar o prefixo /api no req.url que chega
 * ao Express, backend/app.cjs monta cada grupo de rotas nos dois caminhos
 * (ex.: '/auth' e '/api/auth') — isso é proposital, não redundância.
 *
 * Este arquivo usa sintaxe ESM (import/export) de propósito: o package.json
 * da raiz do projeto declara "type": "module", então qualquer arquivo .js
 * sem um package.json próprio marcando CommonJS é interpretado como ESM. O
 * app Express em si (backend/app.cjs) continua em CommonJS — o Node importa
 * módulos CommonJS normalmente a partir de um arquivo ESM, então isso não é
 * um problema. A vantagem de manter este arquivo em ESM em vez de criar um
 * api/package.json com "type": "commonjs" é evitar que a Vercel, ao detectar
 * múltiplos package.json em subpastas, interprete o projeto como um
 * monorepo com vários serviços (ver seção "Deploy na Vercel" do README).
 */
import app from '../backend/app.cjs';

export default function handler(req, res) {
  // Vercel chama isso como middleware — apenas passa a requisição ao app
  return app(req, res);
}
