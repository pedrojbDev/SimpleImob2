import { z } from "zod";
import { LeadStatus } from "@prisma/client";
import { queryBooleanSchema } from "@/lib/validation/common";

export const pipelineQuerySchema = z.object({
  includeClosed: queryBooleanSchema.default(false)
});

export const pipelineMoveSchema = z.object({
  status: z.nativeEnum(LeadStatus)
});
