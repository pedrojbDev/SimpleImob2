import { LeadStatus } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { handleRoute } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { parseQuery } from "@/lib/utils/query";
import { pipelineQuerySchema } from "@/lib/validation/pipeline";

const statuses: LeadStatus[] = [
  LeadStatus.new,
  LeadStatus.contacted,
  LeadStatus.visit_scheduled,
  LeadStatus.proposal,
  LeadStatus.negotiation,
  LeadStatus.won,
  LeadStatus.lost
];

export async function GET(request: NextRequest) {
  return handleRoute(async () => {
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const query = parseQuery(request.url, pipelineQuerySchema);

    const leads = await prisma.lead.findMany({
      where: {
        ownerUserId: auth.user.id,
        archivedAt: null,
        status: query.includeClosed
          ? undefined
          : {
              notIn: [LeadStatus.won, LeadStatus.lost]
            }
      },
      orderBy: [{ updatedAt: "desc" }],
      select: {
        id: true,
        fullName: true,
        phone: true,
        status: true,
        temperature: true,
        minPrice: true,
        maxPrice: true,
        nextFollowUpAt: true,
        lastContactAt: true,
        preferredCity: true,
        preferredNeighborhood: true
      }
    });

    const grouped = statuses.reduce<Record<string, typeof leads>>((acc, status) => {
      acc[status] = leads.filter((lead) => lead.status === status);
      return acc;
    }, {});

    return ok({
      columns: grouped,
      statuses
    });
  });
}
