import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/get-auth-user";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string; activityId: string }> }
) {
  return handleRoute(async () => {
    const { id, activityId } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const activity = await prisma.leadActivity.findFirst({
      where: {
        id: activityId,
        leadId: id,
        lead: {
          ownerUserId: auth.user.id
        }
      }
    });

    if (!activity) return fail(404, "ACTIVITY_NOT_FOUND", "Atividade nao encontrada");

    await prisma.leadActivity.delete({ where: { id: activity.id } });
    return ok({ success: true });
  });
}
