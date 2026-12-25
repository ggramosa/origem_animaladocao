import { useState } from "react";
import { Shield, AlertCircle } from "lucide-react";
import { api, ApiError } from "../lib/api";
import { btnSolid } from "../estilos";
import { OrigemMark } from "../components/brand/OrigemMark";

export function LoginPage({ onLogin }: { onLogin: () => void }) {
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
