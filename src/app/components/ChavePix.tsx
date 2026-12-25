import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { PIX_CHAVE, PIX_EXIBICAO } from "../lib/contato";
import { btnOutline } from "../estilos";

/**
 * Chave Pix com botão de copiar.
 *
 * Chave que precisa ser digitada à mão é chave que perde doação: quem está no
 * celular erra um dígito e desiste. A chave fica visível de qualquer forma —
 * se a área de transferência não estiver disponível (navegador antigo, página
 * sem HTTPS), dá para copiar na mão.
 */
export function ChavePix() {
  const [copiado, setCopiado] = useState(false);
  const [falhou, setFalhou] = useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(PIX_CHAVE);
      setCopiado(true);
      setFalhou(false);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setFalhou(true);
    }
  };

  return (
    <div className="border border-border bg-background p-5 sm:p-6">
      <p className="text-[13px] text-muted-foreground mb-2">Chave Pix (telefone)</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <p className="font-display text-[1.35rem] sm:text-[1.6rem] select-all">{PIX_EXIBICAO}</p>
        <button
          onClick={copiar}
          className={`${btnOutline} py-2 px-4 text-[13px]`}
          aria-label="Copiar a chave Pix"
        >
          {copiado ? <><Check className="w-3.5 h-3.5" /> Copiado</> : <><Copy className="w-3.5 h-3.5" /> Copiar chave</>}
        </button>
      </div>
      {falhou && (
        <p className="text-[13px] text-muted-foreground mt-3">
          Seu navegador não deixou copiar automaticamente — selecione o número acima e copie.
        </p>
      )}
    </div>
  );
}
