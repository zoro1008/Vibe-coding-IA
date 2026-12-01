/** Modelo de dominio del usuario autenticado. */
export interface User {
  id: number;
  name: string;
  email: string;
  emailVerifiedAt: string | null;
  createdAt: string;
}

/** Sesion resuelta en el servidor a partir de la cookie HttpOnly. */
export interface Session {
  user: User;
}
