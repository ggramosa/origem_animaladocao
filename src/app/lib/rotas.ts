/**
 * Endereços do site.
 *
 * A navegação continua sendo por estado (a aplicação é uma página só), mas
 * cada tela passa a ter um endereço de verdade na barra do navegador. Isso
 * existe por um motivo prático: sem URL própria ninguém consegue mandar
 * "olha esse gato" no WhatsApp, e o Google não tem o que indexar.
 *
 * A ficha do gato usa `/gatos/7-amendoa`: o número é o que identifica o
 * registro, e o nome vai junto só para o link ser legível. Se o gato for
 * renomeado, o link antigo continua abrindo — o nome no fim é ignorado.
 */
export type Rota =
  | { page: "home" }
  | { page: "cats" }
  | { page: "cat-detail"; id: string }
  | { page: "login" }
  | { page: "admin" };

export type Page = Rota["page"];

/** "Amêndoa" -> "amendoa" (sem acento, sem espaço). */
export function slug(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function caminhoDaRota(rota: Rota, nome?: string): string {
  switch (rota.page) {
    case "home": return "/";
    case "cats": return "/gatos";
    case "cat-detail": return `/gatos/${rota.id}${nome ? `-${slug(nome)}` : ""}`;
    case "login": return "/entrar";
    case "admin": return "/painel";
  }
}

export function rotaDoCaminho(pathname: string): Rota {
  const partes = pathname.replace(/\/+$/, "").split("/").filter(Boolean);

  if (partes.length === 0) return { page: "home" };
  if (partes[0] === "entrar") return { page: "login" };
  if (partes[0] === "painel") return { page: "admin" };
  if (partes[0] === "gatos") {
    if (partes.length === 1) return { page: "cats" };
    // Aceita "7" e "7-amendoa": o id é o número antes do primeiro hífen.
    const id = partes[1].split("-")[0];
    if (/^\d+$/.test(id)) return { page: "cat-detail", id };
    return { page: "cats" };
  }
  // Endereço desconhecido cai na home em vez de deixar a tela em branco.
  return { page: "home" };
}
