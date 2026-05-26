import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Email invalido"),
  password: z.string().min(8, "Senha invalida")
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Nome obrigatorio").max(120, "Nome muito longo").optional(),
    email: z.string().trim().email("Email invalido").optional(),
    currentPassword: z.string().min(8).optional(),
    newPassword: z.string().min(8, "Nova senha deve ter pelo menos 8 caracteres").optional()
  })
  .refine((payload) => !(payload.newPassword && !payload.currentPassword), {
    message: "Informe a senha atual para alterar a senha",
    path: ["currentPassword"]
  });
