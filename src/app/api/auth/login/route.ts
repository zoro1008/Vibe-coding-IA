import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { setAuthCookie } from "@/lib/auth";
import { REVALIDATE_PATHS } from "@/lib/cache-tags";
import { isApiError, toUserMessage } from "@/lib/errors";
import { collectFieldErrors, loginSchema } from "@/lib/validation";
import { login } from "@/services/auth.service";

/**
 * `POST /api/auth/login`
 *
 * Alternativa programatica al formulario con Server Action (requisito:
 * "Route Handlers o Middleware" para persistir el token). Util para clientes
 * que no son el `<form>` de la app: pruebas automatizadas, Postman o una app
 * movil que comparta este BFF.
 *
 * Devuelve SOLO el usuario: el token viaja exclusivamente en la cookie
 * HttpOnly y jamas en el cuerpo de la respuesta.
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

  const parsed = loginSchema.safeParse(payload);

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
    const { user, token } = await login(parsed.data);

    await setAuthCookie(token);
    revalidatePath(REVALIDATE_PATHS.home, "layout");

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    const status = isApiError(error) ? (error.status || 502) : 500;

    return NextResponse.json(
      { message: toUserMessage(error, "No pudimos iniciar la sesion.") },
      { status },
    );
  }
}
