import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ROUTES } from "@/lib/routes";

/** Se renderiza cuando la API responde 404 para el producto solicitado. */
export default function ProductNotFound() {
  return (
    <div className="py-8">
      <EmptyState
        icon="🔎"
        title="Este producto ya no esta disponible"
        description="Pudo haberse retirado del catalogo o el enlace es incorrecto."
        action={
          <Link href={ROUTES.products} className={buttonClasses("primary")}>
            Ver productos disponibles
          </Link>
        }
      />
    </div>
  );
}
