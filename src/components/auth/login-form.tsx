"use client";

import Link from "next/link";
import { useActionState } from "react";

import { loginAction } from "@/actions/auth.actions";
import { Alert } from "@/components/ui/alert";
import { TextField } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { CALLBACK_URL_PARAM, ROUTES } from "@/lib/routes";
import { IDLE_FORM_STATE, type FormState } from "@/types/common";

export interface LoginFormProps {
  /** Destino al que volver tras iniciar sesion (validado en el servidor). */
  callbackUrl: string;
}

/**
 * Formulario de inicio de sesion.
 *
 * `useActionState` conecta el `<form>` con la Server Action: la validacion y
 * la escritura de la cookie HttpOnly ocurren en el servidor, y el token nunca
 * pasa por JavaScript del cliente.
 */
export function LoginForm({ callbackUrl }: LoginFormProps) {
  const [state, formAction] = useActionState<FormState, FormData>(
    loginAction,
    IDLE_FORM_STATE,
  );

  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      {state.status === "error" && !fieldErrors ? (
        <Alert variant="error" title="No pudimos iniciar tu sesion">
          {state.message}
        </Alert>
      ) : null}

      <TextField
        label="Correo electronico"
        name="email"
        type="email"
        autoComplete="email"
        required
        placeholder="jane@example.com"
        errors={fieldErrors?.email}
      />

      <TextField
        label="Contrasena"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        placeholder="••••••••"
        errors={fieldErrors?.password}
      />

      <SubmitButton size="lg" className="w-full" pendingLabel="Entrando...">
        Iniciar sesion
      </SubmitButton>

      <p className="text-center text-sm text-ink-muted">
        No tienes cuenta?{" "}
        <Link
          href={`${ROUTES.register}?${CALLBACK_URL_PARAM}=${encodeURIComponent(callbackUrl)}`}
          className="font-medium text-brand hover:underline"
        >
          Registrate
        </Link>
      </p>
    </form>
  );
}
