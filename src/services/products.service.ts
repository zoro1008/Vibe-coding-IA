import { CACHE_TAGS } from "@/lib/cache-tags";
import { filterByCategory } from "@/lib/catalog";
import { publicEnv, serverEnv } from "@/lib/env";
import { apiFetch, buildQueryString } from "@/services/http.service";
import { toPaginated, toProduct } from "@/services/mappers";
import type { PaginatedResponseDto, ProductDto } from "@/types/api";
import type { Paginated } from "@/types/common";
import type { Product, ProductListFilters } from "@/types/product";

/**
 * Catalogo publico.
 *
 * Endpoints (Swagger):
 *   GET /products            (query: search, per_page, page)
 *   GET /products/{product}
 *
 * Al ser datos publicos se cachean en el Data Cache con etiquetas, de modo que
 * una compra (que descuenta stock en la API) pueda invalidarlos con
 * `revalidateTag(CACHE_TAGS.products)`.
 */

/**
 * Tamano de pagina usado para filtrar por categoria. La API no expone ese
 * filtro (la tabla `products` no tiene la columna), asi que se recupera el
 * catalogo en una sola peticion —cacheada y compartida entre usuarios— y el
 * filtrado/paginado se hace en memoria.
 */
const CATEGORY_SCAN_PER_PAGE = 200;

export async function getProducts(
  filters: Pick<ProductListFilters, "search" | "page" | "perPage"> = {},
): Promise<Paginated<Product>> {
  const query = buildQueryString({
    search: filters.search,
    per_page: filters.perPage ?? publicEnv.productsPerPage,
    page: filters.page ?? 1,
  });

  const dto = await apiFetch<PaginatedResponseDto<ProductDto>>(
    `/products${query}`,
    {
      cache: {
        tags: [CACHE_TAGS.products],
        revalidate: serverEnv.catalogRevalidateSeconds,
      },
    },
  );

  return toPaginated(dto, toProduct);
}

/** Pagina una coleccion ya materializada conservando la forma `Paginated`. */
function paginateInMemory(
  products: readonly Product[],
  page: number,
  perPage: number,
): Paginated<Product> {
  const total = products.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(page, 1), lastPage);
  const start = (safePage - 1) * perPage;

  return {
    items: products.slice(start, start + perPage),
    page: safePage,
    perPage,
    lastPage,
    total,
    hasPrevPage: safePage > 1,
    hasNextPage: safePage < lastPage,
  };
}

/**
 * Punto de entrada del catalogo: aplica busqueda (servidor), filtro de
 * categoria (memoria) y paginacion coherente en ambos casos.
 */
export async function getCatalogPage(
  filters: ProductListFilters = {},
): Promise<Paginated<Product>> {
  const perPage = filters.perPage ?? publicEnv.productsPerPage;

  if (!filters.category) {
    return getProducts({
      ...(filters.search ? { search: filters.search } : {}),
      page: filters.page ?? 1,
      perPage,
    });
  }

  const scan = await getProducts({
    ...(filters.search ? { search: filters.search } : {}),
    page: 1,
    perPage: CATEGORY_SCAN_PER_PAGE,
  });

  return paginateInMemory(
    filterByCategory(scan.items, filters.category),
    filters.page ?? 1,
    perPage,
  );
}

/** Detalle de producto. Lanza `ApiError` 404 si no existe. */
export async function getProductById(id: number): Promise<Product> {
  const dto = await apiFetch<ProductDto>(`/products/${id}`, {
    cache: {
      tags: [CACHE_TAGS.products, CACHE_TAGS.product(id)],
      revalidate: serverEnv.catalogRevalidateSeconds,
    },
  });

  return toProduct(dto);
}

/**
 * Productos destacados de la portada.
 *
 * Reutiliza `getProducts`: si la portada y el catalogo piden los mismos
 * parametros, Next.js deduplica la peticion (requisito "evitar fetch
 * duplicados").
 */
export async function getFeaturedProducts(limit = 3): Promise<Product[]> {
  const page = await getProducts({ perPage: limit, page: 1 });

  return page.items;
}

/** IDs del catalogo para `generateStaticParams` y el sitemap. */
export async function getAllProductIds(): Promise<number[]> {
  const page = await getProducts({ page: 1, perPage: CATEGORY_SCAN_PER_PAGE });

  return page.items.map((product) => product.id);
}
