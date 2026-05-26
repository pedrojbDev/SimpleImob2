import { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { handleRoute, toDecimalOrNull } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { parseQuery, getPaginationArgs } from "@/lib/utils/query";
import { propertyListQuerySchema, propertyPayloadSchema } from "@/lib/validation/property";
import { inactivePropertyStatuses } from "@/lib/domain/enums";
import { recomputeMatchesForProperty } from "@/lib/services/matching";

function isClosedPropertyStatus(status: string) {
  return status === "sold" || status === "rented";
}

export async function GET(request: NextRequest) {
  return handleRoute(async () => {
    const { auth, response } = await requireAuth(request);
    if (!auth) {
      return response;
    }

    const query = parseQuery(request.url, propertyListQuerySchema);
    const { page, pageSize, search, status, city, transactionType, includeArchived, includeInactive } = query;

    const where: Prisma.PropertyWhereInput = {
      ownerUserId: auth.user.id,
      archivedAt: includeArchived ? undefined : null,
      status: status
        ? status
        : includeInactive
          ? undefined
          : {
              notIn: inactivePropertyStatuses
            },
      city: city ? { contains: city, mode: "insensitive" } : undefined,
      transactionType,
      OR: search
        ? [
            { title: { contains: search, mode: "insensitive" } },
            { internalCode: { contains: search, mode: "insensitive" } },
            { neighborhood: { contains: search, mode: "insensitive" } },
            { city: { contains: search, mode: "insensitive" } }
          ]
        : undefined
    };

    const [items, total] = await Promise.all([
      prisma.property.findMany({
        where,
        orderBy: [{ createdAt: "desc" }],
        ...getPaginationArgs(page, pageSize),
        include: {
          images: {
            orderBy: { displayOrder: "asc" },
            take: 1
          }
        }
      }),
      prisma.property.count({ where })
    ]);

    return ok(items, {
      meta: {
        page,
        pageSize,
        total
      }
    });
  });
}

export async function POST(request: NextRequest) {
  return handleRoute(async () => {
    const { auth, response } = await requireAuth(request);
    if (!auth) {
      return response;
    }

    const body = await request.json();
    const payload = propertyPayloadSchema.parse(body);

    const property = await prisma.property.create({
      data: {
        ownerUserId: auth.user.id,
        internalCode: payload.internalCode,
        title: payload.title,
        description: payload.description,
        transactionType: payload.transactionType,
        propertyType: payload.propertyType,
        price: new Prisma.Decimal(payload.price),
        condominiumFee: toDecimalOrNull(payload.condominiumFee),
        iptu: toDecimalOrNull(payload.iptu),
        bedrooms: payload.bedrooms,
        bathrooms: payload.bathrooms,
        parkingSpots: payload.parkingSpots,
        areaM2: toDecimalOrNull(payload.areaM2),
        city: payload.city,
        neighborhood: payload.neighborhood,
        street: payload.street,
        streetNumber: payload.streetNumber,
        state: payload.state.toUpperCase(),
        complement: payload.complement,
        zipCode: payload.zipCode,
        status: payload.status,
        commissionType: payload.commissionType,
        commissionValue: toDecimalOrNull(payload.commissionValue),
        closedAt: isClosedPropertyStatus(payload.status) ? new Date() : null,
        featuredImageUrl: payload.featuredImageUrl,
        ownerName: payload.ownerName,
        ownerPhone: payload.ownerPhone,
        ownerEmail: payload.ownerEmail,
        notes: payload.notes
      }
    });

    await recomputeMatchesForProperty(auth.user.id, property.id);

    return ok(property, { status: 201 });
  });
}
