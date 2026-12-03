import type {
  ApiErrorEnvelope,
  ApiSuccessEnvelope,
  AuthLoginResponse,
  Category,
  CreateProductPayload,
  HealthStatus,
  Product,
  ProductFilters,
  StockMovement,
  StockMovementResult,
  StockMovementType,
  UpdateProductPayload,
  User,
} from "@/types/api";

const DIRECT_API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
const API_BASE_URL = typeof window !== "undefined" ? "/proxy-api" : DIRECT_API_URL;
const TOKEN_STORAGE_KEY = "fsa_hardware_jwt_token";
export const AUTH_UNAUTHORIZED_EVENT = "fsa:auth-unauthorized";

const COLD_START_STATUSES = new Set([502, 503, 504]);
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<ApiSuccessEnvelope<T>> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  const method = (options.method || "GET").toUpperCase();

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const doFetch = () =>
    fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });

  let response: Response;
  try {
    response = await doFetch();
    if (method === "GET" && COLD_START_STATUSES.has(response.status)) {
      await sleep(2000);
      response = await doFetch();
    }
  } catch {
    if (method === "GET") {
      try {
        await sleep(2000);
        response = await doFetch();
      } catch {
        throw new ApiClientError(
          "NETWORK_ERROR",
          "Não foi possível conectar à API REST. Verifique se o backend está online ou saindo de Cold Start no Render.",
          0
        );
      }
    } else {
      throw new ApiClientError(
        "NETWORK_ERROR",
        "Não foi possível conectar à API REST. Verifique se o backend está online ou saindo de Cold Start no Render.",
        0
      );
    }
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    if (
      response.status === 401 &&
      !path.startsWith("/api/v1/auth/login") &&
      !path.startsWith("/api/v1/auth/register") &&
      token
    ) {
      setStoredToken(null);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
      }
    }

    const errPayload = payload as ApiErrorEnvelope | null;
    if (COLD_START_STATUSES.has(response.status) && !errPayload?.error?.code) {
      throw new ApiClientError(
        "COLD_START",
        "A API no Render está acordando do modo de suspensão (Cold Start ~30–50s). Aguarde alguns instantes e tente novamente.",
        response.status
      );
    }

    const code = errPayload?.error?.code || "HTTP_ERROR";
    const message = errPayload?.error?.message || `Erro HTTP ${response.status}`;
    throw new ApiClientError(code, message, response.status);
  }

  return payload as ApiSuccessEnvelope<T>;
}

export const api = {
  getBaseUrl: () => DIRECT_API_URL,

  checkHealth: async (): Promise<{ health: HealthStatus; latencyMs: number }> => {
    const start = performance.now();
    const res = await request<HealthStatus>("/health");
    const latencyMs = Math.round(performance.now() - start);
    return { health: res.data, latencyMs };
  },

  auth: {
    register: async (name: string, email: string, password: string) => {
      const res = await request<User>("/api/v1/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      return res.data;
    },

    login: async (email: string, password: string) => {
      const res = await request<AuthLoginResponse>("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      return res.data;
    },

    getProfile: async () => {
      const res = await request<User>("/api/v1/auth/profile");
      return res.data;
    },
  },

  categories: {
    list: async (params?: { q?: string; page?: number; per_page?: number }) => {
      const searchParams = new URLSearchParams();
      if (params?.q) searchParams.set("q", params.q);
      if (params?.page) searchParams.set("page", String(params.page));
      if (params?.per_page) searchParams.set("per_page", String(params.per_page));
      const query = searchParams.toString();
      return request<Category[]>(`/api/v1/categories${query ? `?${query}` : ""}`);
    },

    create: async (name: string) => {
      const res = await request<Category>("/api/v1/categories", {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      return res.data;
    },

    update: async (id: number, name: string) => {
      const res = await request<Category>(`/api/v1/categories/${id}`, {
        method: "PUT",
        body: JSON.stringify({ name }),
      });
      return res.data;
    },

    remove: async (id: number) => {
      const res = await request<{ id: number; deleted: boolean }>(`/api/v1/categories/${id}`, {
        method: "DELETE",
      });
      return res.data;
    },
  },

  products: {
    list: async (filters?: ProductFilters) => {
      const searchParams = new URLSearchParams();
      if (filters?.q) searchParams.set("q", filters.q);
      if (filters?.category_id) searchParams.set("category_id", String(filters.category_id));
      if (filters?.min_price !== undefined && filters.min_price !== "") {
        searchParams.set("min_price", String(filters.min_price));
      }
      if (filters?.max_price !== undefined && filters.max_price !== "") {
        searchParams.set("max_price", String(filters.max_price));
      }
      if (filters?.include_inactive) searchParams.set("include_inactive", "true");
      if (filters?.page) searchParams.set("page", String(filters.page));
      if (filters?.per_page) searchParams.set("per_page", String(filters.per_page));
      const query = searchParams.toString();
      return request<Product[]>(`/api/v1/products${query ? `?${query}` : ""}`);
    },

    getById: async (id: number) => {
      const res = await request<Product>(`/api/v1/products/${id}`);
      return res.data;
    },

    create: async (payload: CreateProductPayload) => {
      const res = await request<Product>("/api/v1/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return res.data;
    },

    update: async (id: number, payload: UpdateProductPayload) => {
      const res = await request<Product>(`/api/v1/products/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      return res.data;
    },

    deactivate: async (id: number) => {
      const res = await request<Product>(`/api/v1/products/${id}`, {
        method: "DELETE",
      });
      return res.data;
    },

    moveStock: async (id: number, type: StockMovementType, quantity: number) => {
      const res = await request<StockMovementResult>(`/api/v1/products/${id}/stock`, {
        method: "POST",
        body: JSON.stringify({ type, quantity }),
      });
      return res.data;
    },

    listMovements: async (id: number, page = 1, per_page = 20) => {
      return request<StockMovement[]>(
        `/api/v1/products/${id}/stock/movements?page=${page}&per_page=${per_page}`
      );
    },
  },
};
