import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { recomputeMatchesForLead } from "@/lib/services/matching";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const lead = await prisma.lead.findFirst({ where: { id, ownerUserId: auth.user.id } });
    if (!lead) return fail(404, "LEAD_NOT_FOUND", "Lead nao encontrado");

    await recomputeMatchesForLead(auth.user.id, id);

    const items = await prisma.leadPropertyMatch.findMany({
      where: { leadId: id },
      orderBy: [{ matchScore: "desc" }, { propertyId: "asc" }],
      take: 20
    });

    return ok(items);
  });
}
