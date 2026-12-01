import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ROUTES } from "@/lib/routes";

export default function OrderNotFound() {
  return (
    <div className="py-8">
      <EmptyState
        icon="🧾"
        title="No encontramos esta orden"
        description="La orden no existe o no pertenece a tu cuenta."
        action={
          <Link href={ROUTES.orders} className={buttonClasses("primary")}>
            Ver mis compras
          </Link>
        }
      />
    </div>
  );
}
