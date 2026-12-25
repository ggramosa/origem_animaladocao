export type Coat = "Curta" | "Média" | "Longa";
export type Color = "Preto" | "Branco" | "Cinza" | "Laranja" | "Tigrado" | "Bicolor" | "Tricolor";

export interface CatProfile {
  id: string;
  name: string;
  breed: string;
  age: string;
  ageMonths: number;
  coat: Coat;
  color: Color;
  castrated: boolean;
  fivFelvTested: boolean;
  gender: "Macho" | "Fêmea";
  description: string;
  photos: string[];
  responsibleName: string;
  whatsapp: string;
  available: boolean;
}

export const COAT_LABEL: Record<Coat, string> = {
  Curta: "Pelo curto",
  Média: "Pelo médio",
  Longa: "Pelo longo",
};

/** Cores usadas no filtro. A pelagem continua na ficha e no cadastro, mas não
 *  filtra nada: quase todo gato que passa pela ONG é de pelo curto. */
export const COLORS: Color[] = ["Preto", "Branco", "Cinza", "Laranja", "Tigrado", "Bicolor", "Tricolor"];
