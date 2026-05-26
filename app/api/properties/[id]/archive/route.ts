import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { recomputeMatchesForProperty } from "@/lib/services/matching";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const property = await prisma.property.findFirst({ where: { id, ownerUserId: auth.user.id } });
    if (!property) return fail(404, "PROPERTY_NOT_FOUND", "Imovel nao encontrado");

    const archived = await prisma.property.update({ where: { id }, data: { archivedAt: new Date() } });
    await recomputeMatchesForProperty(auth.user.id, id);
    return ok(archived);
  });
}
