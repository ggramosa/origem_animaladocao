import { MessageCircle } from "lucide-react";
import { buildWhatsappUrl } from "../lib/whatsapp";
import { ONG_WHATSAPP } from "../lib/contato";
import type { Page } from "../lib/rotas";
import { kicker } from "../estilos";
import { OrigemLogo } from "./brand/OrigemMark";

export function Footer({ setPage }: { setPage: (p: Page) => void }) {
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid md:grid-cols-3 gap-10">
        <div>
          <OrigemLogo markClass="w-8" textClass="text-[13px]" />
          <p className="text-[13.5px] leading-[1.8] text-muted-foreground mt-5 max-w-[34ch]">
            Adoção responsável de gatos. Organização sem fins lucrativos mantida por
            lares temporários e doações.
          </p>
        </div>

        <div>
          <p className={kicker}>Contato</p>
          <ul className="mt-5 space-y-2.5 text-[13.5px] text-muted-foreground">
            <li>
              <a
                href={buildWhatsappUrl(ONG_WHATSAPP, "Olá! Gostaria de falar com a Origem Animal.")}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp da ONG
              </a>
            </li>
            <li>origemprotecao@outlook.com</li>
            <li>Brasília · Distrito Federal</li>
          </ul>
        </div>

        <div className="md:text-right">
          <p className={kicker}>Site</p>
          <ul className="mt-5 space-y-2.5 text-[13.5px] text-muted-foreground">
            <li>
              <button onClick={() => setPage("cats")} className="hover:text-foreground transition-colors">
                Gatos para adoção
              </button>
            </li>
            <li>
              {/* Doar precisa estar a um clique de qualquer página, não só da
                  home: volta para o início e desce até a seção da chave. */}
              <button
                onClick={() => {
                  setPage("home");
                  setTimeout(
                    () => document.getElementById("doar")?.scrollIntoView({ behavior: "smooth" }),
                    250
                  );
                }}
                className="hover:text-foreground transition-colors"
              >
                Como doar
              </button>
            </li>
            <li>
              <button onClick={() => setPage("login")} className="hover:text-foreground transition-colors">
                Área administrativa
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-muted-foreground">
            © {new Date().getFullYear()} Origem Animal
          </p>
          <p className="text-[13px] text-muted-foreground">
            Organização sem fins lucrativos · Brasília/DF
          </p>
        </div>
      </div>
    </footer>
  );
}
