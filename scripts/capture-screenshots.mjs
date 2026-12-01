/**
 * Generador de capturas para la entrega.
 *
 * Recorre el flujo completo de compra con un usuario nuevo y guarda las
 * pantallas en `docs/screenshots/`. Al ser un script reproducible, las
 * capturas del README se pueden regenerar despues de cualquier cambio visual
 * en lugar de volver a tomarlas a mano.
 *
 * Uso:
 *   1. API Laravel levantada en NEXT_PUBLIC_API_URL
 *   2. npm run build && npm start   (las capturas deben ser del build real)
 *   3. node scripts/capture-screenshots.mjs
 *
 * Modo alternativo (con la API detenida a proposito) para documentar los
 * estados de error:
 *   node scripts/capture-screenshots.mjs --error-states
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";

import { chromium } from "playwright";

const BASE_URL = process.env.SCREENSHOT_BASE_URL ?? "http://localhost:3000";
const OUTPUT_DIR = path.join(process.cwd(), "docs", "screenshots");
const VIEWPORT = { width: 1440, height: 900 };
const ERROR_STATES_ONLY = process.argv.includes("--error-states");
/** Completa un pago real de prueba con la tarjeta 4242 de Stripe. */
const WITH_PAYMENT = process.argv.includes("--pay");

/** Producto sembrado por `ProductSeeder` que se usa en el recorrido. */
const DEMO_PRODUCT_ID = 21;

const CART_STORAGE_KEY = "ecommerce.cart.v1";

function log(step) {
  process.stdout.write(`  • ${step}\n`);
}

/**
 * Stripe monta varios iframes con el mismo `title`, asi que el de la tarjeta
 * se localiza por CONTENIDO (el campo del numero), no por posicion.
 */
async function findStripeCardFrame(page, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    for (const frame of page.frames()) {
      const found = await frame
        .locator("#payment-numberInput")
        .count()
        .catch(() => 0);

      if (found > 0) return frame;
    }

    await page.waitForTimeout(500);
  }

  throw new Error("No se encontro el iframe de tarjeta de Stripe.");
}

async function shot(page, name) {
  await page.waitForTimeout(400);
  await page.screenshot({
    path: path.join(OUTPUT_DIR, `${name}.jpg`),
    type: "jpeg",
    quality: 85,
  });
  log(`${name}.jpg`);
}

