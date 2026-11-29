export interface PaginationMeta {
  page: number;
  per_page: number;
  total: number;
  pages: number;
}

export interface ApiSuccessEnvelope<T> {
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface ApiErrorEnvelope {
  error: ApiErrorDetail;
}

export interface HealthStatus {
  status: "ok" | "degraded";
  database: "ok" | "error";
  environment: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "operator";
}

export interface AuthLoginResponse {
  access_token: string;
  token_type: "Bearer";
  user: User;
}

export interface Category {
  id: number;
  name: string;
  created_at: string | null;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  price: number;
  category_id: number;
  category_name: string | null;
  quantity: number;
  active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export interface ProductFilters {
  q?: string;
  category_id?: number | string;
  min_price?: number | string;
  max_price?: number | string;
  include_inactive?: boolean;
  page?: number;
  per_page?: number;
}

export interface CreateProductPayload {
  sku: string;
  name: string;
  price: number;
  category_id: number;
  quantity?: number;
}

export interface UpdateProductPayload {
  sku?: string;
  name?: string;
  price?: number;
  category_id?: number;
  active?: boolean;
}

export type StockMovementType = "IN" | "OUT";

export interface StockMovement {
  id: number;
  product_id: number;
  user_id: number;
  type: StockMovementType;
  quantity: number;
  created_at: string | null;
}

export interface StockMovementResult {
  product_id: number;
  sku: string;
  quantity: number;
  movement: StockMovement;
}
