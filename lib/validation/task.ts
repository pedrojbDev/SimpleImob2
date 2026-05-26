import { TaskPriority, TaskStatus } from "@prisma/client";
import { z } from "zod";
import { cuidSchema, paginationQuerySchema, queryBooleanSchema } from "@/lib/validation/common";

export const taskPayloadSchema = z.object({
  leadId: cuidSchema.optional().nullable(),
  propertyId: cuidSchema.optional().nullable(),
  title: z.string().trim().min(2, "Titulo obrigatorio").max(180),
  description: z.string().trim().max(1200).optional().nullable(),
  dueAt: z.string().datetime({ message: "Data de vencimento invalida" }),
  priority: z.nativeEnum(TaskPriority).default(TaskPriority.medium),
  status: z.nativeEnum(TaskStatus).default(TaskStatus.pending)
});

export const taskListQuerySchema = paginationQuerySchema.extend({
  status: z.nativeEnum(TaskStatus).optional(),
  includeDone: queryBooleanSchema.default(false),
  dueToday: queryBooleanSchema.default(false),
  overdue: queryBooleanSchema.default(false)
});
