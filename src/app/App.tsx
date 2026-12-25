import { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";
import type { CatProfile } from "./lib/gatos";
import { api, ApiError, getToken, clearToken } from "./lib/api";
import { type Page, type Rota, caminhoDaRota, rotaDoCaminho } from "./lib/rotas";
import { btnSolid } from "./estilos";
import { OrigemMark } from "./components/brand/OrigemMark";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { HomePage } from "./pages/HomePage";
import { CatsPage } from "./pages/CatsPage";
import { CatDetailPage } from "./pages/CatDetailPage";
import { LoginPage } from "./pages/LoginPage";
import { AdminPage } from "./pages/AdminPage";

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
