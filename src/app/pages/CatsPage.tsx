import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { type CatProfile, COLORS } from "../lib/gatos";
import { OrigemMark } from "../components/brand/OrigemMark";
import { CatCard } from "../components/CatCard";
import { FilterRow } from "../components/FilterRow";

export function CatsPage({
  cats,
  onSelectCat,
  loading,
  error,
}: {
  cats: CatProfile[];
  onSelectCat: (c: CatProfile) => void;
  loading?: boolean;
  error?: string;
}) {
  const [colorFilter, setColorFilter] = useState("Todas");
  const [genderFilter, setGenderFilter] = useState("Todos");

  const filtered = cats.filter((c) => {
    if (!c.available) return false;
    if (colorFilter !== "Todas" && c.color !== colorFilter) return false;
    if (genderFilter !== "Todos" && c.gender !== genderFilter) return false;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-border">
        <div>
          <h1 className="font-display text-[1.9rem] md:text-[2.4rem] leading-tight">
            Gatos disponíveis
          </h1>
        </div>
        <p className="text-[13px] text-muted-foreground pb-2">
          {loading ? "Carregando…" : `${filtered.length} ${filtered.length === 1 ? "gato" : "gatos"}`}
        </p>
      </div>

      {error && (
        <div className="mt-6 p-4 border border-destructive/30 bg-destructive/5 text-destructive text-[13.5px] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* Filtros — fios, não cápsulas */}
      <div className="py-6 border-b border-border flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-12">
        <FilterRow
          label="Coloração"
          options={["Todas", ...COLORS]}
          value={colorFilter}
          onChange={setColorFilter}
        />
        <FilterRow
          label="Sexo"
          options={["Todos", "Macho", "Fêmea"]}
          value={genderFilter}
          onChange={setGenderFilter}
        />
      </div>

      {loading ? (
        <div className="py-28 text-center">
          <OrigemMark className="w-10 mx-auto opacity-30 animate-pulse" />
          <p className="text-[13px] text-muted-foreground mt-5">
            Carregando gatos…
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-28 text-center">
          <OrigemMark className="w-10 mx-auto opacity-25" />
          <p className="font-display text-lg mt-5 mb-2">Nenhum gato com esses filtros.</p>
          <p className="text-[14px] text-muted-foreground">
            Tente outra combinação de filtros.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14 pt-12">
          {filtered.map((cat) => (
            <CatCard key={cat.id} cat={cat} onClick={() => onSelectCat(cat)} />
          ))}
        </div>
      )}
    </div>
  );
}
