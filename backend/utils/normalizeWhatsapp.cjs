/**
 * Normaliza um número de WhatsApp para o formato aceito pelos links wa.me:
 * só dígitos, com código do país na frente (ex.: 5561985832237).
 *
 * O formulário do painel aceita o número como a pessoa quiser digitar —
 * "(61) 98583-2237", "61 98583-2237", "+55 61 98583-2237" — mas o wa.me
 * rejeita qualquer coisa que não sejam dígitos, e sem o código do país ele
 * assume o país errado. Guardar já normalizado evita que o link do gato
 * nasça quebrado.
 *
 * @param {string} raw Número como veio do formulário.
 * @returns {string} Apenas dígitos, com o 55 na frente quando aplicável.
 */
function normalizeWhatsapp(raw) {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (!digits) return '';

  // Já veio com código do país: um número brasileiro completo tem 12 dígitos
  // (55 + DDD + 8, fixo) ou 13 (55 + DDD + 9, celular). O limite de 12 é o
  // que distingue esse caso de um celular do DDD 55 (Santa Maria/RS) digitado
  // sem o código do país, que tem 11 dígitos e também começa com "55".
  if (digits.startsWith('55') && digits.length >= 12) return digits;

  // Número nacional com DDD: 10 dígitos (fixo) ou 11 (celular).
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;

  // Fora desses formatos, devolve só os dígitos e deixa a validação seguir
  // seu curso — melhor um número incompleto do que um palpite errado.
  return digits;
}

module.exports = normalizeWhatsapp;
