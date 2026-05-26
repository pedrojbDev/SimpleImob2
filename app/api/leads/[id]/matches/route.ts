import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/get-auth-user";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const lead = await prisma.lead.findFirst({ where: { id, ownerUserId: auth.user.id } });
    if (!lead) return fail(404, "LEAD_NOT_FOUND", "Lead nao encontrado");

    const url = new URL(request.url);
    const minScore = Number(url.searchParams.get("minScore") ?? 0);
    const limit = Number(url.searchParams.get("limit") ?? 20);

    const items = await prisma.leadPropertyMatch.findMany({
      where: {
        leadId: id,
        matchScore: {
          gte: Number.isFinite(minScore) ? minScore : 0
        }
      },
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
      take: Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : 20
    });

    return ok(items);
  });
}
