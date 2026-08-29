/**
 * Monta o link de conversa do WhatsApp para um número vindo do banco.
 *
 * O wa.me só aceita dígitos e precisa do código do país — "61 98583-2237"
 * abre uma página de erro. Como os gatos cadastrados antes da normalização
 * no backend seguem gravados com a formatação original, a limpeza também
 * acontece aqui, na hora de montar o link.
 */
export function toWhatsappNumber(raw: string): string {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits) return "";

  // Já veio com código do país: um número brasileiro completo tem 12 dígitos
  // (55 + DDD + 8, fixo) ou 13 (55 + DDD + 9, celular). O limite de 12
  // distingue esse caso de um celular do DDD 55 (Santa Maria/RS) digitado sem
  // o código do país, que tem 11 dígitos e também começa com "55".
  if (digits.startsWith("55") && digits.length >= 12) return digits;

  // Número nacional com DDD: 10 dígitos (fixo) ou 11 (celular).
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;

  return digits;
}

export function buildWhatsappUrl(raw: string, message: string): string {
  return `https://wa.me/${toWhatsappNumber(raw)}?text=${encodeURIComponent(message)}`;
}
