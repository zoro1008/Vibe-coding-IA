import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { clearAuthCookie, getAuthToken } from "@/lib/auth";
import { REVALIDATE_PATHS } from "@/lib/cache-tags";
import { logout } from "@/services/auth.service";

/**
 * `POST /api/auth/logout`
 *
 * Revoca el token en la API y borra la cookie. Solo acepta POST: un GET seria
 * invocable desde un `<img src>` ajeno (CSRF de cierre de sesion).
 */
export async function POST(): Promise<NextResponse> {
  const token = await getAuthToken();

  if (token) {
    try {
      await logout(token);
    } catch {
      // Aunque la API falle, la cookie local debe desaparecer.
    }
  }

  await clearAuthCookie();
  revalidatePath(REVALIDATE_PATHS.home, "layout");
  revalidatePath(REVALIDATE_PATHS.orders);

  return NextResponse.json({ message: "Sesion cerrada." }, { status: 200 });
}
