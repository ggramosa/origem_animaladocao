// Vocabulário visual: rótulo discreto, botão de tinta, botão de contorno e
// etiqueta de contorno. Títulos em Montserrat (a fonte do logotipo da ONG),
// texto em Inter. Sem sombra colorida, sem cápsula, sem rótulo em caixa alta —
// o desenho é feito de fios de 1px e retângulos.
export const kicker = "text-[13px] font-medium text-muted-foreground";
export const btnSolid =
  "inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground text-[14px] font-medium hover:bg-accent transition-colors";
export const btnOutline =
  "inline-flex items-center justify-center gap-2 px-6 py-3 border border-foreground/25 text-foreground text-[14px] font-medium hover:border-foreground/70 transition-colors";
export const chip =
  "inline-flex items-center gap-1.5 px-2.5 py-1 border border-foreground/20 text-[13px] text-muted-foreground";

// Campos dos formulários do painel e do login
export const inputCls =
  "w-full px-3 py-2 bg-background border border-border focus:border-foreground/60 outline-none transition-colors text-[13.5px] placeholder:text-muted-foreground/70";
export const labelCls =
  "block text-[13px] text-muted-foreground mb-1.5";
