export type ProductVariant = {
  id: string;
  product_id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  image_url?: string;
  specifications?: Record<string, string> | null;
  sort_order: number;
  active: boolean;
  updated_at: string;
};

export type ProductDocument = {
  nombre: string;
  tipo: string;
  url: string;
  peso?: string;
  paginas?: number;
};

export type Product = {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  sku?: string | null; // solo productos sin variantes; con variantes cada una tiene el suyo
  description: string;
  short_description?: string;
  price: number;
  stock: number;
  category: string;
  subcategory?: string;
  brand?: string;
  image_url?: string;
  gallery_urls?: string[];
  is_kit: boolean;
  has_variants: boolean;
  quote_only: boolean;
  active: boolean;
  specifications?: string;
  features?: string;
  includes?: string;
  technologies?: string;
  documents?: ProductDocument[];
};
