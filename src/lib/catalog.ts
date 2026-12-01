import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
} from "@/types/product";

/**
 * Taxonomia de categorias del frontend.
 *
 * La tabla `products` de la API (ver migracion `create_products_table`) no
 * tiene columna `category`, pero el catalogo debe mostrar la categoria de cada
 * producto. En lugar de inventar un campo inexistente o enviar `any`, se
 * deriva de forma determinista a partir del nombre y la descripcion.
 *
 * Es una decision de PRESENTACION, no de negocio: el dia que la API exponga
 * `category`, basta con leerla en el mapper de `products.service.ts` y este
 * modulo deja de usarse.
 */
const CATEGORY_KEYWORDS: ReadonlyArray<
  readonly [ProductCategory, readonly string[]]
> = [
  [
    "Monitores",
    ["monitor", "display", "pantalla", "4k", "projector", "proyector"],
  ],
  [
    "Audio",
    [
      "headphone",
      "headset",
      "earbud",
      "speaker",
      "microphone",
      "audio",
      "sound",
      "bocina",
      "audifono",
    ],
  ],
  [
    "Almacenamiento",
    [
      "ssd",
      "hard drive",
      "hdd",
      "flash drive",
      "storage",
      "memory card",
      "sd card",
      "disco",
      "usb flash",
    ],
  ],
  [
    "Redes",
    [
      "router",
      "switch",
      "wi-fi",
      "wifi",
      "network",
      "ethernet",
      "modem",
      "access point",
    ],
  ],
  [
    "Computo",
    [
      "laptop",
      "notebook",
      "tablet",
      "smartphone",
      "phone",
      "graphics card",
      "gpu",
      "rtx",
      "printer",
      "impresora",
      "pc",
      "desktop",
    ],
  ],
  [
    "Perifericos",
    [
      "mouse",
      "keyboard",
      "keypad",
      "webcam",
      "teclado",
      "scanner",
      "trackpad",
      "stylus",
    ],
  ],
  [
    "Accesorios",
    [
      "hub",
      "cable",
      "stand",
      "power bank",
      "lamp",
      "chair",
      "mouse pad",
      "charger",
      "adapter",
      "smartwatch",
      "watch",
      "case",
      "soporte",
    ],
  ],
];

function matchCategory(haystack: string): ProductCategory | undefined {
  for (const [category, keywords] of CATEGORY_KEYWORDS) {
    if (keywords.some((keyword) => haystack.includes(keyword))) {
      return category;
    }
  }

  return undefined;
}

/**
 * Deriva la categoria de un producto.
 *
 * El NOMBRE tiene prioridad sobre la descripcion: "Webcam 1080p — con
 * microfono integrado" es un periferico, no un producto de audio. Solo si el
 * nombre no aporta ninguna pista se recurre a la descripcion.
 */
export function deriveCategory(
  name: string,
  description: string | null,
): ProductCategory {
  const byName = matchCategory(name.toLowerCase());
  if (byName) return byName;

  const byDescription = matchCategory(
    `${name} ${description ?? ""}`.toLowerCase(),
  );

  return byDescription ?? "General";
}

/** Categorias disponibles para el filtro de la UI (sin la de reserva). */
export const SELECTABLE_CATEGORIES: readonly ProductCategory[] =
  PRODUCT_CATEGORIES;

export function isProductCategory(
  value: string | undefined,
): value is ProductCategory {
  return (
    value !== undefined &&
    (PRODUCT_CATEGORIES as readonly string[]).includes(value)
  );
}

/** Filtra en memoria por categoria (la API no soporta este filtro). */
export function filterByCategory(
  products: readonly Product[],
  category: ProductCategory | undefined,
): Product[] {
  if (!category) return [...products];
  return products.filter((product) => product.category === category);
}

/** Categorias presentes en un conjunto de productos, ordenadas. */
export function collectCategories(
  products: readonly Product[],
): ProductCategory[] {
  const present = new Set(products.map((product) => product.category));
  return PRODUCT_CATEGORIES.filter((category) => present.has(category));
}
