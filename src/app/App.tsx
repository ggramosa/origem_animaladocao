import { useState, useEffect } from "react";
import {
  Cat as CatIcon, PawPrint, MessageCircle, ArrowRight, ChevronLeft,
  Menu, X, LogIn, LogOut, Plus, Edit2, Trash2, Shield, Check, Copy, AlertCircle,
} from "lucide-react";
import { api, ApiError, getToken, clearToken } from "./lib/api";
import { buildWhatsappUrl } from "./lib/whatsapp";
import { Rota, caminhoDaRota, rotaDoCaminho } from "./lib/rotas";
import { OrigemMark, OrigemLogo } from "./components/brand/OrigemMark";

type Page = "home" | "cats" | "cat-detail" | "login" | "admin";
type Coat = "Curta" | "Média" | "Longa";
type Color = "Preto" | "Branco" | "Cinza" | "Laranja" | "Tigrado" | "Bicolor" | "Tricolor";

interface CatProfile {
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

/** Contato geral da ONG (o contato de cada gato vem do cadastro). */
const ONG_WHATSAPP = "5561995061876";

/** Chave Pix da ONG, do tipo telefone.
 *  PIX_CHAVE é o formato que os bancos esperam (E.164, sem espaços);
 *  PIX_EXIBICAO é o mesmo número escrito de um jeito legível na tela. */
const PIX_CHAVE = "+5561995061876";
const PIX_EXIBICAO = "+55 61 99506-1876";

const COAT_LABEL: Record<Coat, string> = {
  Curta: "Pelo curto",
  Média: "Pelo médio",
  Longa: "Pelo longo",
};

/** Cores usadas no filtro. A pelagem continua na ficha e no cadastro, mas não
 *  filtra nada: quase todo gato que passa pela ONG é de pelo curto. */
const COLORS: Color[] = ["Preto", "Branco", "Cinza", "Laranja", "Tigrado", "Bicolor", "Tricolor"];

// ---------------------------------------------------------------------------
// Vocabulário visual: rótulo discreto, botão de tinta, botão de contorno e
// etiqueta de contorno. Títulos em Montserrat (a fonte do logotipo da ONG),
// texto em Inter. Sem sombra colorida, sem cápsula, sem rótulo em caixa alta —
// o desenho é feito de fios de 1px e retângulos.
// ---------------------------------------------------------------------------
const kicker = "text-[13px] font-medium text-muted-foreground";
const btnSolid =
  "inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground text-[14px] font-medium hover:bg-accent transition-colors";
const btnOutline =
  "inline-flex items-center justify-center gap-2 px-6 py-3 border border-foreground/25 text-foreground text-[14px] font-medium hover:border-foreground/70 transition-colors";
const chip =
  "inline-flex items-center gap-1.5 px-2.5 py-1 border border-foreground/20 text-[13px] text-muted-foreground";

/**
 * Chave Pix com botão de copiar.
 *
 * Chave que precisa ser digitada à mão é chave que perde doação: quem está no
 * celular erra um dígito e desiste. A chave fica visível de qualquer forma —
 * se a área de transferência não estiver disponível (navegador antigo, página
 * sem HTTPS), dá para copiar na mão.
 */
function ChavePix() {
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

function Navbar({
  page,
  setPage,
  isAdmin,
  onLogout,
}: {
  page: Page;
  setPage: (p: Page) => void;
  isAdmin: boolean;
  onLogout: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const links: { label: string; p: Page }[] = [
    { label: "Início", p: "home" },
    { label: "Gatos para adoção", p: "cats" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-background/92 backdrop-blur-sm border-b border-border">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 flex items-center justify-between h-[72px]">
        <button onClick={() => setPage("home")} className="hover:opacity-70 transition-opacity">
          <OrigemLogo />
        </button>

        {/* Navegação — desktop */}
        <div className="hidden md:flex items-center gap-9">
          {links.map(({ label, p }) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`text-[13px] pb-1 border-b transition-colors ${
                page === p || (p === "cats" && page === "cat-detail")
                  ? "text-foreground border-foreground"
                  : "text-muted-foreground border-transparent hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
          {isAdmin && (
            <button
              onClick={() => setPage("admin")}
              className={`text-[13px] pb-1 border-b transition-colors ${
                page === "admin"
                  ? "text-foreground border-foreground"
                  : "text-muted-foreground border-transparent hover:text-foreground"
              }`}
            >
              Painel
            </button>
          )}
          {isAdmin ? (
            <button
              onClick={onLogout}
              className="flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sair
            </button>
          ) : (
            <button
              onClick={() => setPage("login")}
              className="flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" /> Admin
            </button>
          )}
        </div>

        {/* Alternador — mobile */}
        <button
          className="md:hidden p-2 -mr-2 text-foreground"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-5 py-3 flex flex-col divide-y divide-border">
          {links.map(({ label, p }) => (
            <button
              key={p}
              onClick={() => { setPage(p); setMobileOpen(false); }}
              className="text-left py-3.5 text-[13px] text-foreground"
            >
              {label}
            </button>
          ))}
          {isAdmin && (
            <button
              onClick={() => { setPage("admin"); setMobileOpen(false); }}
              className="text-left py-3.5 text-[13px] text-foreground"
            >
              Painel
            </button>
          )}
          <button
            onClick={() => { isAdmin ? onLogout() : setPage("login"); setMobileOpen(false); }}
            className="text-left py-3.5 text-[13px] text-muted-foreground"
          >
            {isAdmin ? "Sair" : "Área administrativa"}
          </button>
        </div>
      )}
    </nav>
  );
}

function HomePage({ setPage, availableCount }: { setPage: (p: Page) => void; availableCount: number }) {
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

// ---------------------------------------------------------------------------
// Listagem pública
// ---------------------------------------------------------------------------

function CatCard({ cat, onClick }: { cat: CatProfile; onClick: () => void }) {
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

function FilterRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <span className="text-[13px] text-muted-foreground w-[68px]">
        {label}
      </span>
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`text-[13px] pb-0.5 border-b transition-colors ${
            value === o
              ? "text-foreground border-foreground"
              : "text-muted-foreground border-transparent hover:text-foreground"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function CatsPage({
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

function CatDetailPage({ cat, onBack }: { cat: CatProfile; onBack: () => void }) {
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

function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.login(email, password);
      onLogin();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível entrar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const field =
    "w-full px-4 py-3 bg-background border border-border focus:border-foreground/60 outline-none transition-colors text-[14px] placeholder:text-muted-foreground/70";

  return (
    <div className="min-h-[78vh] flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-10">
          <OrigemMark className="w-12 mx-auto" />
          <h1 className="font-display text-2xl mt-6 mb-2">Área administrativa</h1>
          <p className="text-[13.5px] text-muted-foreground">
            Acesso restrito à equipe da Origem Animal.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="border border-border bg-card p-8">
          {error && (
            <div className="mb-6 p-3 border border-destructive/30 bg-destructive/5 text-destructive text-[13px] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <label className="block text-[13px] text-muted-foreground mb-2">
            E-mail
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@origemanimal.org"
            required
            className={`${field} mb-6`}
          />

          <label className="block text-[13px] text-muted-foreground mb-2">
            Senha
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className={`${field} mb-8`}
          />

          <button type="submit" disabled={loading} className={`${btnSolid} w-full disabled:opacity-60`}>
            <Shield className="w-3.5 h-3.5" /> {loading ? "Entrando…" : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Painel administrativo
// ---------------------------------------------------------------------------

const EMPTY_FORM: Omit<CatProfile, "id"> = {
  name: "",
  breed: "",
  age: "",
  ageMonths: 0,
  coat: "Curta",
  color: "Tigrado",
  castrated: false,
  fivFelvTested: false,
  gender: "Fêmea",
  description: "",
  photos: [""],
  responsibleName: "",
  whatsapp: "",
  available: true,
};

const inputCls =
  "w-full px-3 py-2 bg-background border border-border focus:border-foreground/60 outline-none transition-colors text-[13.5px] placeholder:text-muted-foreground/70";
const labelCls =
  "block text-[13px] text-muted-foreground mb-1.5";

/** Interruptor de fio, no mesmo vocabulário do resto da interface. */
function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 w-full px-3 py-2.5 border border-border hover:border-foreground/40 transition-colors text-left"
    >
      <span
        className={`w-4 h-4 shrink-0 border flex items-center justify-center transition-colors ${
          checked ? "bg-primary border-primary" : "border-foreground/35"
        }`}
      >
        {checked && <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />}
      </span>
      <span className="text-[13px]">{label}</span>
    </button>
  );
}

/** Troca de senha do próprio admin, dentro do painel. */
function PasswordForm({ onDone }: { onDone: (msg: string) => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (next !== confirm) {
      setError("A confirmação não bate com a nova senha.");
      return;
    }

    setSaving(true);
    try {
      const msg = await api.changePassword(current, next);
      setCurrent(""); setNext(""); setConfirm("");
      onDone(msg);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível trocar a senha.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="border border-border bg-card p-5 mb-6">
      <h2 className="font-display text-[17px] mb-1">Trocar senha</h2>
      <p className="text-[13px] text-muted-foreground mb-5">
        A senha inicial está escrita no README do projeto, então é pública. Troque assim
        que a equipe tiver acesso ao painel.
      </p>

      {error && (
        <div className="mb-4 p-3 border border-destructive/30 bg-destructive/5 text-destructive text-[13px] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Senha atual</label>
          <input type="password" required value={current} onChange={(e) => setCurrent(e.target.value)}
            className={inputCls} placeholder="••••••••" autoComplete="current-password" />
        </div>
        <div>
          <label className={labelCls}>Nova senha</label>
          <input type="password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)}
            className={inputCls} placeholder="mínimo 8 caracteres" autoComplete="new-password" />
        </div>
        <div>
          <label className={labelCls}>Repita a nova senha</label>
          <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)}
            className={inputCls} placeholder="••••••••" autoComplete="new-password" />
        </div>
      </div>

      <button type="submit" disabled={saving} className={`${btnSolid} mt-4 disabled:opacity-60`}>
        {saving ? "Salvando…" : "Salvar nova senha"}
      </button>
    </form>
  );
}

function AdminPage({
  cats,
  onCreate,
  onUpdate,
  onDelete,
}: {
  cats: CatProfile[];
  onCreate: (data: Omit<CatProfile, "id">) => Promise<void>;
  onUpdate: (id: string, data: Omit<CatProfile, "id">) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editId, setEditId] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState<Omit<CatProfile, "id">>(EMPTY_FORM);
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const panelOpen = isNew || editId !== null;

  const openNew = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setIsNew(true);
  };

  const openEdit = (cat: CatProfile) => {
    const { id, ...rest } = cat;
    setForm({ ...rest });
    setEditId(id);
    setIsNew(false);
  };

  const closePanel = () => {
    setEditId(null);
    setIsNew(false);
    setFormError("");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja remover este gato?")) return;
    try {
      await onDelete(id);
      if (editId === id) closePanel();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Não foi possível remover o gato.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    const payload: Omit<CatProfile, "id"> = {
      ...form,
      photos: form.photos.map((p) => p.trim()).filter(Boolean),
    };

    try {
      if (editId) {
        await onUpdate(editId, payload);
        setSuccess("Cadastro atualizado.");
      } else {
        await onCreate(payload);
        setSuccess("Gato cadastrado.");
      }
      closePanel();
      setTimeout(() => setSuccess(""), 3500);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Não foi possível salvar o gato.");
    } finally {
      setSaving(false);
    }
  };

  const updatePhoto = (i: number, val: string) => {
    const photos = [...form.photos];
    photos[i] = val;
    setForm({ ...form, photos });
  };

  const addPhoto = () => setForm({ ...form, photos: [...form.photos, ""] });
  const removePhoto = (i: number) =>
    setForm({ ...form, photos: form.photos.filter((_, idx) => idx !== i) });

  const stats = [
    { label: "Cadastrados", value: cats.length },
    { label: "Disponíveis", value: cats.filter((c) => c.available).length },
    { label: "Castrados", value: cats.filter((c) => c.castrated).length },
    { label: "Testados", value: cats.filter((c) => c.fivFelvTested).length },
  ];

  return (
    <div className="min-h-[calc(100vh-72px)]">
      {/* Barra superior */}
      <div className="border-b border-border bg-card">
        <div className="max-w-screen-xl mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-8">
            <div>
              <h1 className="font-display text-xl leading-none">Painel administrativo</h1>
              <p className="text-[13px] text-muted-foreground mt-2">
                Origem Animal · gestão de gatos
              </p>
            </div>
            <div className="hidden md:flex divide-x divide-border border-x border-border">
              {stats.map(({ label, value }) => (
                <div key={label} className="px-6 py-1 text-center">
                  <div className="font-display text-xl leading-none num">{value}</div>
                  <div className="text-[13px] text-muted-foreground mt-1.5">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPassword((v) => !v)}
              className={btnOutline}
            >
              <Shield className="w-3.5 h-3.5" /> Trocar senha
            </button>
            <button
              onClick={openNew}
              className={isNew ? btnOutline : btnSolid}
            >
              <Plus className="w-3.5 h-3.5" /> Novo cadastro
            </button>
          </div>
        </div>
      </div>

      {success && (
        <div className="max-w-screen-xl mx-auto px-5 sm:px-8 pt-5">
          <div className="p-3 border border-foreground/20 bg-secondary text-[13px] flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" /> {success}
          </div>
        </div>
      )}

      <div className="max-w-screen-xl mx-auto px-5 sm:px-8 py-6">
        {showPassword && (
          <PasswordForm
            onDone={(msg) => {
              setShowPassword(false);
              setSuccess(msg);
              setTimeout(() => setSuccess(""), 3500);
            }}
          />
        )}

        <div className={`grid gap-6 ${panelOpen ? "lg:grid-cols-[1fr_420px]" : "grid-cols-1"}`}>
          {/* Lista */}
          <div className="border border-border bg-card">
            <div className="px-5 py-3 border-b border-border text-[13px] text-muted-foreground">
              {cats.length} {cats.length === 1 ? "gato cadastrado" : "gatos cadastrados"}
            </div>

            {cats.length === 0 ? (
              <div className="py-24 text-center">
                <OrigemMark className="w-9 mx-auto opacity-25" />
                <p className="text-[14px] text-muted-foreground mt-4">Nenhum gato cadastrado ainda.</p>
                <button
                  onClick={openNew}
                  className="mt-3 text-[13px] underline underline-offset-4"
                >
                  Cadastrar o primeiro
                </button>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {cats.map((cat) => {
                  const isActive = editId === cat.id;
                  return (
                    <div
                      key={cat.id}
                      className={`flex items-center gap-4 px-5 py-3.5 border-l-2 transition-colors ${
                        isActive ? "bg-secondary/60 border-l-foreground" : "border-l-transparent hover:bg-secondary/30"
                      }`}
                    >
                      <div className="w-12 h-12 overflow-hidden bg-secondary shrink-0 border border-border">
                        <img src={cat.photos[0]} alt={cat.name} className="w-full h-full object-cover" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2.5">
                          <p className="font-display text-[15px] leading-none truncate">{cat.name}</p>
                          {!cat.available && (
                            <span className="shrink-0 text-[13px] text-muted-foreground border border-border px-1.5 py-0.5">
                              Indisponível
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] text-muted-foreground mt-1.5 truncate">
                          {cat.color} · {COAT_LABEL[cat.coat]} · {cat.age} · {cat.gender}
                          {cat.castrated ? " · castrado" : ""}
                          {cat.fivFelvTested ? " · testado" : ""}
                        </p>
                        <p className="text-[12px] text-muted-foreground truncate mt-1">
                          Lar temporário: {cat.responsibleName}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => (isActive ? closePanel() : openEdit(cat))}
                          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                          title={isActive ? "Fechar" : "Editar"}
                        >
                          {isActive ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleDelete(cat.id)}
                          className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                          title="Remover"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Formulário lateral */}
          {panelOpen && (
            <div className="border border-border bg-card flex flex-col">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between shrink-0">
                <div>
                  <h2 className="font-display text-[17px] leading-none">
                    {isNew ? "Novo cadastro" : `Editar ${form.name || "…"}`}
                  </h2>
                  <p className="text-[13px] text-muted-foreground mt-2">
                    {isNew ? "Preencha os dados do gato" : "Altere os campos e salve"}
                  </p>
                </div>
                <button onClick={closePanel} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                <form onSubmit={handleSave} id="cat-form" className="p-5 space-y-4">
                  {formError && (
                    <div className="p-3 border border-destructive/30 bg-destructive/5 text-destructive text-[13px] flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" /> {formError}
                    </div>
                  )}

                  {form.photos[0] && (
                    <div className="w-full h-36 overflow-hidden bg-secondary border border-border">
                      <img src={form.photos[0]} alt="Pré-visualização" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Nome *</label>
                      <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className={inputCls} placeholder="Amêndoa" />
                    </div>
                    <div>
                      <label className={labelCls}>Raça *</label>
                      <input required value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })}
                        className={inputCls} placeholder="SRD, Siamês mix…" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className={labelCls}>Idade *</label>
                      <input required value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })}
                        className={inputCls} placeholder="2 anos" />
                    </div>
                    <div>
                      <label className={labelCls}>Coloração *</label>
                      <select value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value as Color })}
                        className={inputCls}>
                        {COLORS.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Sexo *</label>
                      <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as "Macho" | "Fêmea" })}
                        className={inputCls}>
                        <option>Fêmea</option>
                        <option>Macho</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Pelagem *</label>
                    <select value={form.coat} onChange={(e) => setForm({ ...form, coat: e.target.value as Coat })}
                      className={inputCls}>
                      <option>Curta</option>
                      <option>Média</option>
                      <option>Longa</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Toggle
                      checked={form.castrated}
                      onChange={(v) => setForm({ ...form, castrated: v })}
                      label="Castrado"
                    />
                    <Toggle
                      checked={form.fivFelvTested}
                      onChange={(v) => setForm({ ...form, fivFelvTested: v })}
                      label="Testado FIV/FeLV"
                    />
                  </div>

                  <Toggle
                    checked={form.available}
                    onChange={(v) => setForm({ ...form, available: v })}
                    label="Disponível para adoção no site"
                  />

                  <div>
                    <label className={labelCls}>Descrição *</label>
                    <textarea required value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      rows={4} className={`${inputCls} resize-none`}
                      placeholder="Temperamento, história, cuidados que o gato precisa…" />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className={`${labelCls} mb-0`}>Fotos (URL) *</label>
                      <button type="button" onClick={addPhoto}
                        className="flex items-center gap-1 text-[13px] underline underline-offset-4">
                        <Plus className="w-3 h-3" /> Adicionar
                      </button>
                    </div>
                    <div className="space-y-2">
                      {form.photos.map((url, i) => (
                        <div key={i} className="flex gap-2">
                          <input value={url} onChange={(e) => updatePhoto(i, e.target.value)}
                            className={`${inputCls} flex-1`} placeholder="https://images.unsplash.com/…" />
                          {form.photos.length > 1 && (
                            <button type="button" onClick={() => removePhoto(i)}
                              className="px-2 border border-border text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors shrink-0">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Lar temporário *</label>
                      <input required value={form.responsibleName}
                        onChange={(e) => setForm({ ...form, responsibleName: e.target.value })}
                        className={inputCls} placeholder="Helena Andrade" />
                    </div>
                    <div>
                      <label className={labelCls}>WhatsApp *</label>
                      <input required value={form.whatsapp}
                        onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                        className={inputCls} placeholder="(61) 99999-0001" />
                    </div>
                  </div>
                </form>
              </div>

              <div className="px-5 py-4 border-t border-border flex gap-3 shrink-0">
                <button type="submit" form="cat-form" disabled={saving}
                  className={`${btnSolid} flex-1 py-3 disabled:opacity-60`}>
                  {saving ? "Salvando…" : editId ? "Salvar alterações" : "Cadastrar gato"}
                </button>
                <button type="button" onClick={closePanel} className={`${btnOutline} py-3`}>
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Footer({ setPage }: { setPage: (p: Page) => void }) {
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

// ---------------------------------------------------------------------------

export default function App() {
  // A rota vem da barra de endereços: abrir /gatos/7-amendoa direto no
  // navegador cai na ficha certa, e o botão "voltar" funciona.
  const [rota, setRota] = useState<Rota>(() => rotaDoCaminho(window.location.pathname));
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [cats, setCats] = useState<CatProfile[]>([]);
  const [catsLoading, setCatsLoading] = useState(true);
  const [catsError, setCatsError] = useState("");

  const page = rota.page;
  const selectedCat =
    rota.page === "cat-detail" ? cats.find((c) => c.id === rota.id) ?? null : null;

  /** Troca de tela e atualiza a barra de endereços na mesma operação. */
  const irPara = (nova: Rota, nome?: string) => {
    const caminho = caminhoDaRota(nova, nome);
    if (caminho !== window.location.pathname) {
      window.history.pushState({}, "", caminho);
    }
    setRota(nova);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Botão voltar/avançar do navegador.
  useEffect(() => {
    const aoVoltar = () => setRota(rotaDoCaminho(window.location.pathname));
    window.addEventListener("popstate", aoVoltar);
    return () => window.removeEventListener("popstate", aoVoltar);
  }, []);

  // Carrega a lista completa de gatos (disponíveis e indisponíveis) da API.
  // A página pública filtra por disponibilidade no client.
  const loadCats = async () => {
    try {
      setCatsLoading(true);
      setCatsError("");
      const list = await api.getCats({ available: "all" });
      setCats(list as CatProfile[]);
    } catch (err) {
      setCatsError(err instanceof ApiError ? err.message : "Não foi possível carregar os gatos.");
    } finally {
      setCatsLoading(false);
    }
  };

  useEffect(() => {
    loadCats();

    // Restaura a sessão admin se houver um token salvo.
    const token = getToken();
    if (token) {
      api
        .getMe()
        .then(() => setIsAdmin(true))
        .catch(() => clearToken())
        .finally(() => setCheckingSession(false));
    } else {
      setCheckingSession(false);
    }
  }, []);

  const handleSelectCat = (cat: CatProfile) => {
    irPara({ page: "cat-detail", id: cat.id }, cat.name);
  };

  const handleLogin = () => {
    setIsAdmin(true);
    irPara({ page: "admin" });
  };

  const handleLogout = () => {
    api.logout();
    setIsAdmin(false);
    irPara({ page: "home" });
  };

  const handleCreateCat = async (data: Omit<CatProfile, "id">) => {
    const created = await api.createCat(data as any);
    setCats((prev) => [created as unknown as CatProfile, ...prev]);
  };

  const handleUpdateCat = async (id: string, data: Omit<CatProfile, "id">) => {
    const updated = await api.updateCat(id, data as any);
    setCats((prev) => prev.map((c) => (c.id === id ? (updated as unknown as CatProfile) : c)));
  };

  const handleDeleteCat = async (id: string) => {
    await api.deleteCat(id);
    setCats((prev) => prev.filter((c) => c.id !== id));
  };

  // Navegação para as telas sem parâmetro. A ficha do gato precisa do id,
  // então passa por handleSelectCat().
  const navigateTo = (p: Page) => {
    if (p === "cat-detail") return;
    irPara({ page: p });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{`
        .font-display { font-family: 'Montserrat', 'Inter', sans-serif; font-weight: 600; letter-spacing: -0.02em; }
        .font-brand { font-family: 'Montserrat', 'Inter', sans-serif; }
        .num { font-variant-numeric: tabular-nums; }
        ::selection { background: var(--foreground); color: var(--background); }
        ::-webkit-scrollbar { width: 10px; }
        ::-webkit-scrollbar-track { background: var(--background); }
        ::-webkit-scrollbar-thumb { background: var(--switch-background); }
        ::-webkit-scrollbar-thumb:hover { background: var(--muted-foreground); }
        html { scroll-behavior: smooth; }
      `}</style>

      <Navbar page={page} setPage={navigateTo} isAdmin={isAdmin} onLogout={handleLogout} />

      <main className="flex-1 flex flex-col">
        {page === "home" && (
          <HomePage setPage={navigateTo} availableCount={cats.filter((c) => c.available).length} />
        )}
        {page === "cats" && (
          <CatsPage cats={cats} onSelectCat={handleSelectCat} loading={catsLoading} error={catsError} />
        )}
        {page === "cat-detail" && selectedCat && (
          <CatDetailPage cat={selectedCat} onBack={() => navigateTo("cats")} />
        )}
        {page === "cat-detail" && !selectedCat && catsLoading && (
          <div className="min-h-[50vh] flex items-center justify-center text-[13px] text-muted-foreground">
            Carregando…
          </div>
        )}
        {page === "cat-detail" && !selectedCat && !catsLoading && (
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-24 text-center">
            <OrigemMark className="w-10 mx-auto opacity-25" />
            <h1 className="font-display text-2xl mt-5 mb-2">Esse gato não está mais aqui</h1>
            <p className="text-[14px] text-muted-foreground mb-7">
              O link pode ser antigo, ou o gato já foi adotado.
            </p>
            <button onClick={() => navigateTo("cats")} className={btnSolid}>
              Ver quem está disponível <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
        {page === "login" && <LoginPage onLogin={handleLogin} />}
        {page === "admin" && checkingSession && (
          <div className="min-h-[60vh] flex items-center justify-center text-[13px] text-muted-foreground">
            Verificando sessão…
          </div>
        )}
        {page === "admin" && !checkingSession && isAdmin && (
          <AdminPage cats={cats} onCreate={handleCreateCat} onUpdate={handleUpdateCat} onDelete={handleDeleteCat} />
        )}
        {page === "admin" && !checkingSession && !isAdmin && <LoginPage onLogin={handleLogin} />}
      </main>

      <Footer setPage={navigateTo} />
    </div>
  );
}
