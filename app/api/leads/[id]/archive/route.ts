import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const lead = await prisma.lead.findFirst({ where: { id, ownerUserId: auth.user.id } });
    if (!lead) return fail(404, "LEAD_NOT_FOUND", "Lead nao encontrado");

    const archived = await prisma.lead.update({ where: { id }, data: { archivedAt: new Date() } });
    return ok(archived);
  });
}
