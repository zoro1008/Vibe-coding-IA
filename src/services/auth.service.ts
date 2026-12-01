import { apiFetch } from "@/services/http.service";
import { toUser } from "@/services/mappers";
import type {
  AuthResponseDto,
  LoginRequestDto,
  LogoutResponseDto,
  RegisterRequestDto,
  UserDto,
} from "@/types/api";
import type { User } from "@/types/user";

/**
 * Autenticacion contra la API (Laravel Sanctum).
 *
 * Endpoints (Swagger):
 *   POST /register
 *   POST /login
 *   POST /logout   (protegido)
 *   GET  /me       (protegido)
 *
 * Este modulo NO toca cookies ni `next/headers`: recibe y devuelve datos. La
 * persistencia del token es responsabilidad de `src/lib/auth.ts` (SRP) y evita
 * dependencias circulares entre lib y services.
 */

export interface AuthResult {
  user: User;
  token: string;
}

export async function login(credentials: LoginRequestDto): Promise<AuthResult> {
  const dto = await apiFetch<AuthResponseDto>("/login", {
    method: "POST",
    body: credentials,
  });

  return { user: toUser(dto.user), token: dto.token };
}

export async function register(
  input: RegisterRequestDto,
): Promise<AuthResult> {
  const dto = await apiFetch<AuthResponseDto>("/register", {
    method: "POST",
    body: input,
  });

  return { user: toUser(dto.user), token: dto.token };
}

/** Revoca el token actual en el servidor. */
export async function logout(token: string): Promise<void> {
  await apiFetch<LogoutResponseDto>("/logout", {
    method: "POST",
    token,
  });
}

/** Usuario del token. Lanza `ApiError` 401 si el token ya no es valido. */
export async function fetchCurrentUser(token: string): Promise<User> {
  const dto = await apiFetch<UserDto>("/me", { token });

  return toUser(dto);
}