async function captureHappyPath(page) {
  const email = `capturas.${Date.now()}@example.com`;

  // --- Catalogo publico -----------------------------------------------------
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await shot(page, "01-portada");

  await page.goto(`${BASE_URL}/products`, { waitUntil: "networkidle" });
  await shot(page, "02-catalogo-pagina-1");

  await page.goto(`${BASE_URL}/products?page=2`, { waitUntil: "networkidle" });
  await shot(page, "03-catalogo-pagina-2");

  await page.goto(`${BASE_URL}/products?page=3`, { waitUntil: "networkidle" });
  await shot(page, "04-catalogo-pagina-3");

  await page.goto(`${BASE_URL}/products?page=4`, { waitUntil: "networkidle" });
  await shot(page, "05-catalogo-pagina-4");

  await page.goto(`${BASE_URL}/products?category=Audio`, {
    waitUntil: "networkidle",
  });
  await shot(page, "06-catalogo-filtro-categoria");

  await page.goto(`${BASE_URL}/products?search=ssd`, {
    waitUntil: "networkidle",
  });
  await shot(page, "07-catalogo-busqueda");

  await page.goto(`${BASE_URL}/products/${DEMO_PRODUCT_ID}`, {
    waitUntil: "networkidle",
  });
  await shot(page, "08-detalle-producto");

  // --- Autenticacion --------------------------------------------------------
  await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle" });
  await shot(page, "09-login");

  await page.goto(`${BASE_URL}/register?callbackUrl=%2Fcart`, {
    waitUntil: "networkidle",
  });
  await page.fill("#name", "Cliente Demo");
  await page.fill("#email", email);
  await page.fill("#password", "secret123");
  await page.fill("#password_confirmation", "secret123");
  await shot(page, "10-registro");

  await Promise.all([
    page.waitForURL("**/cart", { timeout: 20_000 }),
    page.click('form button[type="submit"]'),
  ]);

  // --- Carrito --------------------------------------------------------------
  // Se siembra el carrito por localStorage para que la captura sea siempre
  // identica (dos productos con cantidades distintas).
  await page.evaluate(
    ([key, items]) => window.localStorage.setItem(key, JSON.stringify(items)),
    [
      CART_STORAGE_KEY,
      [
        {
          productId: 21,
          name: "Wireless Earbuds",
          slug: "wireless-earbuds",
          price: 69.99,
          imageUrl: "http://localhost:8000/images/products/wireless-earbuds.jpg",
          quantity: 2,
          stock: 140,
        },
      ],
    ],
  );

  await page.goto(`${BASE_URL}/cart`, { waitUntil: "networkidle" });
  await shot(page, "11-carrito");

  // Cookie de sesion: evidencia de que el token es HttpOnly.
  const cookies = await page.context().cookies();
  const authCookie = cookies.find((cookie) => cookie.name === "access_token");
  log(
    `cookie access_token -> httpOnly=${authCookie?.httpOnly} sameSite=${authCookie?.sameSite}`,
  );

  // --- Orden + checkout -----------------------------------------------------
  await Promise.all([
    page.waitForURL("**/checkout", { timeout: 30_000 }),
    page.click('aside form button[type="submit"]'),
  ]);

  // Stripe monta su iframe de forma asincrona.
  await page.waitForTimeout(6000);
  await shot(page, "12-checkout-stripe");

  // --- Pago real de prueba (opcional, con --pay) ----------------------------
  if (WITH_PAYMENT) {
    try {
      const stripeFrame = await findStripeCardFrame(page);

      // Ids reales del Payment Element (layout "tabs").
      await stripeFrame.fill("#payment-numberInput", "4242424242424242");
      await stripeFrame.fill("#payment-expiryInput", "12 / 34");
      await stripeFrame.fill("#payment-cvcInput", "123");

      const postalCode = stripeFrame.locator("#payment-postalCodeInput");
      if (await postalCode.count()) await postalCode.fill("94107");

      await shot(page, "12b-checkout-datos-tarjeta");

      // Stripe necesita un instante para validar los campos antes de
      // habilitar la confirmacion.
      await page.waitForTimeout(1500);

      // Se identifica por nombre accesible: la cabecera tambien contiene un
      // formulario (cierre de sesion) y un selector generico lo pulsaria.
      const payButton = page.getByRole("button", { name: "Pagar ahora" });
      await payButton.waitFor({ state: "visible" });
      await payButton.click();

      await page.waitForURL("**/payment/success**", { timeout: 90_000 });
      await page.waitForLoadState("networkidle");
      await shot(page, "13-pago-confirmado");
    } catch (error) {
      // El pago de prueba es opcional: si Stripe no responde, el resto de las
      // capturas debe generarse igualmente.
      log(`pago de prueba omitido: ${error.message.split("\n")[0]}`);
      await page.goto(`${BASE_URL}/orders`, { waitUntil: "networkidle" });
    }
  }

  // --- Historial ------------------------------------------------------------
  await page.goto(`${BASE_URL}/orders`, { waitUntil: "networkidle" });
  await shot(page, "14-historial-ordenes");

  const orderLink = await page.getAttribute(
    'tbody a[href^="/orders/"]',
    "href",
  );

  if (orderLink) {
    await page.goto(`${BASE_URL}${orderLink}`, { waitUntil: "networkidle" });
    await shot(page, "15-detalle-orden");
  }

  await page.goto(`${BASE_URL}/profile`, { waitUntil: "networkidle" });
  await shot(page, "16-perfil");

  // --- Pago cancelado -------------------------------------------------------
  await page.goto(`${BASE_URL}/payment/cancel?order_id=1&reason=failed`, {
    waitUntil: "networkidle",
  });
  await shot(page, "17-pago-cancelado");

  // --- Proteccion de rutas (middleware) -------------------------------------
  await page.context().clearCookies();
  await page.goto(`${BASE_URL}/orders`, { waitUntil: "networkidle" });
  await shot(page, "18-middleware-redirige-a-login");

  await page.goto(`${BASE_URL}/products/99999`, { waitUntil: "networkidle" });
  await shot(page, "19-producto-no-encontrado");
}

async function captureErrorStates(page) {
  // Requiere la API detenida: documenta el error.tsx del catalogo.
  await page.goto(`${BASE_URL}/products?search=api-caida-${Date.now()}`, {
    waitUntil: "networkidle",
    timeout: 60_000,
  });
  await page.waitForSelector("text=No pudimos cargar el catalogo", {
    timeout: 60_000,
  });
  await shot(page, "20-error-catalogo-api-caida");
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    colorScheme: "dark",
    locale: "es-MX",
  });
  const page = await context.newPage();

  try {
    if (ERROR_STATES_ONLY) {
      process.stdout.write("Capturando estados de error...\n");
      await captureErrorStates(page);
    } else {
      process.stdout.write("Capturando el flujo completo...\n");
      await captureHappyPath(page);
    }
  } finally {
    await context.close();
    await browser.close();
  }

  process.stdout.write(`\nCapturas guardadas en ${OUTPUT_DIR}\n`);
}

main().catch((error) => {
  process.stderr.write(`\nError generando capturas: ${error.message}\n`);
  process.exit(1);
});
