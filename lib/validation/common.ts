import { z } from "zod";

export const cuidSchema = z.string().cuid();

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  includeArchived: z
    .preprocess((value) => {
      if (value === "true" || value === true) return true;
      if (value === "false" || value === false || value === undefined) return false;
      return value;
    }, z.boolean())
    .optional()
    .default(false)
});

export function parseDateOrNull(value: string | null | undefined) {
  if (!value) {
    return null;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

export const phoneSchema = z
  .string({ required_error: "Telefone e obrigatorio" })
  .min(8, "Telefone invalido")
  .max(30, "Telefone invalido");

export const optionalMoneySchema = z.coerce.number().min(0).optional().nullable();
export const requiredMoneySchema = z.coerce.number().min(0.01);

export const queryBooleanSchema = z.preprocess((value) => {
  if (value === "true" || value === true) return true;
  if (value === "false" || value === false || value === undefined) return false;
  return value;
}, z.boolean());
