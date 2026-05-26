import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { AppError, isAppError } from "@/lib/api/errors";
import { fail } from "@/lib/api/response";

export function toDecimalOrNull(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return null;
  }
  return new Prisma.Decimal(value);
}

export function mapZodError(error: ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}

export async function handleRoute<T>(fn: () => Promise<T>) {
  try {
    return await fn();
  } catch (error) {
    if (isAppError(error)) {
      return fail(error.status, error.code, error.message, error.details);
    }

    if (error instanceof ZodError) {
      return fail(400, "VALIDATION_ERROR", "Dados invalidos", mapZodError(error));
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return fail(409, "DUPLICATE_RECORD", "Registro duplicado", error.meta);
      }
      return fail(400, "DATABASE_ERROR", "Erro de banco de dados", error.meta);
    }

    return fail(500, "INTERNAL_ERROR", "Erro interno inesperado");
  }
}

export function assert(condition: unknown, error: AppError) {
  if (!condition) {
    throw error;
  }
}
