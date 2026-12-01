"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  clearAuthCookie,
  getAuthToken,
  setAuthCookie,
} from "@/lib/auth";
import { REVALIDATE_PATHS } from "@/lib/cache-tags";
import {
  apiErrorToFormState,
  errorFormState,
  formValue,
} from "@/lib/form-state";
import { ROUTES, sanitizeCallbackUrl } from "@/lib/routes";
import {
  collectFieldErrors,
  firstFieldErrorMessage,
  loginSchema,
  registerSchema,
} from "@/lib/validation";
import * as authService from "@/services/auth.service";
import type { FormState } from "@/types/common";

/**
 * Server Actions de autenticacion.
 *
 * Flujo: validar -> llamar a la API -> guardar el token en cookie HttpOnly ->
 * invalidar las rutas que dependen de la sesion -> redirigir.
 *
 * `redirect()` se invoca SIEMPRE fuera del `try/catch`, porque internamente
 * lanza una excepcion de control de flujo que no debe confundirse con un error.
 */

/** Refresca todo lo que cambia al entrar o salir de la sesion. */
function revalidateSessionScopedPaths(): void {
  // El layout raiz pinta el header con el usuario y el enlace a "Mis compras".
  revalidatePath(REVALIDATE_PATHS.home, "layout");
  revalidatePath(REVALIDATE_PATHS.orders);
  revalidatePath(REVALIDATE_PATHS.profile);
  revalidatePath(REVALIDATE_PATHS.checkout);
}

export async function loginAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
  });

  if (!parsed.success) {
    const fieldErrors = collectFieldErrors(parsed.error);

    return errorFormState(
      firstFieldErrorMessage(fieldErrors, "Revisa los datos ingresados."),
      fieldErrors,
    );
  }

  const callbackUrl = sanitizeCallbackUrl(
    formValue(formData, "callbackUrl"),
    ROUTES.home,
  );

  let token: string;

  try {
    const result = await authService.login(parsed.data);
    token = result.token;
  } catch (error) {
    return apiErrorToFormState(
      error,
      "No pudimos iniciar tu sesion. Verifica tu correo y contrasena.",
    );
  }

  await setAuthCookie(token);
  revalidateSessionScopedPaths();

  redirect(callbackUrl);
}

export async function registerAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    name: formValue(formData, "name"),
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
    password_confirmation: formValue(formData, "password_confirmation"),
  });

  if (!parsed.success) {
    const fieldErrors = collectFieldErrors(parsed.error);

    return errorFormState(
      firstFieldErrorMessage(fieldErrors, "Revisa los datos ingresados."),
      fieldErrors,
    );
  }

  const callbackUrl = sanitizeCallbackUrl(
    formValue(formData, "callbackUrl"),
    ROUTES.products,
  );

  let token: string;

  try {
    // La API ya devuelve un token al registrarse: no hace falta un segundo
    // viaje a /login.
    const result = await authService.register(parsed.data);
    token = result.token;
  } catch (error) {
    return apiErrorToFormState(
      error,
      "No pudimos crear tu cuenta. Intentalo de nuevo.",
    );
  }

  await setAuthCookie(token);
  revalidateSessionScopedPaths();

  redirect(callbackUrl);
}

/**
 * Cierra la sesion: revoca el token en la API y borra la cookie.
 * Se usa como `action` de un `<form>`, por lo que funciona incluso sin JS.
 */
export async function logoutAction(): Promise<void> {
  const token = await getAuthToken();

  if (token) {
    try {
      await authService.logout(token);
    } catch {
      // Si la API no responde igualmente se borra la cookie local: lo
      // importante es que el navegador deje de tener sesion.
    }
  }

  await clearAuthCookie();
  revalidateSessionScopedPaths();

  redirect(ROUTES.home);
}
