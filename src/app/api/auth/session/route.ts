import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";

/**
 * `GET /api/auth/session`
 *
 * Expone al usuario de la cookie HttpOnly sin revelar el token. Permite que
 * cualquier cliente (o una prueba E2E) compruebe si la sesion sigue viva.
 *
 * `no-store` explicito: una respuesta por usuario nunca debe quedar en una
 * cache intermedia.
 */
export async function GET(): Promise<NextResponse> {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { user: null, authenticated: false },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { user, authenticated: true },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
