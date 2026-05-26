import { LeadStatus, Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { handleRoute, toDecimalOrNull } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { parseQuery, getPaginationArgs } from "@/lib/utils/query";
import { leadListQuerySchema, leadPayloadSchema } from "@/lib/validation/lead";
import { closedLeadStatuses } from "@/lib/domain/enums";
import { endOfToday, startOfToday } from "@/lib/utils/date";
import { normalizePhone } from "@/lib/utils/phone";
import { recomputeMatchesForLead } from "@/lib/services/matching";

export async function GET(request: NextRequest) {
  return handleRoute(async () => {
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const query = parseQuery(request.url, leadListQuerySchema);
    const { page, pageSize, search, status, temperature, includeArchived, includeClosed, onlyDueToday } = query;

    const where: Prisma.LeadWhereInput = {
      ownerUserId: auth.user.id,
      archivedAt: includeArchived ? undefined : null,
      status: status
        ? status
        : includeClosed
          ? undefined
          : {
              notIn: closedLeadStatuses
            },
      temperature,
      nextFollowUpAt: onlyDueToday
        ? {
            gte: startOfToday(),
            lte: endOfToday()
          }
        : undefined,
      OR: search
        ? [
            { fullName: { contains: search, mode: "insensitive" } },
            { phone: { contains: search, mode: "insensitive" } },
            { normalizedPhone: { contains: normalizePhone(search), mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } }
          ]
        : undefined
    };

    const [items, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        orderBy: [{ updatedAt: "desc" }],
        ...getPaginationArgs(page, pageSize)
      }),
      prisma.lead.count({ where })
    ]);

    return ok(items, {
      meta: { page, pageSize, total }
    });
  });
}

export async function POST(request: NextRequest) {
  return handleRoute(async () => {
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const body = await request.json();
    const payload = leadPayloadSchema.parse(body);
    const normalizedPhone = normalizePhone(payload.phone);

    const duplicate = await prisma.lead.findFirst({
      where: {
        ownerUserId: auth.user.id,
        normalizedPhone,
        archivedAt: null
      },
      select: {
        id: true,
        fullName: true
      }
    });

    const lead = await prisma.$transaction(async (tx) => {
      const created = await tx.lead.create({
        data: {
          ownerUserId: auth.user.id,
          fullName: payload.fullName,
          phone: payload.phone,
          normalizedPhone,
          email: payload.email,
          leadSource: payload.leadSource,
          interestType: payload.interestType,
          desiredPropertyType: payload.desiredPropertyType,
          minPrice: toDecimalOrNull(payload.minPrice),
          maxPrice: toDecimalOrNull(payload.maxPrice),
          preferredCity: payload.preferredCity,
          preferredNeighborhood: payload.preferredNeighborhood,
          bedroomsNeeded: payload.bedroomsNeeded,
          status: LeadStatus.new,
          temperature: payload.temperature,
          lastContactAt: payload.lastContactAt ? new Date(payload.lastContactAt) : null,
          nextFollowUpAt: payload.nextFollowUpAt ? new Date(payload.nextFollowUpAt) : null,
          notes: payload.notes,
          budgetNotes: payload.budgetNotes,
          financingNeeded: payload.financingNeeded,
          urgencyLevel: payload.urgencyLevel
        }
      });

      await tx.leadStageHistory.create({
        data: {
          leadId: created.id,
          fromStatus: null,
          toStatus: LeadStatus.new,
          changedByUserId: auth.user.id
        }
      });

      return created;
    });

    await recomputeMatchesForLead(auth.user.id, lead.id);

    return ok(lead, {
      status: 201,
      warnings: duplicate
        ? [
            {
              code: "DUPLICATE_PHONE",
              message: `Telefone ja cadastrado no lead ${duplicate.fullName}`
            }
          ]
        : undefined
    });
  });
}
