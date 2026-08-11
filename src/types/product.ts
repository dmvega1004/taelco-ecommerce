export type Product = {
  id: string;
  created_at: string;
  name: string;
  description: string;
  short_description?: string;
  price: number;
  stock: number;
  category: string;
  image_url?: string;
  gallery_urls?: string[];
  is_kit: boolean;
  active: boolean;
  specifications?: string;
  features?: string;
  includes?: string;
  technologies?: string;
};
