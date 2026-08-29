/**
 * Marca da Origem Animal.
 *
 * O símbolo é o logotipo oficial da ONG — um gato adulto formando a gota,
 * com um gato filhote sentado dentro — vetorizado a partir do material da
 * organização e servido de `public/origem-mark.svg`. É um arquivo estático
 * (fica em cache no navegador e serve também de favicon), então o desenho
 * mantém os dois cinzas da marca em vez de herdar a cor do texto: os vazados
 * brancos do original são transparentes aqui, e assumem a cor do fundo
 * em que a marca é colocada.
 *
 * A proporção do arquivo é 113x123 — passe só a largura no `className`
 * (ex.: "w-8"); a altura acompanha sozinha.
 */
export function OrigemMark({ className = "w-8" }: { className?: string }) {
  return (
    <img
      src="/origem-mark.svg"
      alt=""
      aria-hidden="true"
      className={className}
      style={{ height: "auto" }}
    />
  );
}

/**
 * Assinatura completa: símbolo + nome, no mesmo contraste de pesos do
 * logotipo original (ORIGEM em peso semibold, ANIMAL em peso leve).
 */
export function OrigemLogo({
  markClass = "w-7",
  textClass = "text-[13px]",
}: {
  markClass?: string;
  textClass?: string;
}) {
  return (
    <span className="flex items-center gap-2.5">
      <OrigemMark className={markClass} />
      <span className={`font-brand ${textClass} uppercase tracking-[0.05em] leading-none whitespace-nowrap`}>
        <span className="font-semibold">Origem</span>{" "}
        <span className="font-light">Animal</span>
      </span>
    </span>
  );
}
