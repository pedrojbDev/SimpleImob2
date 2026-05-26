import { ActivityType } from "@prisma/client";
import { z } from "zod";

export const activityPayloadSchema = z.object({
  activityType: z.nativeEnum(ActivityType),
  description: z.string().trim().min(2, "Descricao obrigatoria").max(2000),
  activityAt: z.string().datetime().optional()
});
