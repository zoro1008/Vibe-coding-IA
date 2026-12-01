"use client";

import Link from "next/link";
import { useActionState } from "react";

import { createOrderAction } from "@/actions/order.actions";
import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { useCart } from "@/hooks/use-cart";
import { CALLBACK_URL_PARAM, ROUTES } from "@/lib/routes";
import { IDLE_FORM_STATE, type FormState } from "@/types/common";

export interface CreateOrderFormProps {
  /** Resuelto en el servidor: decide si se puede comprar o hay que entrar. */
  isAuthenticated: boolean;
}

/**
 * Formulario que dispara la Server Action `createOrderAction`.
 *
 * El carrito vive en el cliente (Context API), asi que viaja a la accion como
 * JSON en un campo oculto. La accion lo re-valida con Zod y es la API quien
 * recalcula precios y stock: el cliente nunca decide cuanto se cobra.
 */
export function CreateOrderForm({ isAuthenticated }: CreateOrderFormProps) {
  const { items, itemCount } = useCart();
  const [state, formAction] = useActionState<FormState, FormData>(
    createOrderAction,
    IDLE_FORM_STATE,
  );

  if (!isAuthenticated) {
    return (
      <div className="space-y-3">
        <Alert variant="info" title="Inicia sesion para comprar">
          Necesitas una cuenta para generar la orden y pagar de forma segura.
          Tu carrito se conserva.
        </Alert>

        <Link
          href={`${ROUTES.login}?${CALLBACK_URL_PARAM}=${encodeURIComponent(ROUTES.cart)}`}
          className={buttonClasses("primary", "lg", "w-full")}
        >
          Iniciar sesion y continuar
        </Link>

        <Link
          href={`${ROUTES.register}?${CALLBACK_URL_PARAM}=${encodeURIComponent(ROUTES.cart)}`}
          className={buttonClasses("secondary", "md", "w-full")}
        >
          Crear una cuenta
        </Link>
      </div>
    );
  }

  const payload = JSON.stringify(
    items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
    })),
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="items" value={payload} />

      {state.status === "error" ? (
        <Alert variant="error" title="No pudimos crear tu orden">
          {state.message}
        </Alert>
      ) : null}

      <SubmitButton
        size="lg"
        className="w-full"
        pendingLabel="Creando tu orden..."
        disabled={itemCount === 0}
      >
        Continuar al pago
      </SubmitButton>

      <p className="text-center text-xs text-ink-subtle">
        Al continuar se crea tu orden y se reserva el stock. El cobro se realiza
        en el siguiente paso con Stripe.
      </p>
    </form>
  );
}
