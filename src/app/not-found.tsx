import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl space-y-5 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand">
        Error 404
      </p>

      <h1 className="text-3xl font-bold tracking-tight text-ink">
        No encontramos esta pagina
      </h1>

      <p className="text-ink-muted">
        Es posible que el enlace haya cambiado o que el producto ya no este
        disponible en el catalogo.
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        <Link href={ROUTES.products} className={buttonClasses("primary")}>
          Ver catalogo
        </Link>
        <Link href={ROUTES.home} className={buttonClasses("secondary")}>
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
