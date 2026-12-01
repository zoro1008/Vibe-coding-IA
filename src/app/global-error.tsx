"use client";

/**
 * Ultimo recurso: captura errores lanzados en el propio `layout.tsx` raiz.
 * Debe renderizar sus propias etiquetas `<html>` y `<body>` porque sustituye
 * al layout completo. Por eso lleva estilos en linea (la hoja de Tailwind
 * podria no haberse aplicado todavia).
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es" style={{ colorScheme: "dark" }}>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
          background: "#070f0c",
          color: "#eef7f1",
        }}
      >
        <main style={{ maxWidth: "32rem", padding: "2rem", textAlign: "center" }}>
          <h1 style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>
            La aplicacion no pudo iniciarse
          </h1>

          <p style={{ color: "#a3b8ac", marginBottom: "1.5rem" }}>
            Ocurrio un error critico. Recarga la pagina; si persiste, revisa que
            la API este disponible.
            {error.digest ? ` (Ref: ${error.digest})` : ""}
          </p>

          <button
            type="button"
            onClick={reset}
            style={{
              height: "2.75rem",
              padding: "0 1.5rem",
              borderRadius: "0.5rem",
              border: "none",
              background: "#22c55e",
              color: "#04140c",
              fontSize: "0.875rem",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Reintentar
          </button>
        </main>
      </body>
    </html>
  );
}
