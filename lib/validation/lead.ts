import { LeadInterestType, LeadStatus, LeadTemperature, PropertyType, UrgencyLevel } from "@prisma/client";
import { z } from "zod";
import { paginationQuerySchema, phoneSchema, queryBooleanSchema } from "@/lib/validation/common";

const leadBaseSchema = z.object({
  fullName: z.string().trim().min(2, "Nome obrigatorio").max(160),
  phone: phoneSchema,
  email: z.string().trim().email("Email invalido").optional().nullable(),
  leadSource: z.string().trim().max(120).optional().nullable(),
  interestType: z.nativeEnum(LeadInterestType),
  desiredPropertyType: z.nativeEnum(PropertyType).optional().nullable(),
  minPrice: z.coerce.number().min(0).optional().nullable(),
  maxPrice: z.coerce.number().min(0).optional().nullable(),
  preferredCity: z.string().trim().max(120).optional().nullable(),
  preferredNeighborhood: z.string().trim().max(120).optional().nullable(),
  bedroomsNeeded: z.coerce.number().int().min(0).optional().nullable(),
  status: z.nativeEnum(LeadStatus).optional(),
  temperature: z.nativeEnum(LeadTemperature).optional().default(LeadTemperature.warm),
  lastContactAt: z.string().datetime().optional().nullable(),
  nextFollowUpAt: z.string().datetime().optional().nullable(),
  notes: z.string().trim().max(4000).optional().nullable(),
  budgetNotes: z.string().trim().max(800).optional().nullable(),
  financingNeeded: z.coerce.boolean().optional().nullable(),
  urgencyLevel: z.nativeEnum(UrgencyLevel).optional().default(UrgencyLevel.medium)
});

export const leadPayloadSchema = leadBaseSchema.refine((payload) => {
  if (payload.minPrice == null || payload.maxPrice == null) {
    return true;
  }
  return payload.minPrice <= payload.maxPrice;
}, "Faixa de preco invalida");

export const leadUpdateSchema = leadBaseSchema.partial().refine((payload) => {
    if (payload.minPrice == null || payload.maxPrice == null) {
      return true;
    }
    return payload.minPrice <= payload.maxPrice;
  }, "Faixa de preco invalida");

export const leadListQuerySchema = paginationQuerySchema.extend({
  status: z.nativeEnum(LeadStatus).optional(),
  temperature: z.nativeEnum(LeadTemperature).optional(),
  includeClosed: queryBooleanSchema.default(false),
  onlyDueToday: queryBooleanSchema.default(false)
});

export const updateLeadStageSchema = z.object({
  status: z.nativeEnum(LeadStatus)
});
