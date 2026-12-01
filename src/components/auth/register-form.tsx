"use client";

import Link from "next/link";
import { useActionState } from "react";

import { registerAction } from "@/actions/auth.actions";
import { Alert } from "@/components/ui/alert";
import { TextField } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { CALLBACK_URL_PARAM, ROUTES } from "@/lib/routes";
import { IDLE_FORM_STATE, type FormState } from "@/types/common";

export interface RegisterFormProps {
  callbackUrl: string;
}

/**
 * Registro de cliente.
 *
 * La API devuelve un token junto con el usuario (`POST /register`), asi que al
 * completar el registro la sesion queda abierta directamente: un viaje menos.
 */
export function RegisterForm({ callbackUrl }: RegisterFormProps) {
  const [state, formAction] = useActionState<FormState, FormData>(
    registerAction,
    IDLE_FORM_STATE,
  );

  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      {state.status === "error" && !fieldErrors ? (
        <Alert variant="error" title="No pudimos crear tu cuenta">
          {state.message}
        </Alert>
      ) : null}

      <TextField
        label="Nombre completo"
        name="name"
        type="text"
        autoComplete="name"
        required
        placeholder="Jane Doe"
        errors={fieldErrors?.name}
      />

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
        autoComplete="new-password"
        required
        minLength={8}
        hint="Minimo 8 caracteres."
        errors={fieldErrors?.password}
      />

      <TextField
        label="Confirmar contrasena"
        name="password_confirmation"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        errors={fieldErrors?.password_confirmation}
      />

      <SubmitButton size="lg" className="w-full" pendingLabel="Creando cuenta...">
        Crear cuenta
      </SubmitButton>

      <p className="text-center text-sm text-ink-muted">
        Ya tienes cuenta?{" "}
        <Link
          href={`${ROUTES.login}?${CALLBACK_URL_PARAM}=${encodeURIComponent(callbackUrl)}`}
          className="font-medium text-brand hover:underline"
        >
          Inicia sesion
        </Link>
      </p>
    </form>
  );
}
