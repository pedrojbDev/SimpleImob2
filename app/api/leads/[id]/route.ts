import { LeadStatus, Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { handleRoute, toDecimalOrNull } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { leadUpdateSchema } from "@/lib/validation/lead";
import { normalizePhone } from "@/lib/utils/phone";
import { recomputeMatchesForLead } from "@/lib/services/matching";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const lead = await prisma.lead.findFirst({
      where: { id, ownerUserId: auth.user.id },
      include: {
        activities: { orderBy: [{ activityAt: "desc" }, { createdAt: "desc" }] },
        stageHistory: { orderBy: { changedAt: "desc" } },
        tasks: { orderBy: { dueAt: "asc" } },
        matches: {
          orderBy: [{ matchScore: "desc" }, { propertyId: "asc" }],
          include: {
            property: {
              select: {
                id: true,
                title: true,
                city: true,
                neighborhood: true,
                price: true,
                status: true,
                featuredImageUrl: true
              }
            }
          },
          take: 20
        }
      }
    });

    if (!lead) return fail(404, "LEAD_NOT_FOUND", "Lead nao encontrado");

    return ok(lead);
  });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const existing = await prisma.lead.findFirst({
      where: { id, ownerUserId: auth.user.id }
    });
    if (!existing) return fail(404, "LEAD_NOT_FOUND", "Lead nao encontrado");

    const body = await request.json();
    const payload = leadUpdateSchema.parse(body);

    const normalizedPhone = payload.phone ? normalizePhone(payload.phone) : undefined;

    const duplicate = normalizedPhone
      ? await prisma.lead.findFirst({
          where: {
            ownerUserId: auth.user.id,
            normalizedPhone,
            archivedAt: null,
            id: { not: existing.id }
          },
          select: {
            id: true,
            fullName: true
          }
        })
      : null;

    const lead = await prisma.$transaction(async (tx) => {
      const updated = await tx.lead.update({
        where: { id: existing.id },
        data: {
          fullName: payload.fullName,
          phone: payload.phone,
          normalizedPhone,
          email: payload.email,
          leadSource: payload.leadSource,
          interestType: payload.interestType,
          desiredPropertyType: payload.desiredPropertyType,
          minPrice: payload.minPrice !== undefined ? toDecimalOrNull(payload.minPrice) : undefined,
          maxPrice: payload.maxPrice !== undefined ? toDecimalOrNull(payload.maxPrice) : undefined,
          preferredCity: payload.preferredCity,
          preferredNeighborhood: payload.preferredNeighborhood,
          bedroomsNeeded: payload.bedroomsNeeded,
          status: payload.status,
          temperature: payload.temperature,
          lastContactAt: payload.lastContactAt !== undefined ? (payload.lastContactAt ? new Date(payload.lastContactAt) : null) : undefined,
          nextFollowUpAt:
            payload.nextFollowUpAt !== undefined ? (payload.nextFollowUpAt ? new Date(payload.nextFollowUpAt) : null) : undefined,
          notes: payload.notes,
          budgetNotes: payload.budgetNotes,
          financingNeeded: payload.financingNeeded,
          urgencyLevel: payload.urgencyLevel
        }
      });

      if (payload.status && payload.status !== existing.status) {
        await tx.leadStageHistory.create({
          data: {
            leadId: existing.id,
            fromStatus: existing.status,
            toStatus: payload.status,
            changedByUserId: auth.user.id
          }
        });
      }

      return updated;
    });

    await recomputeMatchesForLead(auth.user.id, lead.id);

    return ok(lead, {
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

export async function DELETE() {
  return fail(405, "METHOD_NOT_ALLOWED", "Use arquivamento para leads");
}
