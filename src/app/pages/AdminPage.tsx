import { useState } from "react";
import { X, Plus, Edit2, Trash2, Shield, Check, AlertCircle } from "lucide-react";
import { type Coat, type Color, type CatProfile, COAT_LABEL, COLORS } from "../lib/gatos";
import { ApiError } from "../lib/api";
import { btnSolid, btnOutline, inputCls, labelCls } from "../estilos";
import { OrigemMark } from "../components/brand/OrigemMark";
import { Toggle } from "../components/Toggle";
import { PasswordForm } from "../components/PasswordForm";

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

export function AdminPage({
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
