"use client";

import { useActionState } from "react";

import { refreshPaymentStatusAction } from "@/actions/payment.actions";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { IDLE_FORM_STATE, type FormState } from "@/types/common";

export interface RefreshStatusFormProps {
  orderId: number;
}

/**
 * Boton "Actualizar estado del pago".
 *
 * Util cuando el PaymentIntent quedo en `processing`: fuerza la consulta a
 * Stripe sin esperar al webhook y muestra el resultado al usuario.
 */
export function RefreshStatusForm({ orderId }: RefreshStatusFormProps) {
  const [state, formAction] = useActionState<FormState, FormData>(
    refreshPaymentStatusAction,
    IDLE_FORM_STATE,
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />

      {state.status === "error" ? (
        <Alert variant="error">{state.message}</Alert>
      ) : null}

      {state.status === "success" ? (
        <Alert variant="success">{state.message}</Alert>
      ) : null}

      <SubmitButton variant="secondary" pendingLabel="Consultando a Stripe...">
        Actualizar estado del pago
      </SubmitButton>
    </form>
  );
}
