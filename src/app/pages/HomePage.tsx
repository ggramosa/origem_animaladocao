import { Cat as CatIcon, PawPrint, MessageCircle, ArrowRight, Check } from "lucide-react";
import type { Page } from "../lib/rotas";
import { btnSolid, btnOutline } from "../estilos";
import { ChavePix } from "../components/ChavePix";

export function HomePage({ setPage, availableCount }: { setPage: (p: Page) => void; availableCount: number }) {
  return (
    <div>
      {/* Abertura */}
      <section className="border-b border-border">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 md:py-24">
          <div className="grid md:grid-cols-[1.2fr_0.8fr] gap-10 md:gap-16 md:items-end">
            <h1 className="font-display text-[2rem] leading-[1.15] md:text-[3rem] md:leading-[1.1] max-w-[16ch]">
              Gatos para adoção em Brasília
            </h1>

            <p className="text-[15px] leading-[1.75] text-muted-foreground md:pb-2">
              A Origem Animal cuida dos gatos até a adoção: castração, vacinas e teste de
              FIV/FeLV. A adoção é gratuita — você conversa com quem cuida do gato hoje,
              visita e decide sem pressa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-10 md:mt-14">
            <button onClick={() => setPage("cats")} className={btnSolid}>
              Ver gatos disponíveis <ArrowRight className="w-4 h-4" />
            </button>
            <a href="#como-adotar" className={btnOutline}>
              Como adotar
            </a>
            {availableCount > 0 && (
              <span className="text-[13px] text-muted-foreground sm:ml-3">
                {availableCount} {availableCount === 1 ? "gato disponível" : "gatos disponíveis"} agora
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Como adotar */}
      <section id="como-adotar" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 md:py-20">
        <h2 className="font-display text-2xl md:text-[1.75rem] mb-10">Como adotar</h2>

        <ol className="grid md:grid-cols-3 gap-8 md:gap-12">
          {[
            {
              icon: CatIcon,
              title: "Escolha um gato",
              desc: "Cada ficha traz idade, pelagem, sexo, se o gato é castrado e o resultado do teste de FIV/FeLV.",
            },
            {
              icon: MessageCircle,
              title: "Converse e visite",
              desc: "O botão da ficha abre o WhatsApp de quem cuida do gato. Marque uma visita antes de decidir.",
            },
            {
              icon: PawPrint,
              title: "Assine o termo",
              desc: "A adoção é gratuita e formalizada num termo de adoção responsável. Depois disso a gente continua em contato.",
            },
          ].map(({ icon: Icon, title, desc }, i) => (
            <li key={title}>
              <div className="flex items-center gap-2.5 mb-3">
                <Icon className="w-[18px] h-[18px] text-accent" strokeWidth={1.6} />
                <h3 className="font-display text-[17px]">
                  {i + 1}. {title}
                </h3>
              </div>
              <p className="text-[14px] leading-[1.7] text-muted-foreground">{desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Requisitos */}
      <section className="border-y border-border bg-card">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 md:py-20 grid md:grid-cols-[0.8fr_1.2fr] gap-10 md:gap-16">
          <div>
            <h2 className="font-display text-2xl md:text-[1.75rem] mb-4">Requisitos</h2>
            <p className="text-[14.5px] leading-[1.8] text-muted-foreground">
              São quatro condições. Se alguma delas não for possível agora, fale com a gente
              mesmo assim — em geral dá para resolver.
            </p>
          </div>

          <ul className="space-y-5">
            {[
              ["Telas nas janelas e na sacada", "Queda de altura é a principal causa de acidente com gato em apartamento. Pedimos foto das telas antes da entrega."],
              ["Castração", "Gato adulto sai castrado. Filhote sai com a castração agendada e paga pela ONG."],
              ["O gato não vive solto na rua", "Gato com acesso livre à rua vive muito menos. É a condição que não abrimos exceção."],
              ["Se não der certo, o gato volta para a ONG", "Nunca para outra casa ou para a rua. Pode acontecer, e a gente resolve junto."],
            ].map(([title, desc]) => (
              <li key={title} className="flex gap-3">
                <Check className="w-4 h-4 mt-1 shrink-0 text-accent" strokeWidth={2} />
                <div>
                  <p className="text-[15px] font-medium mb-1">{title}</p>
                  <p className="text-[13.5px] leading-relaxed text-muted-foreground">{desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Doação */}
      <section id="doar" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 md:py-20">
        <div className="grid md:grid-cols-[0.85fr_1.15fr] gap-10 md:gap-16 md:items-start">
          <div>
            <h2 className="font-display text-2xl md:text-[1.75rem] mb-4">Como doar</h2>
            <p className="text-[14.5px] leading-[1.8] text-muted-foreground">
              A adoção é gratuita. O que sustenta os gatos até encontrarem um lar —
              castração, vacina, teste de FIV/FeLV e consulta quando algum adoece — sai
              de doação. Qualquer valor ajuda, e doação recorrente ajuda mais, porque dá
              para planejar.
            </p>
          </div>

          <ChavePix />
        </div>
      </section>

      {/* Fecho: a página não termina sem um caminho de volta para os gatos. */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 md:py-16">
        <button onClick={() => setPage("cats")} className={btnSolid}>
          Ver gatos disponíveis <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}
