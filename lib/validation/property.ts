import { CommissionType, PropertyStatus, PropertyType, TransactionType } from "@prisma/client";
import { z } from "zod";
import { paginationQuerySchema, queryBooleanSchema, requiredMoneySchema } from "@/lib/validation/common";

const propertyBaseSchema = z.object({
  internalCode: z.string().trim().min(1, "Codigo interno obrigatorio").max(60),
  title: z.string().trim().min(3, "Titulo obrigatorio").max(200),
  description: z.string().trim().min(3, "Descricao obrigatoria"),
  transactionType: z.nativeEnum(TransactionType),
  propertyType: z.nativeEnum(PropertyType),
  price: requiredMoneySchema,
  condominiumFee: z.coerce.number().min(0).optional().nullable(),
  iptu: z.coerce.number().min(0).optional().nullable(),
  bedrooms: z.coerce.number().int().min(0).optional().nullable(),
  bathrooms: z.coerce.number().int().min(0).optional().nullable(),
  parkingSpots: z.coerce.number().int().min(0).optional().nullable(),
  areaM2: z.coerce.number().min(0).optional().nullable(),
  city: z.string().trim().min(2, "Cidade obrigatoria"),
  neighborhood: z.string().trim().min(2, "Bairro obrigatorio"),
  street: z.string().trim().min(2, "Rua obrigatoria"),
  streetNumber: z.string().trim().max(40).optional().nullable(),
  state: z.string().trim().min(2).max(2),
  complement: z.string().trim().max(120).optional().nullable(),
  zipCode: z.string().trim().max(12).optional().nullable(),
  status: z.nativeEnum(PropertyStatus).default(PropertyStatus.available),
  commissionType: z.nativeEnum(CommissionType).optional().nullable(),
  commissionValue: z.coerce.number().min(0).optional().nullable(),
  featuredImageUrl: z.string().trim().url().optional().nullable(),
  ownerName: z.string().trim().max(120).optional().nullable(),
  ownerPhone: z.string().trim().max(30).optional().nullable(),
  ownerEmail: z.string().trim().email().optional().nullable(),
  notes: z.string().trim().max(4000).optional().nullable()
});

function refineCommission(payload: { commissionType?: CommissionType | null; commissionValue?: number | null }, context: z.RefinementCtx) {
  if (payload.commissionValue != null && !payload.commissionType) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["commissionType"],
      message: "Selecione o tipo de comissao"
    });
  }

  if (
    payload.commissionType === CommissionType.percentage &&
    payload.commissionValue != null &&
    payload.commissionValue > 100
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["commissionValue"],
      message: "Percentual de comissao nao pode ser maior que 100%"
    });
  }
}

export const propertyPayloadSchema = propertyBaseSchema.superRefine(refineCommission);
export const propertyUpdateSchema = propertyBaseSchema.partial().superRefine(refineCommission);

export const propertyListQuerySchema = paginationQuerySchema.extend({
  status: z.nativeEnum(PropertyStatus).optional(),
  city: z.string().trim().optional(),
  transactionType: z.nativeEnum(TransactionType).optional(),
  includeInactive: queryBooleanSchema.default(false)
});
