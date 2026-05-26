import { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { handleRoute, toDecimalOrNull } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { propertyUpdateSchema } from "@/lib/validation/property";
import { recomputeMatchesForProperty } from "@/lib/services/matching";

function isClosedPropertyStatus(status: string) {
  return status === "sold" || status === "rented";
}

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const property = await prisma.property.findFirst({
      where: { id, ownerUserId: auth.user.id },
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        tasks: { orderBy: { dueAt: "asc" }, take: 20 },
        matches: {
          orderBy: [{ matchScore: "desc" }, { propertyId: "asc" }],
          include: {
            lead: {
              select: {
                id: true,
                fullName: true,
                phone: true,
                status: true,
                nextFollowUpAt: true
              }
            }
          },
          take: 20
        }
      }
    });

    if (!property) return fail(404, "PROPERTY_NOT_FOUND", "Imovel nao encontrado");
    return ok(property);
  });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const existing = await prisma.property.findFirst({ where: { id, ownerUserId: auth.user.id } });
    if (!existing) return fail(404, "PROPERTY_NOT_FOUND", "Imovel nao encontrado");

    const body = await request.json();
    const payload = propertyUpdateSchema.parse(body);

    const nextStatus = payload.status ?? existing.status;
    const statusChanged = payload.status !== undefined && payload.status !== existing.status;
    const closedAtUpdate = statusChanged
      ? isClosedPropertyStatus(nextStatus)
        ? existing.closedAt ?? new Date()
        : null
      : undefined;

    const property = await prisma.property.update({
      where: { id },
      data: {
        internalCode: payload.internalCode,
        title: payload.title,
        description: payload.description,
        transactionType: payload.transactionType,
        propertyType: payload.propertyType,
        price: payload.price != null ? new Prisma.Decimal(payload.price) : undefined,
        condominiumFee: payload.condominiumFee !== undefined ? toDecimalOrNull(payload.condominiumFee) : undefined,
        iptu: payload.iptu !== undefined ? toDecimalOrNull(payload.iptu) : undefined,
        bedrooms: payload.bedrooms,
        bathrooms: payload.bathrooms,
        parkingSpots: payload.parkingSpots,
        areaM2: payload.areaM2 !== undefined ? toDecimalOrNull(payload.areaM2) : undefined,
        city: payload.city,
        neighborhood: payload.neighborhood,
        street: payload.street,
        streetNumber: payload.streetNumber,
        state: payload.state?.toUpperCase(),
        complement: payload.complement,
        zipCode: payload.zipCode,
        status: payload.status,
        commissionType: payload.commissionType,
        commissionValue: payload.commissionValue !== undefined ? toDecimalOrNull(payload.commissionValue) : undefined,
        closedAt: closedAtUpdate,
        featuredImageUrl: payload.featuredImageUrl,
        ownerName: payload.ownerName,
        ownerPhone: payload.ownerPhone,
        ownerEmail: payload.ownerEmail,
        notes: payload.notes
      }
    });

    await recomputeMatchesForProperty(auth.user.id, property.id);
    return ok(property);
  });
}

export async function DELETE() {
  return fail(405, "METHOD_NOT_ALLOWED", "Use arquivamento para imoveis");
}
