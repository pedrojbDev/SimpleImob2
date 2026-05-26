import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { pipelineMoveSchema } from "@/lib/validation/pipeline";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const existing = await prisma.lead.findFirst({
      where: {
        id,
        ownerUserId: auth.user.id,
        archivedAt: null
      }
    });
    if (!existing) return fail(404, "LEAD_NOT_FOUND", "Lead nao encontrado");

    const body = await request.json();
    const payload = pipelineMoveSchema.parse(body);

    if (payload.status === existing.status) {
      return ok(existing);
    }

    const updatedLead = await prisma.$transaction(async (tx) => {
      const updated = await tx.lead.update({
        where: { id: existing.id },
        data: {
          status: payload.status
        }
      });

      await tx.leadStageHistory.create({
        data: {
          leadId: existing.id,
          fromStatus: existing.status,
          toStatus: payload.status,
          changedByUserId: auth.user.id
        }
      });

      return updated;
    });

    return ok(updatedLead);
  });
}
