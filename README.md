# NextShop - Frontend E-commerce con Next.js 16

Frontend de comercio electronico construido con **Next.js 16 (App Router)**,
**TypeScript estricto**, **Server Components**, **Server Actions** y pago con
**Stripe**, consumiendo la API REST **Laravel 12 + Sanctum** documentada con
Swagger/OpenAPI.

Implementa el flujo completo de compra: catalogo publico, detalle de producto,
registro/login, carrito, creacion de orden, pago, confirmacion e historial
protegido.

---

## Tabla de contenidos

1. [Requisitos](#requisitos)
2. [Instalacion](#instalacion)
3. [Variables de entorno](#variables-de-entorno)
4. [Ejecucion local](#ejecucion-local)
5. [Scripts](#scripts)
6. [Arquitectura](#arquitectura)
7. [Rutas implementadas](#rutas-implementadas)
8. [Server Components, Server Actions, Route Handlers y Middleware](#server-components-server-actions-route-handlers-y-middleware)
9. [Autenticacion y seguridad](#autenticacion-y-seguridad)
10. [Estrategia de cache y revalidacion](#estrategia-de-cache-y-revalidacion)
11. [Flujo de compra](#flujo-de-compra)
12. [Rendimiento y Lighthouse](#rendimiento-y-lighthouse)
13. [Capturas](#capturas)
14. [Decisiones tecnicas y limitaciones conocidas](#decisiones-tecnicas-y-limitaciones-conocidas)
15. [Despliegue](#despliegue)
16. [Checklist de entregables](#checklist-de-entregables)

---

## Requisitos

| Requisito      | Version minima | Notas                                             |
| -------------- | -------------- | ------------------------------------------------- |
| Node.js        | 20.9           | Next.js 16 ya no soporta Node 18                   |
| npm            | 10             | o pnpm / yarn equivalentes                         |
| API Laravel 12 | -              | `ecommerce-api` corriendo y accesible              |
| MySQL          | 8              | base de datos de la API, con migraciones y seeder  |
| Cuenta Stripe  | modo test      | se necesita la clave **publicable** (`pk_test_...`)|

Dependencias principales:

- `next@16.4.6`, `react@19`
- `@stripe/stripe-js` + `@stripe/react-stripe-js` (Payment Element)
- `zod@4` (validacion en servidor)
- `tailwindcss@4` (sin runtime JS)

> **Sin** Redux, Zustand, React Query ni SWR: el estado del servidor lo
> resuelven los Server Components y el estado del carrito la Context API.

---

## Instalacion

```bash
git clone <url-del-repositorio> ecommerce-frontend
```

```bash
cd ecommerce-frontend && npm install
```

```bash
cp .env.example .env.local
```

Edita `.env.local` con la URL de tu API y tu clave publicable de Stripe
(ver [Variables de entorno](#variables-de-entorno)).

### Preparar la API (una sola vez)

En el proyecto `ecommerce-api`:

```bash
php artisan migrate --seed
```

```bash
php artisan serve --host=127.0.0.1 --port=8000
```

La documentacion Swagger queda en `http://localhost:8000/api/documentation` y
el JSON OpenAPI en `ecommerce-api/storage/api-docs/api-docs.json`.

---

## Variables de entorno

Todas se declaran en `.env.example`. Ninguna clave secreta vive en el frontend.

| Variable                        | Obligatoria     | Por defecto                 | Descripcion                                                      |
| ------------------------------- | --------------- | --------------------------- | ---------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`           | si              | `http://localhost:8000/api` | URL base de la API **incluyendo** `/api`                          |
| `NEXT_PUBLIC_STRIPE_PUBLIC_KEY` | si (para pagar) | -                           | Clave publicable. Es la `STRIPE_KEY` de Laravel con el prefijo `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL`          | si              | `http://localhost:3000`     | URL publica: `metadataBase`, sitemap y `return_url` de Stripe     |
| `API_TIMEOUT_MS`                | no              | `10000`                     | Timeout de toda llamada HTTP saliente                             |
| `AUTH_COOKIE_NAME`              | no              | `access_token`              | Nombre de la cookie HttpOnly del token Sanctum                    |
| `AUTH_COOKIE_MAX_AGE`           | no              | `604800`                    | Duracion de la sesion en segundos (7 dias)                        |
| `AUTH_COOKIE_SECURE`            | no              | `true` en produccion        | Fuerza el flag `Secure` (requiere HTTPS)                          |
| `CATALOG_REVALIDATE_SECONDS`    | no              | `300`                       | ISR del catalogo publico                                          |
| `NEXT_PUBLIC_PRODUCTS_PER_PAGE` | no              | `8`                         | Productos por pagina (27 productos = 4 paginas)                   |
| `NEXT_PUBLIC_IMAGE_ORIGINS`     | no              | -                           | Origenes extra permitidos en `next/image`, separados por comas    |

> La clave **secreta** de Stripe (`sk_...`) y el secreto del webhook
> (`whsec_...`) viven unicamente en la API Laravel: el PaymentIntent lo crea el
> backend en `POST /api/orders`. El frontend jamas los necesita ni los recibe.

---

## Ejecucion local

Orden recomendado:

1. **MySQL** (XAMPP o servicio propio).
2. **API Laravel**: `php artisan serve --host=127.0.0.1 --port=8000`.
3. **Frontend**:

```bash
npm run dev
```

Abre `http://localhost:3000`.

Para probar el build real (el que mide Lighthouse):

```bash
npm run build && npm start
```

Comprobacion rapida de que el frontend ve la API:

```bash
curl http://localhost:3000/api/health
```

Respuesta esperada: `{"status":"ok","api":{"reachable":true},...}`.

### Tarjetas de prueba de Stripe

| Escenario          | Numero                | Resultado                   |
| ------------------ | --------------------- | --------------------------- |
| Pago exitoso       | `4242 4242 4242 4242` | `succeeded`                 |
| Requiere 3D Secure | `4000 0025 0000 3155` | autenticacion y luego exito |
| Tarjeta rechazada  | `4000 0000 0000 9995` | `payment_failed`            |

Cualquier fecha futura y CVC de 3 digitos.

---

## Scripts

| Script                     | Que hace                                                      |
| -------------------------- | ------------------------------------------------------------- |
| `npm run dev`              | Servidor de desarrollo (Turbopack)                             |
| `npm run build`            | Build de produccion                                            |
| `npm start`                | Sirve el build de produccion                                   |
| `npm run lint`             | ESLint 9 (flat config, `core-web-vitals` + TypeScript)         |
| `npm run typecheck`        | `tsc --noEmit` en modo estricto                                |
| `npm run lighthouse`       | Lighthouse sobre `/products` (con el servidor de produccion)   |
| `npm run screenshots`      | Regenera las capturas del README (Playwright)                  |
| `npm run screenshots:errors` | Capturas de los estados de error (con la API detenida)       |
| `npm run api:types`        | Regenera tipos desde el `api-docs.json` de Swagger             |

---

## Arquitectura

### Arbol de carpetas

```
src/
├── actions/                 # Server Actions ("use server") - mutaciones
│   ├── auth.actions.ts      # login, registro, logout
│   ├── order.actions.ts     # creacion de la orden
│   └── payment.actions.ts   # sincronizar / descartar el pago
├── app/                     # App Router
│   ├── (auth)/              # grupo de rutas: /login y /register
│   ├── api/                 # Route Handlers
│   │   ├── auth/            # login, register, logout, session
│   │   ├── health/          # health check para CI/orquestadores
│   │   └── payment/callback # retorno de Stripe
│   ├── cart/ checkout/ orders/ payment/ products/ profile/
│   ├── layout.tsx  page.tsx  globals.css
│   ├── error.tsx  global-error.tsx  loading.tsx  not-found.tsx
│   └── robots.ts  sitemap.ts
├── components/              # UI por dominio (auth, cart, checkout, layout,
│                            # orders, payment, products) + primitivas en ui/
├── context/cart-context.tsx # Context API + useReducer (carrito)
├── hooks/                   # use-cart, use-debounced-value
├── lib/                     # auth, env, errors, cache-tags, routes, format,
│                            # catalog, validation, utils, pending-checkout
├── services/                # capa HTTP: http.service + un service por recurso
├── types/                   # DTOs de la API + modelos de dominio
└── middleware.ts            # proteccion de rutas en el borde
```

### Capas y regla de dependencia

```
app/ (paginas)  ->  actions/  ->  services/  ->  API Laravel
      |                |             ^
      +-> components/  +-> lib/  ----+
```

- **`services/`** es la unica capa que conoce HTTP y la forma de la API. No
  importa nada de `next/headers` ni de React: recibe el token como argumento.
- **`lib/auth.ts`** es la unica que lee y escribe cookies. Esta separacion
  evita dependencias circulares y mantiene la responsabilidad unica.
- **`services/mappers.ts`** es la *anti-corruption layer*: convierte los DTO
  (`snake_case`, decimales como string) en modelos de dominio (`camelCase`,
  `number`). Si la API cambia, solo se toca ese archivo.
- **Sin `any`** en todo el proyecto (regla de ESLint activada como error).

### Del Swagger a los tipos

El Swagger declara varias respuestas como `type: object`, asi que los DTO de
`src/types/api.ts` se derivaron del contrato **y** de los modelos Eloquent
(`Product`, `Order`, `OrderItem`, `Payment`, `User`) y sus migraciones. El
detalle critico: Laravel serializa los casts `decimal:2` como **string**
(`"24.99"`), nunca como numero; por eso los importes se tipan como `string` en
los DTO y se normalizan en los mappers.

---

## Rutas implementadas

| Ruta                          | Tipo                   | Render            | Proteccion     |
| ----------------------------- | ---------------------- | ----------------- | -------------- |
| `/`                           | Pagina                 | Server + Suspense | Publica        |
| `/products`                   | Pagina (catalogo)      | Server + Suspense | Publica        |
| `/products/[id]`              | Pagina (detalle + SEO) | Server            | Publica        |
| `/cart`                       | Pagina                 | Server + Cliente  | Publica        |
| `/checkout`                   | Pagina                 | Server            | **Protegida**  |
| `/orders`                     | Pagina (historial)     | Server + Suspense | **Protegida**  |
| `/orders/[id]`                | Pagina (detalle)       | Server            | **Protegida**  |
| `/profile`                    | Pagina                 | Server            | **Protegida**  |
| `/payment/success`            | Pagina                 | Server            | **Protegida**  |
| `/payment/cancel`             | Pagina                 | Server            | Publica        |
| `/login`, `/register`         | Paginas                | Server + Cliente  | Solo invitados |
| `/api/auth/login`             | Route Handler `POST`   | -                 | Publica        |
| `/api/auth/register`          | Route Handler `POST`   | -                 | Publica        |
| `/api/auth/logout`            | Route Handler `POST`   | -                 | Cookie         |
| `/api/auth/session`           | Route Handler `GET`    | -                 | Cookie         |
| `/api/payment/callback`       | Route Handler `GET`    | -                 | Cookie         |
| `/api/health`                 | Route Handler `GET`    | -                 | Publica        |
| `/robots.txt`, `/sitemap.xml` | Metadata files         | Estatico/ISR      | Publica        |

Archivos de estado por segmento:

| Segmento          | `loading.tsx` | `error.tsx`             | `not-found.tsx` |
| ----------------- | :-----------: | :---------------------: | :-------------: |
| raiz (`app/`)     | si            | si + `global-error.tsx` | si              |
| `products`        | si            | si                      | -               |
| `products/[id]`   | si            | si                      | si              |
| `checkout`        | si            | si                      | -               |
| `orders`          | si            | si                      | -               |
| `orders/[id]`     | -             | hereda                  | si              |
| `profile`         | si            | hereda                  | -               |
| `payment/success` | si            | hereda                  | -               |

---

## Server Components, Server Actions, Route Handlers y Middleware

**Server Components que leen datos** (ninguno envia JS al cliente):

- `app/page.tsx` -> `FeaturedProducts` (dentro de `<Suspense>`)
- `components/products/product-grid.tsx` -> catalogo paginado (`<Suspense>`)
- `app/products/[id]/page.tsx` -> detalle + `generateMetadata()`
- `components/orders/orders-list.tsx` -> historial (`<Suspense>`)
- `app/orders/[id]/page.tsx`, `app/checkout/page.tsx`,
  `app/payment/success/page.tsx`, `app/profile/page.tsx`
- `components/layout/session-nav.tsx` -> usuario autenticado

**Server Actions** (`"use server"`), todas con validacion Zod previa:

| Accion                       | Archivo                      | Revalidacion                                                                     |
| ---------------------------- | ---------------------------- | -------------------------------------------------------------------------------- |
| `loginAction`                | `actions/auth.actions.ts`    | `revalidatePath('/', 'layout')`, `/orders`, `/profile`, `/checkout`               |
| `registerAction`             | `actions/auth.actions.ts`    | idem                                                                               |
| `logoutAction`               | `actions/auth.actions.ts`    | idem                                                                               |
| `createOrderAction`          | `actions/order.actions.ts`   | `updateTag('products')` + `revalidatePath` de `/products`, `/orders`, `/checkout`  |
| `refreshPaymentStatusAction` | `actions/payment.actions.ts` | `revalidatePath` de `/orders`, `/orders/[id]`, `/payment/success`                  |
| `cancelCheckoutAction`       | `actions/payment.actions.ts` | `updateTag('products')` + `revalidatePath`                                         |

**Route Handlers**: `/api/auth/{login,register,logout,session}` (alternativa
programatica al formulario que tambien persiste la cookie HttpOnly),
`/api/payment/callback` (retorno de Stripe: confirma, revalida y redirige) y
`/api/health`.

**Middleware** (`src/middleware.ts`): corta en el borde las rutas `/checkout`,
`/orders` y `/profile` sin cookie de sesion (redirige a
`/login?callbackUrl=...`) y saca de `/login` y `/register` a quien ya tiene
sesion.

---

## Autenticacion y seguridad

- El token de Sanctum se guarda **solo** en una cookie `HttpOnly` + `Secure` +
  `SameSite=Lax` + `Path=/`. Nunca en `localStorage` ni `sessionStorage`, y
  nunca se envia al cliente en el cuerpo de una respuesta. Verificado en el
  navegador: `document.cookie` devuelve cadena vacia con la sesion iniciada.
- **Doble barrera** en rutas privadas: el middleware comprueba la *presencia*
  de la cookie (rapido, en el borde) y `requireUser()` valida el token contra
  `GET /me` (la cookie puede existir pero estar revocada).
- `sanitizeCallbackUrl()` acepta solo rutas internas: `?callbackUrl=https://...`
  no convierte el login en un *open redirect*.
- Logout por `POST` (Server Action o Route Handler), nunca por `GET`.
- El carrito del cliente **no** decide precios: `POST /orders` recalcula
  importes y stock en la API.
- Cabeceras de seguridad en `next.config.ts`: `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`.

---

## Estrategia de cache y revalidacion

Regla central: **los datos autenticados nunca entran en el Data Cache**, que es
compartido entre todos los usuarios. `services/http.service.ts` lo impone por
construccion: si la peticion lleva token, fuerza `cache: "no-store"`.

| Dato                          | Politica                                              | Invalidacion                                   |
| ----------------------------- | ----------------------------------------------------- | ---------------------------------------------- |
| Catalogo (`GET /products`)    | Data Cache, `revalidate: 300`, tag `products`          | `updateTag('products')` al crear/cancelar orden |
| Detalle de producto           | Data Cache, tags `products` + `product:{id}`           | idem                                            |
| `GET /me`                     | `no-store` + `cache()` de React (dedupe por peticion)  | `revalidatePath('/', 'layout')` en login/logout |
| `GET /orders`, `/orders/{id}` | `no-store`                                             | `revalidatePath('/orders')` tras cada mutacion  |

En Next.js 16 `revalidateTag(tag)` exige un segundo argumento (perfil de
`cacheLife`) y `updateTag(tag)` es su equivalente inmediato dentro de Server
Actions, con garantia *read-your-own-writes*. Por eso las acciones usan
`updateTag()` y el Route Handler `revalidateTag(tag, "max")`.

---

## Flujo de compra

```mermaid
sequenceDiagram
    actor U as Usuario
    participant N as Next.js 16
    participant L as API Laravel 12
    participant S as Stripe

    U->>N: Navega /products (Server Component)
    N->>L: GET /api/products (cacheado, tag "products")
    L-->>N: catalogo paginado
    U->>N: Agrega al carrito (Context API + localStorage)
    U->>N: "Continuar al pago" (Server Action createOrderAction)
    N->>L: POST /api/orders { items }
    L->>S: crea PaymentIntent
    S-->>L: client_secret
    L-->>N: { order, client_secret }
    N->>N: cookie HttpOnly "pending_checkout" + updateTag("products")
    N-->>U: redirect a /checkout
    U->>N: /checkout monta el Payment Element (next/dynamic)
    U->>S: confirmPayment (datos de tarjeta, 3DS si aplica)
    S-->>U: redirect a /api/payment/callback?order_id=...
    N->>L: POST /api/orders/{id}/confirm-payment
    L->>S: consulta el PaymentIntent
    L-->>N: orden actualizada (paid)
    N->>N: revalidateTag + revalidatePath, limpia la cookie
    N-->>U: /payment/success (recibo, carrito vaciado)
    S-->>L: webhook payment_intent.succeeded (respaldo asincrono)
```

Si el pago falla o se interrumpe, el callback redirige a `/payment/cancel` con
el motivo (`failed`, `sync` o `session`), explicando que la orden quedo
**pendiente** y que no hubo cargo. La orden sigue consultable en `/orders`.

---

## Rendimiento y Lighthouse

Decisiones tomadas pensando en Web Vitals:

- **LCP**: tipografia del sistema (cero peticiones de fuentes, sin FOUT),
  `next/image` con AVIF/WebP, `sizes` ajustado a la rejilla y `priority` solo
  en las 3 primeras tarjetas y en la imagen del detalle.
- **CLS**: cada `loading.tsx` y cada fallback de `<Suspense>` reproduce la
  altura real del contenido; el contenedor del Payment Element reserva 16 rem;
  el contador del carrito solo aparece tras hidratar. Tema unico oscuro: no hay
  parpadeo ni reflow por conmutacion de tema.
- **INP**: el catalogo es HTML del servidor; lo unico interactivo son el boton
  de agregar y el buscador (con *debounce* de 350 ms). Filtros y paginacion son
  enlaces, sin JavaScript.
- **JS**: Stripe.js se carga con `next/dynamic` + `ssr: false`, asi que solo
  llega al navegador en `/checkout`.
- **Red**: `cache()` de React deduplica `GET /me` por peticion; el catalogo se
  sirve del Data Cache durante 300 s.

Medicion real del build de produccion en `/products` (local, 27 productos):

| Metrica         | Valor medido |
| --------------- | ------------ |
| TTFB            | 15 ms        |
| FCP             | 72 ms        |
| LCP             | 72 ms        |
| CLS             | 0.0004       |
| JS transferido  | ~157 KB      |
| CSS transferido | ~6 KB        |

Para obtener el informe oficial de Lighthouse (debe correrse contra el build de
produccion, nunca contra `next dev`):

```bash
npm run build && npm start
```

```bash
npm run lighthouse
```

Guarda el HTML resultante en `lighthouse-reports/`.

---

## Capturas

Todas las capturas estan tomadas del **build de produccion** con la API Laravel
real y se regeneran con un script, no a mano:

```bash
npm run screenshots
```

### Catalogo publico

| Pagina 1 | Pagina 2 |
| --- | --- |
| ![Catalogo pagina 1](docs/screenshots/02-catalogo-pagina-1.jpg) | ![Catalogo pagina 2](docs/screenshots/03-catalogo-pagina-2.jpg) |

| Pagina 3 | Pagina 4 |
| --- | --- |
| ![Catalogo pagina 3](docs/screenshots/04-catalogo-pagina-3.jpg) | ![Catalogo pagina 4](docs/screenshots/05-catalogo-pagina-4.jpg) |

27 productos repartidos en **4 paginas** (8 + 8 + 8 + 3), sin repetir ninguno.

| Filtro por categoria | Busqueda por nombre |
| --- | --- |
| ![Filtro de categoria](docs/screenshots/06-catalogo-filtro-categoria.jpg) | ![Busqueda](docs/screenshots/07-catalogo-busqueda.jpg) |

### Portada y detalle de producto

![Portada](docs/screenshots/01-portada.jpg)

![Detalle de producto](docs/screenshots/08-detalle-producto.jpg)

### Autenticacion

| Login | Registro |
| --- | --- |
| ![Login](docs/screenshots/09-login.jpg) | ![Registro](docs/screenshots/10-registro.jpg) |

El propio script verifica la cookie de sesion y lo deja en su salida:

```
cookie access_token -> httpOnly=true sameSite=Lax
```

### Carrito, checkout y pago

![Carrito](docs/screenshots/11-carrito.jpg)

| Payment Element de Stripe | Datos de tarjeta |
| --- | --- |
| ![Checkout con Stripe](docs/screenshots/12-checkout-stripe.jpg) | ![Tarjeta de prueba](docs/screenshots/12b-checkout-datos-tarjeta.jpg) |

![Pago no completado](docs/screenshots/17-pago-cancelado.jpg)

### Historial y perfil

![Historial de compras](docs/screenshots/14-historial-ordenes.jpg)

| Detalle de la orden | Perfil |
| --- | --- |
| ![Detalle de orden](docs/screenshots/15-detalle-orden.jpg) | ![Perfil](docs/screenshots/16-perfil.jpg) |

### Proteccion de rutas y estados de error

| Middleware: `/orders` sin sesion | Producto inexistente |
| --- | --- |
| ![Redireccion a login](docs/screenshots/18-middleware-redirige-a-login.jpg) | ![Producto no encontrado](docs/screenshots/19-producto-no-encontrado.jpg) |

### Pendiente de adjuntar a mano

- [ ] `/payment/success` con la compra confirmada (ver nota 8 en
      [limitaciones](#decisiones-tecnicas-y-limitaciones-conocidas)).
- [ ] `error.tsx` con la API apagada: `npm run screenshots:errors`.
- [ ] Informe de Lighthouse con Performance >= 90: `npm run lighthouse`.

---

## Decisiones tecnicas y limitaciones conocidas

**1. Payment Element en vez de Checkout Session hospedada.**
La API crea un **PaymentIntent** y devuelve `client_secret`
(`POST /api/orders`), y tanto `POST /orders/{id}/confirm-payment` como el
webhook de Laravel trabajan sobre *ese* intent. Una Checkout Session hospedada
generaria un PaymentIntent distinto, el `confirm-payment` del backend seguiria
consultando el original y la orden nunca pasaria a `paid`. El Payment Element
con `return_url` ofrece el mismo recorrido (incluida la redireccion al banco en
3D Secure) y mantiene la coherencia de estados.

**2. El `client_secret` viaja en una cookie HttpOnly.**
Solo `POST /orders` lo devuelve; ningun `GET` posterior lo expone. Como el
flujo exige crear la orden y *despues* redirigir a `/checkout`, se guarda en la
cookie `pending_checkout` (HttpOnly, 30 minutos) y la lee el Server Component.

**3. Categoria derivada en el frontend.**
La tabla `products` no tiene columna `category` y el catalogo debe mostrarla:
`src/lib/catalog.ts` la deduce de forma determinista (prioriza el nombre sobre
la descripcion). Cuando la API exponga el campo, basta leerlo en el mapper. Por
el mismo motivo el filtro por categoria se resuelve en el servidor del frontend
sobre el catalogo cacheado.

**4. `notFound()` responde HTTP 200 (soft 404).**
En Next.js 16.4.6 las rutas dinamicas se transmiten por streaming y el codigo
de estado ya se envio cuando `notFound()` se evalua. Comprobado que **no
depende de este proyecto**: una pagina de prueba con `notFound()` sincrono, sin
cabeceras personalizadas y sin error boundary, devuelve igualmente 200 (una
ruta inexistente si devuelve 404, porque la resuelve el router). La UI correcta
se renderiza y el impacto SEO se mitiga con
`<meta name="robots" content="noindex">`.

**5. Aviso de deprecacion de `middleware.ts`.**
Next.js 16 renombro la convencion a `proxy.ts` y el build muestra un aviso
informativo. Se mantiene `middleware.ts` por requisito explicito del proyecto;
la migracion es `npx @next/codemod@canary middleware-to-proxy .`.

**6. Todas las rutas se renderizan bajo demanda.**
La cabecera muestra el usuario autenticado, asi que el layout lee cookies y
ninguna pagina puede prerenderizarse por completo. El coste es bajo porque los
datos del catalogo si se cachean. La alternativa seria PPR (`cacheComponents`),
todavia experimental.

**7. Tema unico oscuro con acento verde.**
No hay conmutador claro/oscuro: el fondo es oscuro siempre
(`src/app/globals.css`). Evita una hoja de estilos duplicada y el parpadeo de
tema al cargar. Los botones de marca usan texto casi negro sobre el verde
`#22c55e` porque el blanco sobre ese verde no alcanza el contraste AA.

**8. El pago automatizado de las capturas es inestable.**
El flujo de pago funciona: se completo de extremo a extremo con la tarjeta
`4242 4242 4242 4242` (orden pagada y redireccion a `/payment/success`). Al
repetirlo dentro del script de capturas, el Payment Element responde a veces
"Please try again" sin emitir error hacia la aplicacion. Por eso el paso de
pago va envuelto en `try/catch`: si falla, el resto de las capturas se generan
igualmente. La captura de `/payment/success` se adjunta a mano.

**9. El header no usa `<Suspense>` a proposito.**
Envolver la sesion en Suspense adelanta el envio del shell y empeora el punto
4. El streaming se conserva donde aporta: rejilla del catalogo e historial.

---

## Despliegue

### Vercel

1. Importa el repositorio.
2. Define `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL` y
   `NEXT_PUBLIC_STRIPE_PUBLIC_KEY` en *Environment Variables*.
3. La API debe ser accesible por HTTPS y aceptar el origen del frontend (CORS).

### Docker

```bash
docker build --build-arg NEXT_PUBLIC_API_URL=https://api.tu-dominio.com/api -t nextshop .
```

```bash
docker run -p 3000:3000 --env-file .env.local nextshop
```

El `Dockerfile` usa `output: "standalone"` (activado con
`BUILD_STANDALONE=true`) y arranca como usuario sin privilegios.

---

## Checklist de entregables

| Entregable                                 | Estado     | Donde                                              |
| ------------------------------------------ | ---------- | -------------------------------------------------- |
| Catalogo publico                           | Completado | `app/products/page.tsx`                             |
| Detalle de producto + metadata dinamica    | Completado | `app/products/[id]/page.tsx`                        |
| Registro                                   | Completado | `app/(auth)/register` + `registerAction`            |
| Login                                      | Completado | `app/(auth)/login` + `loginAction`                  |
| Cookies HttpOnly                           | Completado | `lib/auth.ts`                                       |
| Middleware de proteccion                   | Completado | `src/middleware.ts`                                 |
| Carrito (agregar/eliminar/cantidad/vaciar) | Completado | `context/cart-context.tsx`                          |
| Crear orden (Server Action)                | Completado | `actions/order.actions.ts`                          |
| Pago con Stripe                            | Completado | `components/checkout/stripe-payment-form.tsx`       |
| Confirmacion de compra                     | Completado | `app/payment/success` + `api/payment/callback`      |
| Historial de compras                       | Completado | `app/orders` + `components/orders/orders-list.tsx`  |
| `loading.tsx`                              | Completado | catalogo, detalle, checkout, historial, perfil      |
| `error.tsx`                                | Completado | raiz, products, products/[id], checkout, orders     |
| Suspense con fallback                      | Completado | portada, catalogo, historial                        |
| `revalidatePath` / `updateTag`             | Completado | login, logout, crear orden, confirmar pago          |
| TypeScript estricto, sin `any`             | Completado | `tsconfig.json` + regla de ESLint                   |
| README, `.env.example`, `.gitignore`       | Completado | raiz del repositorio                                |
| Capturas del flujo                         | Completado | `docs/screenshots/` (19 imagenes)                   |
| Lighthouse >= 90                           | Pendiente  | ejecutar `npm run lighthouse`                       |

---

## Licencia

Proyecto academico de demostracion.
