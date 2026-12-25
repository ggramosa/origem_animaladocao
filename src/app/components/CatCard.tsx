import { ArrowRight } from "lucide-react";
import type { CatProfile } from "../lib/gatos";
import { chip } from "../estilos";

export function CatCard({ cat, onClick }: { cat: CatProfile; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group text-left">
      <div className="relative overflow-hidden bg-secondary border border-border">
        <img
          src={cat.photos[0]}
          alt={cat.name}
          className="w-full aspect-[4/5] object-cover saturate-[0.85] group-hover:saturate-100 group-hover:scale-[1.03] transition-all duration-700"
        />
        <span className="absolute top-3 left-3 px-2 py-1 bg-background/90 text-[13px]">
          {cat.color}
        </span>
      </div>

      <div className="pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-[17px] leading-none">{cat.name}</h3>
          <span className="text-[13px] text-muted-foreground">
            {cat.gender}
          </span>
        </div>
        <p className="text-[13px] text-muted-foreground mt-2">
          {cat.breed} · {cat.age}
        </p>
        <p className="text-[13.5px] leading-[1.7] text-muted-foreground mt-3 line-clamp-2">
          {cat.description}
        </p>

        <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
          <span className="flex gap-1.5">
            {cat.castrated && <span className={chip}>Castrado</span>}
            {cat.fivFelvTested && <span className={chip}>FIV/FeLV</span>}
          </span>
          <span className="flex items-center gap-1.5 text-[13px] group-hover:text-foreground text-muted-foreground transition-colors">
            Perfil <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </div>
    </button>
  );
}
