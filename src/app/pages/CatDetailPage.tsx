import { useState } from "react";
import { PawPrint, MessageCircle, ChevronLeft } from "lucide-react";
import { type CatProfile, COAT_LABEL } from "../lib/gatos";
import { buildWhatsappUrl } from "../lib/whatsapp";
import { btnSolid } from "../estilos";

export function CatDetailPage({ cat, onBack }: { cat: CatProfile; onBack: () => void }) {
  const [currentPhoto, setCurrentPhoto] = useState(0);

  const whatsappUrl = buildWhatsappUrl(
    cat.whatsapp,
    `Olá! Vi o perfil do(a) ${cat.name} no site da Origem Animal e gostaria de saber mais sobre a adoção.`
  );

  const facts: [string, string][] = [
    ["Idade", cat.age],
    ["Coloração", cat.color],
    ["Pelagem", COAT_LABEL[cat.coat]],
    ["Sexo", cat.gender],
    ["Raça", cat.breed],
    ["Castrado", cat.castrated ? "Sim" : "Castração agendada"],
    ["Teste FIV/FeLV", cat.fivFelvTested ? "Feito — negativo" : "A realizar"],
  ];

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 md:py-14">
      <button
        onClick={onBack}
        className="group flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground transition-colors mb-10"
      >
        <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
        Voltar para a lista
      </button>

      <div className="grid md:grid-cols-[1.15fr_0.85fr] gap-10 md:gap-16">
        {/* Fotos */}
        <div>
          <div className="border border-border p-2 bg-card">
            <img
              src={cat.photos[currentPhoto]}
              alt={`${cat.name} — foto ${currentPhoto + 1}`}
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
          {cat.photos.length > 1 && (
            <div className="flex gap-2 mt-3">
              {cat.photos.map((photo, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPhoto(i)}
                  className={`w-20 h-20 overflow-hidden border transition-opacity ${
                    i === currentPhoto ? "border-foreground" : "border-border opacity-55 hover:opacity-100"
                  }`}
                >
                  <img src={photo} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Ficha */}
        <div>
          <h1 className="font-display text-[2rem] md:text-[2.5rem] leading-tight mb-7">{cat.name}</h1>

          <dl className="border-t border-border">
            {facts.map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-6 py-3 border-b border-border">
                <dt className="text-[13px] text-muted-foreground">{label}</dt>
                <dd className="text-[14px] text-right">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-9">
            <h2 className="font-display text-[15px] mb-3">Sobre {cat.name}</h2>
            <p className="text-[14.5px] leading-[1.85] text-foreground/80">{cat.description}</p>
          </div>

          <div className="mt-9 pt-5 border-t border-border flex items-center gap-3">
            <PawPrint className="w-4 h-4 text-accent" strokeWidth={1.5} />
            <div>
              <p className="text-[13px] text-muted-foreground">
                Lar temporário
              </p>
              <p className="text-[14px] mt-0.5">{cat.responsibleName}</p>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btnSolid} w-full mt-7`}
          >
            <MessageCircle className="w-4 h-4" /> Conversar sobre {cat.name}
          </a>
          <p className="text-[12px] text-center text-muted-foreground mt-3 leading-relaxed">
            O link abre o WhatsApp de quem cuida do {cat.gender === "Fêmea" ? "gata" : "gato"} hoje.
          </p>
        </div>
      </div>
    </div>
  );
}
