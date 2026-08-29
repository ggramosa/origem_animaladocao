/**
 * Cliente HTTP central para a API da Origem Animal.
 * Todas as chamadas passam por aqui — em dev, o Vite faz proxy de /api
 * para http://localhost:3001 (ver vite.config.ts).
 */

export type Coat = "Curta" | "Média" | "Longa";
export type Color = "Preto" | "Branco" | "Cinza" | "Laranja" | "Tigrado" | "Bicolor" | "Tricolor";

export interface ApiCat {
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
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

const TOKEN_KEY = "origem_animal_token";

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* localStorage indisponível — sessão não será persistida */
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, { ...options, headers });

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    /* resposta sem corpo (ex.: 204) */
  }

  if (!res.ok) {
    const message =
      (Array.isArray(data?.errors) && data.errors.map((e: any) => e.msg).join(" ")) ||
      data?.error ||
      `Erro ${res.status} ao comunicar com o servidor.`;
    throw new ApiError(message, res.status);
  }

  return data as T;
}

type CatPayload = Omit<ApiCat, "id" | "createdAt" | "updatedAt">;

export const api = {
  async getCats(params: { color?: string; gender?: string; available?: "true" | "false" | "all" } = {}) {
    const query = new URLSearchParams();
    if (params.color && params.color !== "Todas") query.set("color", params.color);
    if (params.gender && params.gender !== "Todos") query.set("gender", params.gender);
    if (params.available) query.set("available", params.available);
    const qs = query.toString();
    const data = await request<{ cats: ApiCat[]; count: number }>(`/cats${qs ? `?${qs}` : ""}`);
    return data.cats;
  },

  async getCat(id: string) {
    const data = await request<{ cat: ApiCat }>(`/cats/${id}`);
    return data.cat;
  },

  async createCat(payload: CatPayload) {
    const data = await request<{ cat: ApiCat }>(`/cats`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return data.cat;
  },

  async updateCat(id: string, payload: CatPayload) {
    const data = await request<{ cat: ApiCat }>(`/cats/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return data.cat;
  },

  async deleteCat(id: string) {
    await request<{ message: string }>(`/cats/${id}`, { method: "DELETE" });
  },

  async login(email: string, password: string) {
    const data = await request<{ token: string; user: ApiUser }>(`/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    return data.user;
  },

  async changePassword(currentPassword: string, newPassword: string) {
    const data = await request<{ message: string }>(`/auth/password`, {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    return data.message;
  },

  async getMe() {
    const data = await request<{ user: ApiUser }>(`/auth/me`);
    return data.user;
  },

  logout() {
    clearToken();
  },
};
