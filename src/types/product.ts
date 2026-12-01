/** Modelo de dominio de producto: importes ya normalizados a `number`. */

/**
 * La tabla `products` de la API no tiene columna `category`, pero el catalogo
 * debe mostrarla (requisito funcional). Se resuelve con una taxonomia propia
 * del frontend derivada del nombre/descripcion en `src/lib/catalog.ts`.
 */
export const PRODUCT_CATEGORIES = [
  "Perifericos",
  "Monitores",
  "Audio",
  "Almacenamiento",
  "Redes",
  "Computo",
  "Accesorios",
  "General",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  /** Precio unitario en la divisa de la tienda. */
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  category: ProductCategory;
  /** Derivado de `stock > 0`. */
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListFilters {
  /** Busqueda por nombre (parametro `search` de la API). */
  search?: string;
  /** Pagina 1-indexada. */
  page?: number;
  /** Resultados por pagina (parametro `per_page`). */
  perPage?: number;
  /** Filtro de categoria aplicado en el servidor del frontend. */
  category?: ProductCategory;
}
