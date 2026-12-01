import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { setAuthCookie } from "@/lib/auth";
import { REVALIDATE_PATHS } from "@/lib/cache-tags";
import { isApiError, toUserMessage } from "@/lib/errors";
import { collectFieldErrors, registerSchema } from "@/lib/validation";
import { register } from "@/services/auth.service";

/**
 * `POST /api/auth/register`
 *
 * Registra al cliente en la API Laravel y abre la sesion guardando el token
 * que devuelve `POST /register` en la cookie HttpOnly.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { message: "El cuerpo de la peticion debe ser JSON valido." },
      { status: 400 },
    );
  }

  const parsed = registerSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        message: "Datos invalidos.",
        errors: collectFieldErrors(parsed.error),
      },
      { status: 422 },
    );
  }

  try {
    const { user, token } = await register(parsed.data);

    await setAuthCookie(token);
    revalidatePath(REVALIDATE_PATHS.home, "layout");

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    // 422 de Laravel (correo duplicado) se reenvia tal cual, con sus errores
    // por campo, para que el cliente pueda pintarlos.
    if (isApiError(error) && error.isValidationError) {
      return NextResponse.json(
        {
          message: error.message,
          ...(error.fieldErrors ? { errors: error.fieldErrors } : {}),
        },
        { status: 422 },
      );
    }

    const status = isApiError(error) ? (error.status || 502) : 500;

    return NextResponse.json(
      { message: toUserMessage(error, "No pudimos crear la cuenta.") },
      { status },
    );
  }
}
