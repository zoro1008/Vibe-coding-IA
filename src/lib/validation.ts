import { z } from "zod";

import type { FieldErrors } from "@/types/common";

/**
 * Esquemas de validacion compartidos.
 *
 * Se valida SIEMPRE en el servidor (dentro de las Server Actions) antes de
 * llamar a la API: el `required`/`minlength` del HTML es solo una ayuda de UX.
 * Las reglas son espejo de los FormRequest de Laravel
 * (`RegisterRequest`, `LoginRequest`, `StoreOrderRequest`).
 */

const emailField = z
  .string({ message: "El correo electronico es obligatorio." })
  .trim()
  .toLowerCase()
  .min(1, "El correo electronico es obligatorio.")
  .max(255, "El correo electronico es demasiado largo.")
  .pipe(z.email({ message: "Ingresa un correo electronico valido." }));

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string({ message: "La contrasena es obligatoria." })
    .min(1, "La contrasena es obligatoria."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string({ message: "El nombre es obligatorio." })
      .trim()
      .min(2, "El nombre debe tener al menos 2 caracteres.")
      .max(255, "El nombre no puede exceder 255 caracteres."),
    email: emailField,
    // `min:8` + `confirmed` en RegisterRequest.
    password: z
      .string({ message: "La contrasena es obligatoria." })
      .min(8, "La contrasena debe tener al menos 8 caracteres.")
      .max(255, "La contrasena es demasiado larga."),
    password_confirmation: z
      .string({ message: "Confirma tu contrasena." })
      .min(1, "Confirma tu contrasena."),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Las contrasenas no coinciden.",
    path: ["password_confirmation"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

export const orderItemSchema = z.object({
  product_id: z
    .number({ message: "Producto invalido." })
    .int("Producto invalido.")
    .positive("Producto invalido."),
  quantity: z
    .number({ message: "Cantidad invalida." })
    .int("La cantidad debe ser un numero entero.")
    .min(1, "La cantidad minima es 1.")
    .max(99, "La cantidad maxima por producto es 99."),
});

export const createOrderSchema = z.object({
  items: z
    .array(orderItemSchema)
    .min(1, "Tu carrito esta vacio.")
    .max(50, "No puedes comprar mas de 50 productos distintos a la vez."),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

/** Contenido de la cookie temporal que enlaza la orden con el pago. */
export const pendingCheckoutSchema = z.object({
  orderId: z.number().int().positive(),
  clientSecret: z.string().min(1).nullable(),
});

export type PendingCheckout = z.infer<typeof pendingCheckoutSchema>;

/**
 * Convierte los issues de Zod al mismo formato `Record<campo, string[]>` que
 * devuelve Laravel, para que la UI trate ambos origenes de error igual.
 */
export function collectFieldErrors(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "form";
    const existing = fieldErrors[key];

    if (existing) {
      existing.push(issue.message);
    } else {
      fieldErrors[key] = [issue.message];
    }
  }

  return fieldErrors;
}

/** Primer mensaje de error disponible, para el resumen del formulario. */
export function firstFieldErrorMessage(
  fieldErrors: FieldErrors,
  fallback: string,
): string {
  for (const messages of Object.values(fieldErrors)) {
    const [first] = messages;
    if (first) return first;
  }

  return fallback;
}
