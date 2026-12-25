import { useState } from "react";
import { Menu, X, LogIn, LogOut } from "lucide-react";
import type { Page } from "../lib/rotas";
import { OrigemLogo } from "./brand/OrigemMark";

export function Navbar({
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
