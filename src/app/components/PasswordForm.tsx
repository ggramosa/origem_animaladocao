import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { api, ApiError } from "../lib/api";
import { btnSolid, inputCls, labelCls } from "../estilos";

/** Troca de senha do próprio admin, dentro do painel. */
export function PasswordForm({ onDone }: { onDone: (msg: string) => void }) {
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
